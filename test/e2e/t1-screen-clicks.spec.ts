import { execFileSync } from 'node:child_process';
import { expect, test, type APIRequestContext, type Browser, type Locator, type Page } from '@playwright/test';
import { resetClock, setClock } from './support/clock';
import { as, nearSlot, stateOf, world } from './support/world';

/**
 * T1 2026-12-01 (docs/qa/t1-test-cases.md §B41) — คำสั่งสำเร็จที่ "กดบนหน้าจอ" ของ UI-mrr-009, 011, 012
 * และหน้าสุดท้ายที่ว่างหลังลบ (UI-mrr-012) · ทุกเคส [real]: หน้าจอจริง + API จริง + ฐานข้อมูลจริง
 * แต่ละเคสใช้ห้องของตัวเอง · ชื่อเป็น ASCII เพราะผ่าน psql บน Windows
 * บั๊กหน้าว่างทำเป็นเคสเฉพาะ UI-mrr-012 เพราะกรองด้วย ?query= ได้ · UI-mrr-009 และ 011 เป็นคิวรวม
 * การเติมคิวให้เกิน 20 จะทิ้งการจองและร่องรอยที่ลบไม่ได้ไว้ในฐานข้อมูล
 */
const RUN = Date.now().toString(36).toUpperCase();

const psql = (sql: string) =>
  execFileSync('docker', ['exec', 'mrr-db-1', 'psql', '-U', 'mrr', '-d', 'mrr', '-At', '-F', '|', '-c', sql], { encoding: 'utf8' }).trim();
const lines = (sql: string) => psql(sql).split('\n').filter(Boolean);

const clients: Record<string, APIRequestContext> = {};
test.beforeAll(async () => {
  for (const k of ['u1', 'ra1', 'ra2']) clients[k] = await as(k);
});
test.afterEach(async () => {
  await resetClock();
});
/** ร่องรอยและคำขอแก้ไขลบไม่ได้ (BR-mrr-018) จึงเก็บกวาดด้วยคำสั่งของระบบ: ปฏิเสธรายการค้าง · ลบ (archive) ห้อง */
test.afterAll(async () => {
  const rooms = `select id from meeting_rooms where code like 'E2E-CLK-${RUN}-%' or code like 'E2E-PG-${RUN}-%'`;
  try {
    for (const id of lines(`select a.id from booking_adjustment_requests a join bookings b on b.id = a.booking_id where a.status = 'PENDING' and b.room_id in (${rooms})`)) {
      await clients.ra2.post(`/adjustment-requests/${id}/reject`);
    }
    for (const id of lines(`select id from bookings where status = 'PENDING_APPROVAL' and room_id in (${rooms})`)) {
      await clients.ra1.post(`/bookings/${id}/reject`, { data: { reason: 'E2E เก็บกวาด' } });
    }
    for (const id of lines(`select id from meeting_rooms where status <> 'ARCHIVED' and id in (${rooms})`)) await clients.ra1.post(`/rooms/${id}/archive`);
  } catch (e) {
    console.log(`E2E-CLK-${RUN} cleanup incomplete: ${(e as Error).message}`);
  }
  await Promise.all(Object.values(clients).map((c) => c.dispose()));
});

