import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { as, nearSlot, stateOf } from './support/world';
import { uiDate } from './support/ui-format';

/**
 * เคสเขียนจากร่าง EX A, B, C ใน docs/qa/req-request-ex-validation-delete-2026-11-18.md ตอนที่ req ยังไม่ได้ออก EX
 * 2026-12-01 ผูกกับ EX จริงแล้ว (t1-test-cases.md §B25): 104 → EX-mrr-155 · 105 → EX-mrr-151 · 106 → EX-mrr-156 (BR-mrr-001@v2)
 * TC-RMM-UI013-112 (ร่าง C) ตรงข้อความถามของ EX-mrr-167 แต่เดินทางกดยืนยัน · ร่าง D และ E ได้คำตอบแล้วใน EX-mrr-167, 168, 171
 * เคสของสามข้อนั้นอยู่ใน t1-chg009.spec.ts · การปิด OQ-T1-11 / OQ-T1-12 เป็นของ QA
 */
const MESSAGE = 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม';
const CONFIRM = 'การลบจะเลิกใช้ห้องถาวรและเปิดกลับไม่ได้ การจองเดิมคงไว้ ยืนยันลบหรือไม่';
const psql = (sql: string) =>
  execFileSync('docker', ['exec', 'mrr-db-1', 'psql', '-U', 'mrr', '-d', 'mrr', '-At', '-c', sql], { encoding: 'utf8' }).trim();

test.describe('ค้นหาห้องว่าง: ตรวจเวลา · EX-mrr-151, 155, 156', () => {
  test.use({ storageState: stateOf('u1') });

  async function fill(page: import('@playwright/test').Page, date: string, start: string, end: string) {
    await page.goto('/UI-mrr-004');
    await page.getByTestId('ui-mrr-004-search-date').fill(uiDate(date));
    await page.getByTestId('ui-mrr-004-search-start-time').fill(start);
    await page.getByTestId('ui-mrr-004-search-end-time').fill(end);
    await page.getByTestId('ui-mrr-004-attendee-count').fill('1');
  }
  const searches = (page: import('@playwright/test').Page) => {
    const seen: string[] = [];
    page.on('request', (r) => r.url().includes('/rooms/available') && seen.push(r.url()));
    return seen;
  };

  for (const [tc, label, start, end] of [
    ['104', 'เวลาสิ้นสุดก่อนเวลาเริ่ม (14:00 → 13:00) · EX-mrr-155', '14:00', '13:00'],
    ['105', 'เวลาเริ่มเท่ากับเวลาสิ้นสุด (14:00 → 14:00) · EX-mrr-151 · ขอบ [start, end)', '14:00', '14:00'],
  ] as const) {
    test(`[real] TC-BKG-UI004-${tc} ${label} → ไม่ค้นหา แสดง "${MESSAGE}" (BR-mrr-001@v2)`, async ({ page }) => {
      const slot = nearSlot(13);
      const seen = searches(page);
      await fill(page, slot.date!, start, end);
      await page.getByTestId('ui-mrr-004-search').click();

      await expect(page.getByText(MESSAGE, { exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'ผลการค้นหา' })).toHaveCount(0); // ไม่ได้ค้นหา
      expect(seen).toHaveLength(0); // ไม่มีคำขอไป API

      // ฝั่ง API ใช้ประโยคเดียวกัน (ยิงตรง)
      const u1 = await as('u1');
      const res = await u1.get(`/rooms/available?date=${slot.date}&start=${start}&end=${end}&attendees=1`);
      expect(res.status()).toBe(400);
      expect(await res.text()).toContain(MESSAGE);
      await u1.dispose();
    });
  }

  test('[real] TC-BKG-UI004-106 สิ้นสุดมากกว่าเริ่ม 1 นาที (14:00 → 14:01) ผู้เข้าร่วม 6 คน → ค้นหาได้ ไม่มีข้อความตรวจเวลา แสดงห้องพร้อมปุ่มไปหน้าจอง (EX-mrr-156 · BR-mrr-001@v2)', async ({ page }) => {
    // ห้องของเคสเอง ความจุ 10 ตามตัวอย่าง · สิ่งอำนวยความสะดวกของเคสเองใช้กรองผล ให้ห้องไม่ตกไปหน้าถัดไป
    const run = Date.now().toString(36).toUpperCase();
    const ra1 = await as('ra1');
    const made = await ra1.post('/facilities', { data: { name: `E2E CHG S156 ${run}` } });
    expect(made.status(), await made.text()).toBe(201);
    const facility = ((await made.json()) as { facility: { id: string; name: string } }).facility;
    const name = `E2E CHG Search ${run}`;
    const room = await ra1.post('/rooms', { data: { code: `E2E-CHG-S-${run}`, name, capacity: 10, photos: [], facilityIds: [facility.id], requiresApproval: false, approverId: null } });
    expect(room.status(), await room.text()).toBe(201);
    const roomId = ((await room.json()) as { id: string }).id;
    try {
      const slot = nearSlot(14);
      await fill(page, slot.date!, '14:00', '14:01');
      await page.getByTestId('ui-mrr-004-attendee-count').fill('6');
      await page.getByTestId('ui-mrr-004-ent-004-name').getByLabel(facility.name, { exact: true }).check();
      await page.getByTestId('ui-mrr-004-search').click();

      await expect(page.getByRole('heading', { name: 'ผลการค้นหา' })).toBeVisible();
      await expect(page.getByText(MESSAGE, { exact: true })).toHaveCount(0);
      const row = page.locator(`tr[data-row-key="${roomId}"]`);
      await expect(row.getByTestId('ui-mrr-004-ent-003-capacity')).toHaveText('10 คน');
      await expect(row.getByTestId('ui-mrr-004-book')).toHaveText('ไปหน้าจอง');
    } finally {
      await ra1.post(`/rooms/${roomId}/archive`);
      await ra1.patch(`/facilities/${facility.id}`, { data: { active: false } });
      await ra1.dispose();
    }
  });
});

