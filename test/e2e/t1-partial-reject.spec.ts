import { execFileSync } from 'node:child_process';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { resetClock, setClock } from './support/clock';
import { ensureMailUp } from './support/mail';
import { rejectedByFixture, startPartialRejectMail, stopPartialRejectMail } from './support/partial-reject-mail';
import { as, book, nearSlot, world } from './support/world';

/**
 * DEF-05 · BR-mrr-019 ขยายตามคำตัดสิน Q2(ก) (2026-11-20): ผู้เข้าร่วมบางคนถูก SMTP ปฏิเสธ → การกระทำที่ส่งเมลถึงหลายคนล้มทั้งหมด
 * (503 · ข้อความเดิมของ BR-019 · สถานะ/เวลาไม่เปลี่ยน) และผู้ใช้ติดอยู่ไม่ได้: แก้เฉพาะรายชื่อผู้เข้าร่วมไม่ส่งเมล จึงเอา U3 ออกได้ (Q3)
 * ทุกเคส [real]. ใช้ SMTP fixture ของ TC-NTF-JOB-110 (support/partial-reject-mail.ts) ที่ปฏิเสธเฉพาะ U3
 * EX ใน wiki: EX-mrr-141 (ยกเลิก) · 142 (RA ยกเลิกแทน) · 143 (ปฏิเสธ) · 144 (เปลี่ยนเวลา) — req เพิ่มเมื่อ 2026-11-26 (R-2 · SRC-045)
 * · design AC-mrr-144..147 (ADR-021) · เคสทางออก (Q3) อ้าง EX-mrr-065 · เคสเปลี่ยนเวลาเปลี่ยนรหัสจาก TC-NTF-UI008-106 เป็น 109 (ซ้ำกับ t1-inactive-recipients)
 */
const RUN = Date.now().toString(36);
let counter = 0;
const token = () => `${RUN}p${++counter}`;
const FAILED_MAIL = 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง';
const clients: Record<string, APIRequestContext> = {};
const both = () => [world.users.u2.id, world.users.u3.id];

test.beforeAll(async () => {
  for (const k of ['u1', 'ra1']) clients[k] = await as(k);
});
test.afterEach(async () => {
  await resetClock();
  stopPartialRejectMail();
  await ensureMailUp();
});
test.afterAll(async () => {
  await Promise.all(Object.values(clients).map((c) => c.dispose()));
});

const detail = async (id: string) => (await (await clients.ra1.get(`/bookings/${id}`)).json()) as { status: string; startAt: string; attendees?: unknown };
const msgOf = async (res: { json(): Promise<{ message?: string }> }) => (await res.json().catch(() => ({}))).message;

/**
 * ช่วงเวลาใหม่ของการจอง `bookingId`: ช้าลง 4 ชั่วโมง ในวันเดิมหรือวันถัดไปวันแรกที่ห้องเดียวกันว่าง ถามฐานข้อมูลตอนใช้
 * การบวก 4 ชั่วโมงในวันเดิมโดยไม่ตรวจเคยชนการจองของเคสอื่นจนได้ 409 แทน 503 (Test Data Issue · t1-test-cases.md §B28, §B29)
 * nearSlot กันให้ไม่ได้: มันรู้เฉพาะช่องที่มีอยู่ตอนโหลดไฟล์กับช่องที่มันแจกเอง
 */
function freeFourHoursLater(bookingId: string, slot: { startAt: string; endAt: string }) {
  const moved = "interval '4 hours' + k * interval '1 day'";
  const days = execFileSync(
    'docker',
    ['exec', 'mrr-db-1', 'psql', '-U', 'mrr', '-d', 'mrr', '-At', '-c',
      `select k from bookings me, generate_series(0, 60) k where me.id = '${bookingId}' and not exists (` +
        "select 1 from bookings o where o.room_id = me.room_id and o.id <> me.id and o.status in ('CONFIRMED', 'APPROVED', 'PENDING_APPROVAL') " +
        `and o.start_at < me.end_at + ${moved} and o.end_at > me.start_at + ${moved}) order by k limit 1`],
    { encoding: 'utf8' },
  ).trim();
  expect(days, 'ไม่พบช่วงว่างใน 60 วัน').not.toBe('');
  // รูปเดียวกับ nearSlot: เวลาไทยพร้อม +07:00
  const later = (iso: string) => `${new Date(Date.parse(iso) + (4 + 7 + 24 * Number(days)) * 3_600_000).toISOString().slice(0, 19)}+07:00`;
  return { startAt: later(slot.startAt), endAt: later(slot.endAt) };
}

/** ล้มเพราะ U3 ถูกปฏิเสธจริง (ไม่ใช่เพราะต่อ SMTP ไม่ติด) แล้วสถานะ/เวลาต้องไม่เปลี่ยน */
async function expectRefusedAndUnchanged(res: { status(): number; json(): Promise<{ message?: string }> }, id: string, before: { status: string; startAt: string }) {
  expect(res.status()).toBe(503);
  expect(await msgOf(res)).toBe(FAILED_MAIL);
  expect(rejectedByFixture()).toEqual([world.users.u3.email]);
  const after = await detail(id);
  expect(after.status).toBe(before.status);
  expect(after.startAt).toBe(before.startAt);
}

