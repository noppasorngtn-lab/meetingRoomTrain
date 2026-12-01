import { execFileSync } from 'node:child_process';
import { expect, test, type APIRequestContext, type Browser, type Locator, type Page } from '@playwright/test';
import { resetClock, runJobs, setClock } from './support/clock';
import { ensureMailUp, mailDown, mailUp } from './support/mail';
import { as, nearSlot, stateOf, world } from './support/world';
import { uiDateTime } from './support/ui-format';

/**
 * T1 2026-12-01 — E2E ของ EX-mrr-153..176 ที่ยังไม่มีเคส (CHG-mrr-009 / 010 · คำตอบ T2R-Q2: EX-151..176 ต้องมี E2E)
 * EX-151, 152, 155, 156, 162, 166 ใช้เคสเดิม (docs/qa/t1-test-cases.md §B25) ไม่สร้างซ้ำที่นี่
 * ทุกเคส [real]: หน้าจอจริงหรือ API จริง + ฐานข้อมูลจริง + mailpit · แต่ละเคสใช้ห้องและอุปกรณ์ของตัวเอง
 * (การลบห้องเปิดกลับไม่ได้ · การปิดใช้อุปกรณ์ที่ใช้ร่วมกันจะทำให้ spec อื่นล้ม) · ชื่อเป็น ASCII เพราะผ่าน psql บน Windows
 */
const RUN = Date.now().toString(36).toUpperCase();
const MAIL = 'http://localhost:8025/api/v1/messages';
const NOT_AFTER = 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม';
const NOT_FUTURE = 'เวลาเริ่มต้องเป็นเวลาในอนาคต';
const NO_EQUIPMENT = 'ไม่พบอุปกรณ์เสริมบางรายการ';
const ADJUSTMENT_SENT = 'ส่งคำขอแก้ไขแล้ว รอผู้ดูแลห้องคนอื่นอนุมัติ';
const REFUSED = 'เฉพาะผู้ดูแลห้องเท่านั้นที่จัดการข้อมูลห้องได้';
const DELETED = 'ลบห้องแล้ว';
const CONFIRM = 'การลบจะเลิกใช้ห้องถาวรและเปิดกลับไม่ได้ การจองเดิมคงไว้ ยืนยันลบหรือไม่';
const ROOM_GONE = 'ห้องนี้เลิกใช้งานแล้ว อนุมัติการจองไม่ได้';

const psql = (sql: string) =>
  execFileSync('docker', ['exec', 'mrr-db-1', 'psql', '-U', 'mrr', '-d', 'mrr', '-At', '-F', '|', '-c', sql], { encoding: 'utf8' }).trim();

const clients: Record<string, APIRequestContext> = {};
test.beforeAll(async () => {
  for (const k of ['u1', 'ra1', 'ra2', 'sa']) clients[k] = await as(k);
});
test.afterEach(async () => {
  await resetClock();
  await ensureMailUp();
});
/**
 * ร่องรอยการกระทำเป็นตารางเพิ่มอย่างเดียว (BR-mrr-018) การจองที่มีร่องรอยหรือคำขอแก้ไขจึงลบไม่ได้ —
 * ของที่ลบไม่ได้ถูกทำให้พ้นทางของ spec อื่นด้วยคำสั่งของระบบเอง: ปฏิเสธรายการที่ค้าง · ลบ (archive) ห้อง · ปิดใช้อุปกรณ์
 */
test.afterAll(async () => {
  const rooms = `select id from meeting_rooms where code like 'E2E-CHG-${RUN}-%'`;
  const lines = (sql: string) => psql(sql).split('\n').filter(Boolean);
  try {
    for (const id of lines(`select a.id from booking_adjustment_requests a join bookings b on b.id = a.booking_id where a.status = 'PENDING' and b.room_id in (${rooms})`)) {
      await clients.ra2.post(`/adjustment-requests/${id}/reject`);
    }
    for (const id of lines(`select id from bookings where status = 'PENDING_APPROVAL' and room_id in (${rooms})`)) {
      await clients.ra1.post(`/bookings/${id}/reject`, { data: { reason: 'E2E เก็บกวาด' } });
    }
    const free = `select id from bookings where room_id in (${rooms}) and id not in (select booking_id from booking_audit_entries) and id not in (select booking_id from booking_adjustment_requests)`;
    const ids = lines(free).map((id) => `'${id}'`).join(',');
    if (ids) for (const [t, k] of [['booking_equipment_requests', 'booking_id'], ['booking_attendees', 'booking_id'], ['bookings', 'id']]) psql(`delete from ${t} where ${k} in (${ids})`);
    for (const id of lines(`select id from meeting_rooms where status <> 'ARCHIVED' and id in (${rooms})`)) await clients.ra1.post(`/rooms/${id}/archive`);
    psql(`update facilities set active = false where name like 'E2E CHG % ${RUN}'`);
  } catch (e) {
    console.log(`E2E-CHG-${RUN} cleanup incomplete: ${(e as Error).message}`);
  }
  await Promise.all(Object.values(clients).map((c) => c.dispose()));
});

