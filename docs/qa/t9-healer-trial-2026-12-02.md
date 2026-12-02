# T9 — ทดลอง self-healing (2026-12-02)

ทดลองบน stack `mrr` จริง (`http://localhost:4173`) ด้วย spec ชั่วคราว 3 เคส ที่ใส่ความผิดพลาดตั้งใจไว้บนสำเนาของเคสใน `booking.spec.ts` (spec ถูกลบแล้ว ไม่ได้ commit)

**ข้อจำกัดของการทดลอง:** ยังไม่ได้ใช้ Playwright Healer agent จริง แก้โดย Claude ตามกฎข้อ 9 ของ Project Instructions เพื่อพิสูจน์ว่ากฎแยกของที่แก้ได้กับแก้ไม่ได้ออก `init-agents` ยังไม่ได้ติดตั้งใน repo (ดูข้อเสนอท้ายเอกสาร)

## A) Triage

| Lab | อาการ | หมวด (§3.2) | หลักฐาน | แท็ก |
|---|---|---|---|---|
| A | `getByTestId('ui-mrr-006-cancel-btn')` รอจนหมดเวลา | Automation Bug (locator drift) | testid จริงคือ `ui-mrr-006-cancel-form` (`BookingPage.tsx:180`) | [Explicit] |
| B | หา `ห้องนี้อนุมัติทันทีไม่ต้องรอ` ไม่เจอ | No Defect (expected เขียนผิด) | ข้อความจริง `ห้องนี้ต้องรออนุมัติก่อนใช้งาน` ผ่านใน `booking.spec.ts` เคสที่ 2 | [Explicit] |
| C | อ่านชื่อห้องได้ `กำลังโหลด…` (หน่วง API 1.5 วินาที) | Automation Bug (timing) | `textContent()` ไม่ retry | [Explicit] |

## B) Diff review

| Hunk | อนุญาต | ผล |
|---|---|---|
| A: `cancel-btn` → `cancel-form` | locator | Accept |
| C: `textContent()` + `expect(string)` → `expect(locator).not.toHaveText()` (auto-wait) | timing | Accept |
| B: เปลี่ยนข้อความที่คาดหวัง | แก้ expected result | **Reject** — Healer ห้ามแก้ ให้คนแก้ test case แล้วกลับไป T2 |

ผลหลังแก้: A, C ผ่าน · B ยังล้มโดยตั้งใจ

## ติดตั้ง Healer จริง (2026-12-02, หลังการทดลอง)

- รัน `npx playwright init-agents --loop=claude` ใน `test/` ได้ `.mcp.json`, `specs/README.md`, `e2e/seed.spec.ts` และ agent 3 ตัวใน `test/.claude/agents/` (planner, generator, healer)
- `seed.spec.ts` ว่างโดยออกแบบ จึงใส่ `testIgnore` ใน `playwright.config.ts` ให้ข้ามไฟล์นี้ ยกเว้นเมื่อมี env `PW_AGENTS=1` ซึ่ง `.mcp.json` ตั้งให้ MCP server ของ agent เท่านั้น
- ตรวจจำนวนเคส chromium: 256 รายการ (ตรงกับ 255 รัน + 1 ข้าม) · ไม่มี `testIgnore` หรือเมื่อตั้ง `PW_AGENTS=1` จะเป็น 257
- `.claude/` ถูก `.gitignore` ไว้ agent definition จึงอยู่ในเครื่องนี้เท่านั้น ทีมอื่นต้องรัน `init-agents` เอง
- ต้องเริ่ม session ใหม่ใน `test/` เพื่อให้ Claude Code โหลด agent และ MCP server

## Seed data (T8)

`gen-data.py --seed 42` โหลดเข้า DB สำเร็จ: users 12 · rooms 4 · bookings 22 · attendees 46 · ตรวจ exclusion constraint บน DB จริงแล้ว: กันช่วงเวลาเฉพาะ `PENDING_APPROVAL`, `CONFIRMED`, `APPROVED` ส่วน `CANCELLED` ไม่กัน (แถวทดสอบถูกลบแล้ว)