test.describe('ผู้เข้าร่วม U3 ถูก SMTP ปฏิเสธ (DEF-05 · BR-mrr-019 · Q2(ก))', () => {
  test('[real] TC-NTF-UI007-101 ผู้จองยกเลิก แต่ U3 ถูกปฏิเสธ → ล้มทั้งหมด การจองยังอยู่ (BR-mrr-019 · EX-mrr-141 · AC-mrr-144 · BR-mrr-003)', async () => {
    const b = await book(clients.u1, 'open', nearSlot(), `E2E ยกเลิกเมลปฏิเสธบางคน ${token()}`, both());
    const before = await detail(b.id);
    startPartialRejectMail(world.users.u3.email);
    await expectRefusedAndUnchanged(await clients.u1.post(`/bookings/${b.id}/cancel`), b.id, before);
  });

  test('[real] TC-NTF-UI010-103 RA ยกเลิกแทนหลังเริ่มประชุม แต่ U3 ถูกปฏิเสธ → ล้มทั้งหมด การจองยังอยู่ (BR-mrr-019 · EX-mrr-142 · AC-mrr-145 · BR-mrr-005)', async () => {
    const slot = nearSlot(10, 6);
    const b = await book(clients.u1, 'open', slot, `E2E RA ยกเลิกเมลปฏิเสธบางคน ${token()}`, both());
    const before = await detail(b.id);
    await setClock(new Date(new Date(slot.startAt).getTime() + 30 * 60_000)); // ประชุมเริ่มแล้ว RA จึงยกเลิกแทนได้
    startPartialRejectMail(world.users.u3.email);
    await expectRefusedAndUnchanged(await clients.ra1.post(`/bookings/${b.id}/admin-cancel`, { data: { reason: 'E2E ยกเลิกแทน' } }), b.id, before);
  });

  test('[real] TC-NTF-UI009-104 RA ปฏิเสธการจอง แต่ U3 ถูกปฏิเสธ → ล้มทั้งหมด ยังรออนุมัติ (BR-mrr-019 · EX-mrr-143 · AC-mrr-146 · BR-mrr-004)', async () => {
    const b = await book(clients.u1, 'appr', nearSlot(), `E2E ปฏิเสธเมลปฏิเสธบางคน ${token()}`, both());
    expect(b.status).toBe('PENDING_APPROVAL');
    const before = await detail(b.id);
    startPartialRejectMail(world.users.u3.email);
    await expectRefusedAndUnchanged(await clients.ra1.post(`/bookings/${b.id}/reject`, { data: { reason: 'E2E ห้องไม่เหมาะ' } }), b.id, before);
  });

  test('[real] TC-NTF-UI008-109 ผู้จองเปลี่ยนเวลา แต่ U3 ถูกปฏิเสธ → ล้มทั้งหมด เวลาเดิมคงอยู่ (BR-mrr-019 · EX-mrr-144 · AC-mrr-147 · BR-mrr-007@v3)', async () => {
    const slot = nearSlot(10, 6);
    const title = `E2E เปลี่ยนเวลาเมลปฏิเสธบางคน ${token()}`;
    const b = await book(clients.u1, 'open', slot, title, both());
    const before = await detail(b.id);
    startPartialRejectMail(world.users.u3.email);
    const res = await clients.u1.patch(`/bookings/${b.id}`, {
      data: { ...freeFourHoursLater(b.id, slot), title, attendeeIds: both(), equipmentIds: [] },
    });
    await expectRefusedAndUnchanged(res, b.id, before);
  });

  test('[real] TC-NTF-UI008-107 U3 ถูกปฏิเสธ ผู้จองเอา U3 ออกจากรายชื่อโดยไม่เปลี่ยนเวลา → สำเร็จ ไม่ส่งเมล (ทางออกของ Q3 · EX-mrr-065)', async () => {
    const slot = nearSlot(10, 6);
    const title = `E2E เอาผู้เข้าร่วมออกเมลปฏิเสธ ${token()}`;
    const b = await book(clients.u1, 'open', slot, title, both());
    startPartialRejectMail(world.users.u3.email);
    const res = await clients.u1.patch(`/bookings/${b.id}`, {
      data: { startAt: slot.startAt, endAt: slot.endAt, title, attendeeIds: [world.users.u2.id], equipmentIds: [] },
    });
    expect(res.status(), await res.text()).toBe(200);
    expect(await msgOf(res)).toBe('บันทึกการแก้ไขสำเร็จ');
    expect(rejectedByFixture()).toEqual([]); // ไม่มีเมลออก จึงไม่มีการปฏิเสธ
  });
});