// ------------------------------------------------------------------ ข้อมูลของแต่ละเคส
let seq = 0;
async function makeFacility(label: string) {
  const name = `E2E CHG ${label} ${RUN}`;
  const res = await clients.ra1.post('/facilities', { data: { name } });
  expect(res.status(), await res.text()).toBe(201);
  return { id: ((await res.json()) as { facility: { id: string } }).facility.id, name };
}
async function retire(id: string) {
  const res = await clients.ra1.patch(`/facilities/${id}`, { data: { active: false } });
  expect(res.status(), await res.text()).toBe(200);
}
async function makeRoom(over: { requiresApproval?: boolean; facilityIds?: string[] } = {}) {
  const code = `E2E-CHG-${RUN}-${++seq}`;
  const name = `E2E CHG Room ${RUN}-${seq}`;
  const res = await clients.ra1.post('/rooms', {
    data: { code, name, capacity: 99, photos: [], facilityIds: over.facilityIds ?? [], requiresApproval: over.requiresApproval ?? false, approverId: null },
  });
  expect(res.status(), await res.text()).toBe(201);
  return { id: ((await res.json()) as { id: string }).id, code, name };
}
const bookingBody = (roomId: string, slot: { startAt: string; endAt: string }, title: string, equipmentIds: string[] = []) => ({
  roomId, startAt: slot.startAt, endAt: slot.endAt, title, attendeeIds: [world.users.ra1.id], equipmentIds,
});
async function bookIn(roomId: string, slot: { startAt: string; endAt: string }, title: string, equipmentIds: string[] = []) {
  const res = await clients.u1.post('/bookings', { data: bookingBody(roomId, slot, title, equipmentIds) });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()) as { id: string; status: string; message: string };
}
const equipmentOf = (bookingId: string) =>
  psql(`select f.name from booking_equipment_requests e join facilities f on f.id = e.facility_id where e.booking_id = '${bookingId}' order by f.name`).split('\n').filter(Boolean);
const countIn = (roomId: string) => psql(`select count(*) from bookings where room_id = '${roomId}'`);
const rowOf = (bookingId: string) => psql(`select status, extract(epoch from start_at)::bigint, extract(epoch from end_at)::bigint from bookings where id = '${bookingId}'`);
const roomStatus = (roomId: string) => psql(`select status from meeting_rooms where id = '${roomId}'`);
const statusOf = (bookingId: string) => psql(`select status from bookings where id = '${bookingId}'`);
const message = async (res: { json(): Promise<unknown> }) => ((await res.json()) as { message: string }).message;
const later = (iso: string, ms: number) => new Date(new Date(iso).getTime() + ms);

interface Mail { Subject: string }
const mailsWith = async (text: string) => (((await (await fetch(MAIL)).json()).messages ?? []) as Mail[]).filter((m) => m.Subject.includes(text));
const settle = () => new Promise((r) => setTimeout(r, 2500)); // ให้จดหมายถึง mailpit ก่อนยืนยันว่า "ไม่มี"

async function open(browser: Browser, who: string, path: string) {
  const context = await browser.newContext({ storageState: stateOf(who), baseURL: 'http://localhost:4173', locale: 'th-TH', timezoneId: 'Asia/Bangkok' });
  const page = await context.newPage();
  await page.goto(path);
  return { page, close: () => context.close() };
}
/** UI-mrr-010 decides "under way" or "ended" by the browser's clock, so the page reads the same instant the api was moved to. */
async function openAt(browser: Browser, who: string, path: string, now: Date) {
  const context = await browser.newContext({ storageState: stateOf(who), baseURL: 'http://localhost:4173', locale: 'th-TH', timezoneId: 'Asia/Bangkok' });
  const page = await context.newPage();
  await page.clock.setFixedTime(now);
  await page.goto(path);
  return { page, close: () => context.close() };
}
const trailOf = (bookingId: string) =>
  psql(`select action, reason from booking_audit_entries where booking_id = '${bookingId}' order by action, reason`).split('\n').filter(Boolean);
