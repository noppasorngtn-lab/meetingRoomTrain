import { Inject, Injectable } from '@nestjs/common';
import { Kysely } from 'kysely';
import { activeBookerEmail } from '../../common/booking-snapshots';
import { Caller } from '../../common/auth/current-user';
import { Clock, CLOCK } from '../../common/clock';
import { KYSELY } from '../../common/database/database.module';
import { Database } from '../../common/database/schema';
import { BookingNotifier } from '../notification/booking-notifier';
import { BookingNotFound } from './booking-edit.service';
import { BookingInvalid, EXCLUSION_VIOLATION, SlotTaken } from './booking.service';
import { assertRoomAdministrator, NotRoomAdministrator, recordAudit } from './room-admin';

export { NotRoomAdministrator };

/** BR-mrr-013 — the room names its own approver, and then only they decide its bookings. */
export class NotTheApprover extends Error {}

/** ACL-008 condition — only a booking in PENDING_APPROVAL is decided here (STM-mrr-001). */
export class NotPending extends Error {
  constructor() {
    super('การจองนี้ไม่ได้รออนุมัติแล้ว');
    this.name = 'NotPending';
  }
}

/** BR-mrr-005@v3 — a booking of a deleted (ARCHIVED) room cannot be approved. */
export class RoomArchived extends Error {
  constructor() {
    super('ห้องนี้เลิกใช้งานแล้ว อนุมัติการจองไม่ได้');
    this.name = 'RoomArchived';
  }
}

/** Read in the deciding transaction and share-locked, so a delete cannot slip in before the commit. */
async function assertRoomNotArchived(tx: Kysely<Database>, roomId: string): Promise<void> {
  const room = await tx.selectFrom('meeting_rooms').select('status').where('id', '=', roomId).forShare().executeTakeFirstOrThrow();
  if (room.status === 'ARCHIVED') throw new RoomArchived();
}

export interface PendingBooking {
  id: string;
  roomId: string;
  roomName: string;
  startAt: string;
  endAt: string;
  title: string;
  bookedBy: { id: string; fullName: string };
  /** The room's approver now, or null when any Room Administrator may decide (BR-mrr-013). */
  approver: { id: string; fullName: string } | null;
  /** Whether the caller may approve or reject it — UI-mrr-009 disables the buttons when not. */
  canDecide: boolean;
}

export interface PendingPage {
  items: PendingBooking[];
  page: number;
  pageSize: number;
  total: number;
}

/** A decision that can no longer be changed — the meeting has started, or there is no decision to change. */
export class DecisionLocked extends Error {}

export interface ChangeDecisionInput {
  decision: 'APPROVED' | 'REJECTED';
  reason: string;
}

/** UI-mrr-009 overflow — 20 to a page, the nearest start first. */
export const PAGE_SIZE = 20;

/**
 * API-010 · API-011 · API-012 — a Room Administrator lists and decides the bookings that wait for
 * approval (UC-mrr-007 · ACL-008).
 */
@Injectable()
export class BookingApprovalService {
  constructor(
    @Inject(KYSELY) private readonly db: Kysely<Database>,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly notifier: BookingNotifier,
  ) {}