async function makeRoom(code: string, over: { requiresApproval?: boolean } = {}) {
  const name = `${code} room`;
  const res = await clients.ra1.post('/rooms', {
    data: { code, name, capacity: 99, photos: [], facilityIds: [], requiresApproval: over.requiresApproval ?? false, approverId: null },
  });
  expect(res.status(), await res.text()).toBe(201);
  return { id: ((await res.json()) as { id: string }).id, code, name };
}
async function bookIn(roomId: string, slot: { startAt: string; endAt: string }, title: string) {
  const res = await clients.u1.post('/bookings', {
    data: { roomId, startAt: slot.startAt, endAt: slot.endAt, title, attendeeIds: [world.users.ra1.id], equipmentIds: [] },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()) as { id: string; status: string };
}
const statusOf = (bookingId: string) => psql(`select status from bookings where id = '${bookingId}'`);
const titleOf = (bookingId: string) => psql(`select title from bookings where id = '${bookingId}'`);
const roomStatus = (roomId: string) => psql(`select status from meeting_rooms where id = '${roomId}'`);

async function open(browser: Browser, who: string, path: string) {
  const context = await browser.newContext({ storageState: stateOf(who), baseURL: 'http://localhost:4173', locale: 'th-TH', timezoneId: 'Asia/Bangkok' });
  const page = await context.newPage();
  await page.goto(path);
  return { page, close: () => context.close() };
}
/** Turns a paged table (shared Pager) from its first page until `row` is on it, or the last page has been looked at. */
async function turnToRow(page: Page, row: Locator) {
  await expect(page.getByRole('row').nth(1)).toBeVisible(); // รายการโหลดแล้ว
  const next = page.getByRole('button', { name: 'หน้าถัดไป' });
  while ((await row.count()) === 0 && (await next.count()) && (await next.isEnabled())) {
    await next.click();
    await expect(page.getByRole('row').nth(1)).toBeVisible();
  }
  await expect(row).toHaveCount(1);
}
const said = (page: Page, text: string) => expect(page.getByText(text, { exact: true })).toBeVisible();

test.describe('คำสั่งที่กดบนหน้าจอ', () => {
  test('[real] TC-APR-UI009-110 RA กด "อนุมัติ" บน UI-mrr-009 → "อนุมัติการจองสำเร็จ" แถวหายจากคิว การจองเป็น APPROVED (EX-mrr-013 · BR-mrr-004)', async ({ browser }) => {
    const room = await makeRoom(`E2E-CLK-${RUN}-A`, { requiresApproval: true });
    const title = `E2E CLK approve ${RUN}`;
    const b = await bookIn(room.id, nearSlot(10), title);
    expect(b.status).toBe('PENDING_APPROVAL');
    const v = await open(browser, 'ra1', '/UI-mrr-009');
    const row = v.page.getByRole('row').filter({ hasText: title });
    await turnToRow(v.page, row);

    await row.getByTestId('ui-mrr-009-approve').click();

    await said(v.page, 'อนุมัติการจองสำเร็จ');
    await expect(row).toHaveCount(0);
    expect(statusOf(b.id)).toBe('APPROVED');
    await v.close();
  });

  test('[real] TC-APR-UI011-107 RA2 กด "อนุมัติคำขอ" บน UI-mrr-011 → "อนุมัติคำขอแก้ไขสำเร็จ" คำขอหายจากคิว หัวข้อเปลี่ยน (EX-mrr-045 · BR-mrr-014)', async ({ browser }) => {
    const room = await makeRoom(`E2E-CLK-${RUN}-B`);
    const slot = nearSlot(10);
    const before = `E2E CLK adjust before ${RUN}`;
    const after = `E2E CLK adjust after ${RUN}`;
    const b = await bookIn(room.id, slot, before);
    await setClock(new Date(Date.parse(slot.endAt) + 60_000));
    const asked = await clients.ra1.post(`/bookings/${b.id}/admin-edit`, { data: { title: after, reason: 'ผู้จองพิมพ์หัวข้อผิด' } });
    expect(asked.status(), await asked.text()).toBe(200);
    expect(titleOf(b.id)).toBe(before);
    const v = await open(browser, 'ra2', '/UI-mrr-011');
    const row = v.page.getByRole('row').filter({ hasText: before });
    await turnToRow(v.page, row);

    await row.getByTestId('ui-mrr-011-approve').click();

    await said(v.page, 'อนุมัติคำขอแก้ไขสำเร็จ');
    await expect(row).toHaveCount(0);
    expect(titleOf(b.id)).toBe(after);
    expect(psql(`select status from booking_adjustment_requests where booking_id = '${b.id}'`)).toBe('APPROVED');
    await v.close();
  });

  test('[real] TC-RMM-UI012-106 RA กด "ปิดปรับปรุง" แล้ว "เปิดใช้งาน" บน UI-mrr-012 → แจ้งผลทั้งสองครั้ง สถานะห้องเปลี่ยนตาม การจองเดิมคงอยู่ (EX-mrr-016 · BR-mrr-012)', async ({ browser }) => {
    const room = await makeRoom(`E2E-CLK-${RUN}-C`);
    const b = await bookIn(room.id, nearSlot(10), `E2E CLK maintenance ${RUN}`);
    const v = await open(browser, 'ra1', `/UI-mrr-012?query=${room.code}`);
    const row = v.page.locator(`tr[data-row-key="${room.code}"]`);
    const toggle = row.getByTestId('ui-mrr-012-toggle-maintenance');
    await expect(toggle).toHaveText('ปิดปรับปรุง');

    await toggle.click();

    await said(v.page, 'ตั้งห้องเป็นปิดปรับปรุงแล้ว การจองที่มีอยู่คงเดิม');
    await expect(toggle).toHaveText('เปิดใช้งาน');
    expect(roomStatus(room.id)).toBe('UNDER_MAINTENANCE');
    expect(statusOf(b.id)).toBe('CONFIRMED');

    await toggle.click();

    await said(v.page, 'เปิดห้องใช้งานแล้ว');
    await expect(toggle).toHaveText('ปิดปรับปรุง');
    expect(roomStatus(room.id)).toBe('ACTIVE');
    await v.close();
  });

  test('[real] TC-RMM-UI012-107 RA กด "ลบห้อง" แล้วยืนยัน → "ลบห้องแล้ว" ห้องหายจากรายการ เป็น ARCHIVED การจองเดิมคงอยู่ (EX-mrr-168 · BR-mrr-005)', async ({ browser }) => {
    const room = await makeRoom(`E2E-CLK-${RUN}-D`);
    const b = await bookIn(room.id, nearSlot(10), `E2E CLK delete ${RUN}`);
    const v = await open(browser, 'ra1', `/UI-mrr-012?query=${room.code}`);
    const row = v.page.locator(`tr[data-row-key="${room.code}"]`);
    v.page.once('dialog', (d) => d.accept()); // Playwright ปัดกล่องยืนยันทิ้งถ้าไม่ตอบ

    await row.getByTestId('ui-mrr-012-archive').click();

    await said(v.page, 'ลบห้องแล้ว');
    await expect(row).toHaveCount(0);
    expect(roomStatus(room.id)).toBe('ARCHIVED');
    expect(statusOf(b.id)).toBe('CONFIRMED');
    await v.close();
  });
});

test.describe('หน้าสุดท้ายที่ว่างหลังลบ', () => {
  test('[real] TC-RMM-UI012-108 ลบห้องเดียวที่อยู่หน้า 2 ของผลค้นหา → กลับหน้า 1 คำค้นยังอยู่ แสดง "ลบห้องแล้ว" และมีรายการ 20 ห้อง (UI-mrr-012 overflow · BR-mrr-005)', async ({ browser }) => {
    test.setTimeout(120_000);
    const prefix = `E2E-PG-${RUN}`;
    const rooms: { id: string; code: string }[] = [];
    // ปิดปรับปรุงทันทีหลังสร้าง: ห้อง ACTIVE ของเคสจะไม่ไปดันห้องอื่นตกหน้าแรกของการค้นหา แม้รอบรันหยุดกลางทาง
    for (let i = 1; i <= 21; i++) {
      const room = await makeRoom(`${prefix}-${String(i).padStart(2, '0')}`);
      const closed = await clients.ra1.post(`/rooms/${room.id}/maintenance`, { data: {} });
      expect(closed.status(), await closed.text()).toBe(200);
      rooms.push(room);
    }
    const last = rooms[20];
    const v = await open(browser, 'ra1', `/UI-mrr-012?query=${prefix}&page=2`);
    const codes = v.page.getByTestId('ui-mrr-012-ent-002-code');
    await expect(codes).toHaveText([last.code]);
    await expect(v.page.getByText('หน้า 2 จาก 2', { exact: true })).toBeVisible();
    v.page.once('dialog', (d) => d.accept());

    await v.page.locator(`tr[data-row-key="${last.code}"]`).getByTestId('ui-mrr-012-archive').click();

    await expect(codes).toHaveText(rooms.slice(0, 20).map((r) => r.code));
    await said(v.page, 'ลบห้องแล้ว');
    const url = new URL(v.page.url());
    expect(url.searchParams.get('query')).toBe(prefix);
    expect(url.searchParams.get('page')).toBe('1');
    expect(roomStatus(last.id)).toBe('ARCHIVED');
    await v.close();
  });
});