/** Turns a paged table (shared Pager) from its first page until `row` is on it, or the last page has been looked at. */
async function turnToRow(page: Page, row: Locator) {
  await expect(page.getByRole('row').nth(1)).toBeVisible(); // รายการโหลดแล้ว
  const previous = page.getByRole('button', { name: 'หน้าก่อน' });
  const next = page.getByRole('button', { name: 'หน้าถัดไป' });
  while ((await previous.count()) && (await previous.isEnabled())) await previous.click();
  while ((await row.count()) === 0 && (await next.count()) && (await next.isEnabled())) await next.click();
}
async function fillBooking(page: Page, startAt: string, endAt: string, title: string) {
  await expect(page.getByTestId('ui-mrr-006-ent-007-room')).not.toHaveText(/กำลังโหลด|—/);
  await page.getByTestId('ui-mrr-006-ent-007-start-at').fill(uiDateTime(startAt.slice(0, 16)));
  await page.getByTestId('ui-mrr-006-ent-007-end-at').fill(uiDateTime(endAt.slice(0, 16)));
  await page.getByTestId('ui-mrr-006-ent-007-title').fill(title);
  await page.getByTestId('ui-mrr-006-ent-008-user').fill('admin');
  await page.getByRole('list', { name: 'ผลการค้นหาผู้ใช้' }).getByRole('button').first().click();
}

// ------------------------------------------------------------------ เวลาของการจองใหม่ (BR-mrr-001@v2)
test.describe('เวลาของการจองใหม่ (BR-mrr-001@v2)', () => {
  test('[real] TC-BKG-UI006-219 จองโดยเวลาเริ่มเท่ากับเวลาสิ้นสุด → ไม่รับ แสดง "เวลาสิ้นสุดต้องหลังเวลาเริ่ม" (EX-mrr-157)', async ({ browser }) => {
    const room = await makeRoom();
    const slot = nearSlot(14);
    const v = await open(browser, 'u1', `/UI-mrr-006?room=${room.id}`);
    await fillBooking(v.page, slot.startAt, slot.startAt, `E2E CHG equal ${RUN}`);
    await v.page.getByTestId('ui-mrr-006-confirm').click();
    await expect(v.page.getByText(NOT_AFTER, { exact: true })).toBeVisible();
    await settle();
    expect(countIn(room.id)).toBe('0');
    await v.close();
  });

  test('[real] TC-BKG-UI006-220 คำขอจองถึงระบบเมื่อเวลาเริ่มถึงแล้ว (ตั้งนาฬิกาที่เวลาเริ่ม) → ไม่รับ แสดง "เวลาเริ่มต้องเป็นเวลาในอนาคต" (EX-mrr-153)', async () => {
    const room = await makeRoom();
    const slot = nearSlot(10);
    await setClock(slot.startAt); // นาฬิกาเดินต่อ จึงพิสูจน์ "เริ่ม ≤ ตอนนี้" · ขอบเท่ากันพอดีพิสูจน์ที่ jest ซึ่งส่ง now เข้าไปได้
    const res = await clients.u1.post('/bookings', { data: bookingBody(room.id, slot, `E2E CHG now ${RUN}`) });
    expect(res.status()).toBe(400);
    expect(await message(res)).toBe(NOT_FUTURE);
    expect(countIn(room.id)).toBe('0');
  });

  test('[real] TC-BKG-UI006-221 เวลาเริ่มหลังเวลาปัจจุบัน 1 นาที → รับการจอง แสดง "จองห้องสำเร็จ" (EX-mrr-154)', async () => {
    const room = await makeRoom();
    const slot = nearSlot(10);
    await setClock(later(slot.startAt, -60_000));
    const res = await clients.u1.post('/bookings', { data: bookingBody(room.id, slot, `E2E CHG plus1 ${RUN}`) });
    expect(res.status(), await res.text()).toBe(201);
    expect(await message(res)).toBe('จองห้องสำเร็จ');
    expect(countIn(room.id)).toBe('1');
  });
});