  /**
   * ACL-008 scope all — every pending booking, including rooms whose approver is someone else
   * (marked canDecide: false) and ones whose start has passed, which stay approvable (BR-mrr-016).
   */
  async listPending(caller: Caller, page: number): Promise<PendingPage> {
    await assertRoomAdministrator(this.db, caller, 'คุณไม่มีสิทธิ์เข้าหน้านี้');
    const pending = this.db.selectFrom('bookings as b').where('b.status', '=', 'PENDING_APPROVAL');
    const { total } = await pending.select((eb) => eb.fn.countAll<string>().as('total')).executeTakeFirstOrThrow();
    const rows = await pending
      .innerJoin('meeting_rooms as r', 'r.id', 'b.room_id')
      .innerJoin('meeting_room_versions as v', 'v.id', 'r.current_version_id')
      .innerJoin('users as booker', 'booker.id', 'b.booked_by')
      .leftJoin('users as approver', 'approver.id', 'v.approver_id')
      .select([
        'b.id', 'b.room_id', 'v.name as room_name', 'b.start_at', 'b.end_at', 'b.title',
        'booker.id as booker_id', 'booker.full_name as booker_name', 'approver.id as approver_id', 'approver.full_name as approver_name',
      ])
      .orderBy('b.start_at', 'asc')
      .orderBy('b.id')
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE)
      .execute();
    return {
      items: rows.map((b) => ({
        id: b.id,
        roomId: b.room_id,
        roomName: b.room_name,
        startAt: b.start_at.toISOString(),
        endAt: b.end_at.toISOString(),
        title: b.title,
        bookedBy: { id: b.booker_id, fullName: b.booker_name },
        approver: b.approver_id && b.approver_name ? { id: b.approver_id, fullName: b.approver_name } : null,
        canDecide: b.approver_id === null || b.approver_id === caller.userId,
      })),
      page,
      pageSize: PAGE_SIZE,
      total: Number(total),
    };
  }

  async approve(caller: Caller, id: string): Promise<{ message: string }> {
    const now = this.clock.now();
    return this.db.transaction().execute(async (tx) => {
      // No start-time check: a booking the auto-cancel could not mail stays approvable (BR-mrr-016).
      const current = await this.lockDecidable(tx, caller, id, 'อนุมัติ');
      // Not in lockDecidable: a booking of a deleted room can still be rejected (AC-mrr-175).
      await assertRoomNotArchived(tx, current.room_id);
      await tx.updateTable('bookings').set({ status: 'APPROVED' }).where('id', '=', id).execute();
      await recordAudit(tx, { bookingId: id, caller, action: 'APPROVE', at: now });

      const bookerEmail = await activeBookerEmail(tx, current.booked_by);
      // Last, inside the transaction: a mail that does not go undoes the approval (BR-mrr-019).
      await this.notifier.bookingApproved({
        title: current.title, roomName: current.roomName, startAt: current.start_at, endAt: current.end_at, bookerEmail, attendeeEmails: [],
      });
      return { message: 'อนุมัติการจองสำเร็จ' };
    });
  }

  /**
   * REJECTED no longer holds time, so the slot is free again the moment this commits (the
   * bookings_no_overlap constraint counts only the states that hold time). The booker and every
   * attendee are mailed inside the transaction (BR-mrr-007@v2 (3)): a mail that does not go undoes
   * the rejection (BR-mrr-019). The reason is required (BR-mrr-017@v2) — nothing changes and no
   * trail entry is written without one; the wording is provisional (DEF-04 · OQ-T1-17).
   */
  async reject(caller: Caller, id: string, rawReason = ''): Promise<{ message: string }> {
    const now = this.clock.now();
    const reason = rawReason.trim();
    return this.db.transaction().execute(async (tx) => {
      const current = await this.lockDecidable(tx, caller, id, 'ปฏิเสธ');
      // After the who-may-decide and still-pending checks, so those answers keep winning over this one.
      if (!reason) throw new BookingInvalid('reason', 'กรุณาระบุเหตุผล');
      await tx.updateTable('bookings').set({ status: 'REJECTED' }).where('id', '=', id).execute();
      await recordAudit(tx, { bookingId: id, caller, action: 'REJECT', at: now, reason });

      const bookerEmail = await activeBookerEmail(tx, current.booked_by);
      const attendeeEmails = (
        await tx
          .selectFrom('booking_attendees as a')
          .innerJoin('users as u', 'u.id', 'a.user_id')
          .select('u.email')
          .where('a.booking_id', '=', id)
          .where('u.active', '=', true) // ADR-017 · DEF-06: an attendee masked (inactive) is not mailed
          .orderBy('u.email')
          .execute()
      ).map((a) => a.email);
      await this.notifier.bookingRejected({
        title: current.title, roomName: current.roomName, startAt: current.start_at, endAt: current.end_at, bookerEmail, attendeeEmails,
      });
      return { message: 'ปฏิเสธการจองสำเร็จ' };
    });
  }

  /** API-013 — APPROVED ↔ REJECTED, with a reason, before the meeting starts (UC-mrr-008 · ACL-009). */
  async changeDecision(caller: Caller, id: string, input: ChangeDecisionInput): Promise<{ message: string }> {
    // ACL-009 names no room approver, unlike ACL-008: any Room Administrator may change a decision.
    await assertRoomAdministrator(this.db, caller, 'เฉพาะผู้ดูแลห้องเท่านั้นที่เปลี่ยนผลการอนุมัติได้');
    const reason = input.reason.trim();
    if (!reason) throw new BookingInvalid('reason', 'กรุณาระบุเหตุผล');
    const now = this.clock.now();
    return this.db.transaction().execute(async (tx) => {
      const current = await tx
        .selectFrom('bookings')
        .select(['id', 'room_id', 'booked_by', 'title', 'start_at', 'end_at', 'status'])
        .where('id', '=', id)
        .forUpdate()
        .executeTakeFirst();
      if (!current) throw new BookingNotFound();
      if (current.status !== 'APPROVED' && current.status !== 'REJECTED') {
        throw new DecisionLocked('เปลี่ยนผลได้เฉพาะการจองที่อนุมัติแล้วหรือปฏิเสธแล้ว');
      }
      if (current.status === input.decision) {
        throw new DecisionLocked(`การจองนี้${input.decision === 'APPROVED' ? 'อนุมัติแล้ว' : 'ปฏิเสธแล้ว'}อยู่แล้ว`);
      }
      if (current.start_at.getTime() <= now.getTime()) {
        throw new DecisionLocked('การประชุมเริ่มแล้ว ไม่สามารถเปลี่ยนผลการอนุมัติได้');
      }
      // Only toward APPROVED: a booking of a deleted room can still be turned down (AC-mrr-174 · AC-mrr-176).
      if (input.decision === 'APPROVED') await assertRoomNotArchived(tx, current.room_id);
      try {
        await tx.updateTable('bookings').set({ status: input.decision }).where('id', '=', id).execute();
      } catch (err) {
        // REJECTED held no time; approving it again claims the slot, which may be booked by now.
        if ((err as { code?: string }).code === EXCLUSION_VIOLATION) throw new SlotTaken();
        throw err;
      }
      await recordAudit(tx, { bookingId: id, caller, action: 'CHANGE_DECISION', at: now, reason, detail: { from: current.status, to: input.decision } });

      {
        const room = await tx
          .selectFrom('meeting_rooms as r')
          .innerJoin('meeting_room_versions as v', 'v.id', 'r.current_version_id')
          .select('v.name')
          .where('r.id', '=', current.room_id)
          .executeTakeFirstOrThrow();
        const bookerEmail = await activeBookerEmail(tx, current.booked_by);
        // Approved is approved, however it got there (BR-mrr-007 (1)); rejected is rejected too — the booker and every
        // attendee are told (BR-mrr-007@v2 (3), owner's answer 2026-11-18). A mail that does not go undoes it (BR-mrr-019).
        if (input.decision === 'APPROVED') {
          await this.notifier.bookingApproved({
            title: current.title, roomName: room.name, startAt: current.start_at, endAt: current.end_at, bookerEmail, attendeeEmails: [],
          });
        } else {
          const attendeeEmails = (
            await tx
              .selectFrom('booking_attendees as a')
              .innerJoin('users as u', 'u.id', 'a.user_id')
              .select('u.email')
              .where('a.booking_id', '=', id)
              .where('u.active', '=', true) // ADR-017 · DEF-06: an attendee masked (inactive) is not mailed
              .orderBy('u.email')
              .execute()
          ).map((a) => a.email);
          await this.notifier.bookingRejected({
            title: current.title, roomName: room.name, startAt: current.start_at, endAt: current.end_at, bookerEmail, attendeeEmails,
          });
        }
      }
      return { message: 'เปลี่ยนผลการอนุมัติสำเร็จ' };
    });
  }

  /** The booking, locked for this transaction, if the caller may decide it (ACL-008 · BR-mrr-013). */
  private async lockDecidable(tx: Kysely<Database>, caller: Caller, id: string, verb: string) {
    await assertRoomAdministrator(tx, caller, `เฉพาะผู้ดูแลห้องเท่านั้นที่${verb}ได้`);

    const current = await tx
      .selectFrom('bookings')
      .select(['id', 'room_id', 'booked_by', 'title', 'start_at', 'end_at', 'status'])
      .where('id', '=', id)
      .forUpdate()
      .executeTakeFirst();
    if (!current) throw new BookingNotFound();
    if (current.status !== 'PENDING_APPROVAL') throw new NotPending();

    // The approver named now, on the room's current version — "กำหนดทีหลังได้" (BR-mrr-013).
    const room = await tx
      .selectFrom('meeting_rooms as r')
      .innerJoin('meeting_room_versions as v', 'v.id', 'r.current_version_id')
      .select(['v.name', 'v.approver_id'])
      .where('r.id', '=', current.room_id)
      .executeTakeFirstOrThrow();
    if (room.approver_id !== null && room.approver_id !== caller.userId) {
      throw new NotTheApprover(`เฉพาะผู้อนุมัติประจำห้องนี้เท่านั้นที่${verb}ได้`);
    }
    return { ...current, roomName: room.name };
  }
}