test.describe('ลบห้อง: ข้อความยืนยัน · ร่าง EX C', () => {
  test.use({ storageState: stateOf('ra1') });
  const CODE = `E2E-CNF-${Date.now().toString(36).toUpperCase()}`;
  const NAME = `E2E Confirm ${CODE.slice(8)}`;

  test.beforeAll(async () => {
    const ra1 = await as('ra1');
    const res = await ra1.post('/rooms', { data: { code: CODE, name: NAME, capacity: 8, photos: [], facilityIds: [], requiresApproval: false, approverId: null } });
    expect(res.status(), await res.text()).toBeLessThan(300);
    await ra1.dispose();
  });
  test.afterAll(() => {
    const room = `(select id from meeting_rooms where code = '${CODE}')`;
    try {
      psql(
        `with f as (delete from room_version_facilities where room_version_id in (select id from meeting_room_versions where room_id = ${room})), ` +
          `r as (delete from meeting_rooms where code = '${CODE}'), v as (delete from meeting_room_versions where room_id = ${room}) select 1`,
      );
    } catch {
      console.log(`E2E room ${CODE} stays in dev (still referenced)`);
    }
  });

  test('[real] TC-RMM-UI013-112 RA กดลบห้อง → ระบบถามด้วยข้อความยืนยันตามตัวอักษร ก่อนที่ห้องจะถูกลบ ([Recommended] · ร่าง EX C · OQ-T1-12)', async ({ page }) => {
    let asked = '';
    let statusWhenAsked = '';
    page.on('dialog', async (d) => {
      asked = d.message();
      statusWhenAsked = psql(`select status from meeting_rooms where code = '${CODE}'`); // ยังไม่ลบตอนที่ถาม
      await d.accept(); // ผลของการกดไม่ยืนยันยังเป็น [TBD] (ร่าง EX D) จึงไม่ทดสอบทางนั้น — กดยืนยันเพื่อเก็บกวาดห้อง
    });
    await page.goto(`/UI-mrr-012?query=${CODE}`);
    const row = page.getByRole('row').filter({ has: page.getByTestId('ui-mrr-012-ent-002-code').filter({ hasText: CODE }) });
    await row.getByTestId('ui-mrr-012-archive').click();
    await expect(page.getByText('ลบห้องแล้ว', { exact: true })).toBeVisible();

    expect(asked).toBe(`ลบห้อง ${NAME}\n\n${CONFIRM}`); // ตรงตัวอักษร รวมชื่อห้องบรรทัดแรก (ชื่อห้องหน้าประโยคเป็นของโค้ด ไม่อยู่ในคำตัดสิน [TBD])
    expect(statusWhenAsked).toBe('ACTIVE'); // ถามก่อนลบ ไม่ใช่ลบแล้วค่อยถาม
  });
});