// ------------------------------------------------------------------ อุปกรณ์เสริมที่ปิดใช้ (BR-mrr-002@v4)
test.describe('อุปกรณ์เสริมที่ปิดใช้ (BR-mrr-002@v4)', () => {
  test('[real] TC-BKG-UI006-222 อุปกรณ์ที่เลือกไว้ถูกปิดใช้ก่อนกดจอง → ไม่รับ แสดง "ไม่พบอุปกรณ์เสริมบางรายการ" (EX-mrr-158)', async ({ browser }) => {
    const projector = await makeFacility('P158');
    const room = await makeRoom();
    const slot = nearSlot(13);
    const v = await open(browser, 'u1', `/UI-mrr-006?room=${room.id}`);
    await fillBooking(v.page, slot.startAt, slot.endAt, `E2E CHG retired ${RUN}`);
    await v.page.getByLabel(projector.name, { exact: true }).check();
    await retire(projector.id);
    await v.page.getByTestId('ui-mrr-006-confirm').click();
    await expect(v.page.getByText(NO_EQUIPMENT)).toBeVisible();
    expect(countIn(room.id)).toBe('0');
    await v.close();
  });

  test('[real] TC-BKG-UI006-223 อุปกรณ์ที่ปิดใช้ไม่อยู่ในตัวเลือกของฟอร์มจอง อุปกรณ์ที่ใช้งานอยู่ยังแสดง (EX-mrr-169)', async ({ browser }) => {
    const projector = await makeFacility('P169');
    const mic = await makeFacility('M169');
    await retire(projector.id);
    const room = await makeRoom();
    const v = await open(browser, 'u1', `/UI-mrr-006?room=${room.id}`);
    const equipment = v.page.getByRole('group', { name: 'อุปกรณ์เสริม' });
    await expect(equipment.getByLabel(mic.name, { exact: true })).toBeVisible();
    await expect(equipment.getByLabel(projector.name, { exact: true })).toHaveCount(0);
    await v.close();
  });

  test('[real] TC-BKG-UI008-102 แก้การจองโดยคงอุปกรณ์เดิมที่ปิดใช้แล้วและเพิ่มอีกรายการ → บันทึกสำเร็จ (EX-mrr-159)', async ({ browser }) => {
    const projector = await makeFacility('P159');
    const mic = await makeFacility('M159');
    const room = await makeRoom();
    const b = await bookIn(room.id, nearSlot(10), `E2E CHG keep ${RUN}`, [projector.id]);
    await retire(projector.id);
    const v = await open(browser, 'u1', `/UI-mrr-008?booking=${b.id}`);
    await expect(v.page.getByLabel(projector.name, { exact: true })).toBeChecked();
    await v.page.getByLabel(mic.name, { exact: true }).check();
    await v.page.getByTestId('ui-mrr-008-save').click();
    await expect(v.page.getByText('บันทึกการแก้ไขสำเร็จ', { exact: true })).toBeVisible();
    expect(equipmentOf(b.id)).toEqual([mic.name, projector.name]);
    await v.close();
  });

  test('[real] TC-BKG-UI008-103 เอาอุปกรณ์ที่ปิดใช้ออกแล้วส่งคำสั่งเพิ่มกลับ → ไม่บันทึก แสดง "ไม่พบอุปกรณ์เสริมบางรายการ" (EX-mrr-160)', async ({ browser }) => {
    const projector = await makeFacility('P160');
    const room = await makeRoom();
    const b = await bookIn(room.id, nearSlot(10), `E2E CHG readd ${RUN}`, [projector.id]);
    await retire(projector.id);
    const removed = await clients.u1.patch(`/bookings/${b.id}`, { data: { equipmentIds: [] } });
    expect(removed.status(), await removed.text()).toBe(200);
    const v = await open(browser, 'u1', `/UI-mrr-008?booking=${b.id}`);
    await expect(v.page.getByTestId('ui-mrr-008-save')).toBeVisible();
    await expect(v.page.getByLabel(projector.name, { exact: true })).toHaveCount(0); // ฟอร์มแก้ไขไม่แสดงตัวเลือกนี้แล้ว
    await v.close();
    const res = await clients.u1.patch(`/bookings/${b.id}`, { data: { equipmentIds: [projector.id] } });
    expect(res.status()).toBe(400);
    expect(await message(res)).toBe(NO_EQUIPMENT);
    expect(equipmentOf(b.id)).toEqual([]);
  });

  test('[real] TC-APR-UI011-106 อุปกรณ์ในคำขอแก้ไขถูกปิดใช้ก่อนอนุมัติ → หน้าคำขอแสดงชื่ออุปกรณ์ กดอนุมัติแล้วไม่อนุมัติ คำขอยังรออนุมัติ (EX-mrr-161)', async ({ browser }) => {
    const mic = await makeFacility('M161');
    const room = await makeRoom();
    const slot = nearSlot(10);
    const title = `E2E CHG adjust ${RUN}`;
    const b = await bookIn(room.id, slot, title);
    await setClock(later(slot.endAt, 60_000));
    const asked = await clients.ra1.post(`/bookings/${b.id}/admin-edit`, { data: { equipmentIds: [mic.id], reason: 'E2E เพิ่มอุปกรณ์ที่ใช้จริง' } });
    expect(asked.status(), await asked.text()).toBe(200);
    expect(await message(asked)).toBe(ADJUSTMENT_SENT);
    const requestId = psql(`select id from booking_adjustment_requests where booking_id = '${b.id}'`);
    await retire(mic.id);
    const v = await open(browser, 'ra2', '/UI-mrr-011'); // หน้าละ 20 คำขอ เก่าสุดก่อน: ถ้าคำขอค้างสะสมเกินหน้าแรก เป็น Test Data Issue
    const row = v.page.getByRole('row').filter({ hasText: title });
    await expect(row.getByTestId('ui-mrr-011-ent-011-proposed-changes')).toContainText(`อุปกรณ์: ${mic.name}`); // ชื่อ แม้ปิดใช้แล้ว (ADR-027)
    await row.getByTestId('ui-mrr-011-approve').click();
    await expect(v.page.getByText(NO_EQUIPMENT, { exact: true })).toBeVisible();
    expect(equipmentOf(b.id)).toEqual([]);
    expect(psql(`select status from booking_adjustment_requests where id = '${requestId}'`)).toBe('PENDING');
    await v.close();
  });

  test('[real] TC-APR-UI010-112 หลังจบประชุม RA คงอุปกรณ์ที่ปิดใช้และเพิ่มอีกรายการบนหน้าจอ → เป็นคำขอแก้ไข อุปกรณ์ของการจองยังเดิม (EX-mrr-164)', async ({ browser }) => {
    const projector = await makeFacility('P164');
    const mic = await makeFacility('M164');
    const room = await makeRoom();
    const slot = nearSlot(10);
    const b = await bookIn(room.id, slot, `E2E CHG after ${RUN}`, [projector.id]);
    await retire(projector.id);
    const now = later(slot.endAt, 60_000);
    await setClock(now);
    const v = await openAt(browser, 'ra1', `/UI-mrr-010?booking=${b.id}`, now);
    await expect(v.page.getByLabel(projector.name, { exact: true })).toBeChecked();
    await v.page.getByLabel(mic.name, { exact: true }).check();
    await v.page.getByTestId('ui-mrr-010-ent-010-reason').fill('บันทึกอุปกรณ์ที่ใช้จริง');
    await v.page.getByTestId('ui-mrr-010-edit-on-behalf').click();
    await expect(v.page.getByText(ADJUSTMENT_SENT, { exact: true })).toBeVisible();
    expect(equipmentOf(b.id)).toEqual([projector.name]);
    expect(psql(`select status from booking_adjustment_requests where booking_id = '${b.id}'`)).toBe('PENDING');
    await v.close();
  });

  test('[real] TC-APR-UI010-115 ระหว่างประชุม RA คงอุปกรณ์ที่ปิดใช้และเพิ่มอีกรายการ → บันทึกสำเร็จ มีร่องรอยพร้อมเหตุผล ไม่ส่ง Email (EX-mrr-177)', async ({ browser }) => {
    const projector = await makeFacility('P177');
    const mic = await makeFacility('M177');
    const room = await makeRoom();
    const slot = nearSlot(10);
    const title = `E2E CHG during ${RUN}`;
    const b = await bookIn(room.id, slot, title, [projector.id]);
    await retire(projector.id);
    await settle();
    const mailsBefore = (await mailsWith(title)).length;
    expect(mailsBefore).toBeGreaterThan(0); // ตัวควบคุม: ตัวกรองจับจดหมายของการจองนี้ได้
    const now = later(slot.startAt, 30 * 60_000);
    await setClock(now);
    const v = await openAt(browser, 'ra1', `/UI-mrr-010?booking=${b.id}`, now);
    await expect(v.page.getByLabel(projector.name, { exact: true })).toBeChecked();
    await v.page.getByLabel(mic.name, { exact: true }).check();
    await v.page.getByTestId('ui-mrr-010-ent-010-reason').fill('บันทึกอุปกรณ์ที่ใช้จริง');
    await v.page.getByTestId('ui-mrr-010-edit-on-behalf').click();
    await expect(v.page.getByText('บันทึกการแก้ไขสำเร็จ', { exact: true })).toBeVisible();
    expect(equipmentOf(b.id)).toEqual([mic.name, projector.name]);
    expect(trailOf(b.id)).toEqual(['EDIT_ON_BEHALF|บันทึกอุปกรณ์ที่ใช้จริง']);
    await settle();
    expect((await mailsWith(title)).length).toBe(mailsBefore);
    await v.close();
  });

  test('[real] TC-APR-UI010-116 ระหว่างประชุม เอาอุปกรณ์ที่ปิดใช้ออกบนหน้าจอแล้วส่งคำสั่งเพิ่มกลับ → ฟอร์มไม่มีตัวเลือก ระบบไม่บันทึก ไม่มีร่องรอยใหม่ (EX-mrr-178)', async ({ browser }) => {
    const projector = await makeFacility('P178');
    const room = await makeRoom();
    const slot = nearSlot(10);
    const b = await bookIn(room.id, slot, `E2E CHG during readd ${RUN}`, [projector.id]);
    await retire(projector.id);
    const now = later(slot.startAt, 30 * 60_000);
    await setClock(now);
    const v = await openAt(browser, 'ra1', `/UI-mrr-010?booking=${b.id}`, now);
    await v.page.getByLabel(projector.name, { exact: true }).uncheck();
    await v.page.getByTestId('ui-mrr-010-ent-010-reason').fill('ไม่ได้ใช้โปรเจกเตอร์');
    await v.page.getByTestId('ui-mrr-010-edit-on-behalf').click();
    await expect(v.page.getByText('บันทึกการแก้ไขสำเร็จ', { exact: true })).toBeVisible();
    await expect(v.page.getByTestId('ui-mrr-010-ent-009-facility')).toBeVisible();
    await expect(v.page.getByLabel(projector.name, { exact: true })).toHaveCount(0);
    await v.close();
    const before = trailOf(b.id);
    const res = await clients.ra1.post(`/bookings/${b.id}/admin-edit`, { data: { equipmentIds: [projector.id], reason: 'บันทึกอุปกรณ์ที่ใช้จริง' } });
    expect(res.status()).toBe(400);
    expect(await message(res)).toBe(NO_EQUIPMENT);
    expect(equipmentOf(b.id)).toEqual([]);
    expect(trailOf(b.id)).toEqual(before);
  });

  test('[real] TC-APR-UI010-117 ระหว่างประชุม RA เลื่อนเวลาสิ้นสุดบนหน้าจอพร้อมเหตุผล → บันทึกสำเร็จ ผู้เข้าร่วมเดิม มีร่องรอย และส่ง Email (AC-mrr-141 · ADR-028)', async ({ browser }) => {
    const room = await makeRoom();
    const slot = nearSlot(10, 2); // เผื่อชั่วโมงถัดไปไว้ให้เวลาสิ้นสุดใหม่
    const title = `E2E CHG extend ${RUN}`;
    const b = await bookIn(room.id, slot, title);
    await settle();
    const mailsBefore = (await mailsWith(title)).length;
    const attendeesOf = () => psql(`select user_id from booking_attendees where booking_id = '${b.id}' order by user_id`);
    const attendees = attendeesOf();
    const now = later(slot.startAt, 30 * 60_000);
    await setClock(now);
    const v = await openAt(browser, 'ra1', `/UI-mrr-010?booking=${b.id}`, now);
    const newEnd = later(slot.endAt, 30 * 60_000);
    const local = new Date(newEnd.getTime() + 7 * 3_600_000).toISOString().slice(0, 16); // เวลาไทย
    await v.page.getByTestId('ui-mrr-010-ent-007-end-at').fill(uiDateTime(local));
    await v.page.getByTestId('ui-mrr-010-ent-010-reason').fill('ประชุมต่อเวลา');
    await v.page.getByTestId('ui-mrr-010-edit-on-behalf').click();
    await expect(v.page.getByText('บันทึกการแก้ไขสำเร็จ', { exact: true })).toBeVisible();
    expect(psql(`select extract(epoch from end_at)::bigint from bookings where id = '${b.id}'`)).toBe(String(newEnd.getTime() / 1000));
    expect(attendeesOf()).toBe(attendees);
    expect(trailOf(b.id)).toEqual(['EDIT_ON_BEHALF|ประชุมต่อเวลา']);
    await settle();
    expect((await mailsWith(title)).length).toBe(mailsBefore + 1);
    await v.close();
  });
});

// ------------------------------------------------------------------ สิ่งอำนวยความสะดวกของห้อง (BR-mrr-002@v4 · BR-mrr-005@v3)
test.describe('สิ่งอำนวยความสะดวกของห้อง', () => {
  test('[real] TC-RMM-UI013-114 เปิดหน้าข้อมูลห้องที่มีรายการปิดใช้แล้วโดยไม่บันทึก → แจ้ง 1 รายการ เวอร์ชันปัจจุบันยังมีรายการนั้น (EX-mrr-163)', async ({ browser }) => {
    const projector = await makeFacility('P163');
    const room = await makeRoom({ facilityIds: [projector.id] });
    await retire(projector.id);
    const kept = () =>
      psql(`select v.version_no, count(f.facility_id) from meeting_rooms r join meeting_room_versions v on v.id = r.current_version_id left join room_version_facilities f on f.room_version_id = v.id where r.id = '${room.id}' group by v.version_no`);
    const v = await open(browser, 'ra1', `/UI-mrr-013?room=${room.id}`);
    await expect(v.page.getByText('สิ่งอำนวยความสะดวกที่ปิดใช้แล้ว 1 รายการจะไม่อยู่ในเวอร์ชันใหม่', { exact: true })).toBeVisible();
    expect(kept()).toBe('1|1');
    await v.close();
  });

  test('[real] TC-RMM-UI014-203 หน้าสิ่งอำนวยความสะดวกแสดงทั้งรายการที่ปิดใช้ (ไม่ติ๊ก) และที่ใช้งานอยู่ (ติ๊ก) (EX-mrr-165)', async ({ browser }) => {
    const projector = await makeFacility('P165');
    const mic = await makeFacility('M165');
    await retire(projector.id);
    const v = await open(browser, 'ra1', '/UI-mrr-014');
    // UI-mrr-014 แบ่งหน้าละ 50 และสิ่งอำนวยความสะดวกลบไม่ได้จึงสะสมทุกรอบ (Test Data Issue · t1-test-cases.md §B31)
    const activeOf = async (name: string) => {
      const row = v.page.locator('tr', { has: v.page.locator(`input[value="${name}"]`) });
      await turnToRow(v.page, row);
      await expect(row).toHaveCount(1);
      return row.getByTestId('ui-mrr-014-ent-004-active');
    };
    await expect(await activeOf(projector.name)).not.toBeChecked();
    await expect(await activeOf(mic.name)).toBeChecked();
    await v.close();
  });

  test('[real] TC-RMM-UI014-204 System Administrator ขอรายการทั้งหมดรวมที่ปิดใช้ → 403 และไม่ได้รายการ (EX-mrr-170)', async () => {
    const res = await clients.sa.get('/facilities?active=all');
    expect(res.status()).toBe(403);
    expect(await res.json()).toEqual({ statusCode: 403, error: 'Forbidden', message: REFUSED });
  });
});

// ------------------------------------------------------------------ ลบห้อง (BR-mrr-005@v3)
const archiveButton = (page: Page, code: string) =>
  page.getByRole('row').filter({ has: page.getByTestId('ui-mrr-012-ent-002-code').filter({ hasText: code }) }).getByTestId('ui-mrr-012-archive');
/** พรุ่งนี้ 10:00–11:00 ตามตัวอย่าง (ห้องของเคสเอง จึงไม่ชนกับใคร) */
function tomorrow() {
  const d = new Date(Date.now() + 86_400_000);
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { startAt: `${date}T10:00:00+07:00`, endAt: `${date}T11:00:00+07:00` };
}

test.describe('ลบห้อง (BR-mrr-005@v3)', () => {
  test('[real] TC-RMM-UI012-103 กดลบห้องแล้วเลือกยกเลิก → ถามด้วยข้อความยืนยันก่อน และห้องยังเปิดใช้งาน ข้อมูลไม่เปลี่ยน (EX-mrr-167)', async ({ browser }) => {
    const room = await makeRoom();
    const snapshot = () => psql(`select r.status, r.current_version_id from meeting_rooms r where r.id = '${room.id}'`);
    const was = snapshot();
    const v = await open(browser, 'ra1', `/UI-mrr-012?query=${room.code}`);
    let asked = '';
    let posted = 0;
    v.page.on('request', (r) => r.method() === 'POST' && r.url().includes('/archive') && posted++);
    v.page.on('dialog', async (d) => {
      asked = d.message();
      await d.dismiss();
    });
    await archiveButton(v.page, room.code).click();
    await expect.poll(() => asked).toBe(`ลบห้อง ${room.name}\n\n${CONFIRM}`);
    await settle();
    expect(posted).toBe(0);
    await expect(archiveButton(v.page, room.code)).toBeVisible();
    expect(snapshot()).toBe(was);
    expect(roomStatus(room.id)).toBe('ACTIVE');
    await v.close();
  });

  for (const [tc, ex, requiresApproval, status] of [
    ['104', '168', false, 'CONFIRMED'],
    ['105', '171', true, 'PENDING_APPROVAL'],
  ] as const) {
    test(`[real] TC-RMM-UI012-${tc} ลบห้องที่มีการจองสถานะ ${status} → ลบห้องแล้ว การจองคงเดิม และไม่มี Email ถึงใคร (EX-mrr-${ex})`, async ({ browser }) => {
      const room = await makeRoom({ requiresApproval });
      const title = `E2E CHG delete${ex} ${RUN}`;
      const b = await bookIn(room.id, tomorrow(), title);
      expect(b.status).toBe(status);
      const was = rowOf(b.id);
      await settle(); // จดหมายของการจอง (ถ้ามี) ต้องถึงก่อนล้างกล่อง
      // ตัวควบคุม: ตัวกรองเดียวกันต้องเห็นจดหมาย "จองสำเร็จ" ของการจองนี้ ไม่อย่างนั้น "ไม่พบ" ข้างล่างไม่พิสูจน์อะไร
      if (!requiresApproval) expect((await mailsWith(title)).length).toBeGreaterThan(0);
      expect((await fetch(MAIL, { method: 'DELETE' })).ok).toBe(true);
      const v = await open(browser, 'ra1', `/UI-mrr-012?query=${room.code}`);
      v.page.on('dialog', (d) => d.accept());
      await archiveButton(v.page, room.code).click();
      await expect(v.page.getByText(DELETED, { exact: true })).toBeVisible();
      await settle();
      expect(roomStatus(room.id)).toBe('ARCHIVED');
      expect(rowOf(b.id)).toBe(was); // สถานะและเวลาเดิม
      expect([...(await mailsWith(title)), ...(await mailsWith(room.name))]).toEqual([]);
      await v.close();
    });
  }
});

// ------------------------------------------------------------------ อนุมัติการจองของห้องที่ถูกลบ (BR-mrr-005@v3)
test.describe('การจองของห้องที่ถูกลบแล้ว (BR-mrr-005@v3)', () => {
  /** การจองของ U1 ในห้องที่ต้องอนุมัติ ทำให้อยู่ในสถานะที่ตัวอย่างกำหนด แล้วลบห้อง */
  async function archivedWith(label: string, decide?: 'approve' | 'reject') {
    const room = await makeRoom({ requiresApproval: true });
    const title = `E2E CHG ${label} ${RUN}`;
    const slot = nearSlot(10);
    const b = await bookIn(room.id, slot, title);
    if (decide) {
      const done = await clients.ra1.post(`/bookings/${b.id}/${decide}`, { data: decide === 'reject' ? { reason: 'E2E ปฏิเสธก่อนลบห้อง' } : {} });
      expect(done.status(), await done.text()).toBeLessThan(300);
    }
    const gone = await clients.ra1.post(`/rooms/${room.id}/archive`);
    expect(gone.status(), await gone.text()).toBeLessThan(300);
    await settle();
    expect((await fetch(MAIL, { method: 'DELETE' })).ok).toBe(true);
    return { room, title, slot, b };
  }
  async function refusedBecauseGone(res: { ok(): boolean; json(): Promise<unknown> }, id: string, status: string, title: string) {
    expect(res.ok()).toBe(false);
    expect(await message(res)).toBe(ROOM_GONE);
    expect(statusOf(id)).toBe(status);
    await settle();
    expect(await mailsWith(title)).toEqual([]); // ไม่ส่ง Email แจ้งอนุมัติ
  }

  test('[real] TC-APR-UI009-108 อนุมัติการจองที่รออนุมัติของห้องที่ถูกลบ → ไม่อนุมัติ (EX-mrr-172)', async () => {
    const { b, title } = await archivedWith('gone172');
    await refusedBecauseGone(await clients.ra1.post(`/bookings/${b.id}/approve`), b.id, 'PENDING_APPROVAL', title);
  });

  test('[real] TC-APR-JOB-104 ยกเลิกอัตโนมัติส่ง Email ไม่สำเร็จ แล้วอนุมัติก่อนรอบถัดไป → ไม่อนุมัติ และรอบถัดไปยกเลิกพร้อมส่ง Email (EX-mrr-173)', async () => {
    const { b, title, slot } = await archivedWith('gone173');
    await mailDown();
    await setClock(slot.startAt);
    await runJobs(title);
    expect(statusOf(b.id)).toBe('PENDING_APPROVAL'); // งานรอบแรกส่งไม่ได้ การจองยังค้าง
    await mailUp();
    await setClock(later(slot.startAt, 3 * 60_000));
    await refusedBecauseGone(await clients.ra1.post(`/bookings/${b.id}/approve`), b.id, 'PENDING_APPROVAL', title);
    await runJobs(title);
    await expect.poll(async () => (await mailsWith(title)).length).toBeGreaterThan(0);
    expect(statusOf(b.id)).toBe('CANCELLED');
  });

  test('[real] TC-APR-UI010-113 เปลี่ยนผลจากปฏิเสธเป็นอนุมัติของห้องที่ถูกลบ → ไม่เปลี่ยนผล (EX-mrr-174)', async () => {
    const { b, title } = await archivedWith('gone174', 'reject');
    const res = await clients.ra1.post(`/bookings/${b.id}/decision`, { data: { decision: 'APPROVED', reason: 'ปฏิเสธผิดคน' } });
    await refusedBecauseGone(res, b.id, 'REJECTED', title);
  });

  test('[real] TC-APR-UI009-109 ปฏิเสธการจองที่รออนุมัติของห้องที่ถูกลบ → ปฏิเสธการจองสำเร็จ (EX-mrr-175)', async () => {
    const { b } = await archivedWith('gone175');
    const res = await clients.ra1.post(`/bookings/${b.id}/reject`, { data: { reason: 'ห้องเลิกใช้งาน' } });
    expect(res.status(), await res.text()).toBe(200);
    expect(await message(res)).toBe('ปฏิเสธการจองสำเร็จ');
    expect(statusOf(b.id)).toBe('REJECTED');
  });

  test('[real] TC-APR-UI010-114 เปลี่ยนผลจากอนุมัติเป็นปฏิเสธของห้องที่ถูกลบ → เปลี่ยนผลสำเร็จ (EX-mrr-176)', async () => {
    const { b } = await archivedWith('gone176', 'approve');
    const res = await clients.ra1.post(`/bookings/${b.id}/decision`, { data: { decision: 'REJECTED', reason: 'ห้องเลิกใช้งาน' } });
    expect(res.status(), await res.text()).toBe(200);
    expect(await message(res)).toBe('เปลี่ยนผลการอนุมัติสำเร็จ');
    expect(statusOf(b.id)).toBe('REJECTED');
  });
});
