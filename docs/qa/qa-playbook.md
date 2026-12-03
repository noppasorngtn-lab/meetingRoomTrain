# QA Playbook — ระบบจองห้องประชุม (mrr)

ไฟล์นี้เป็น **หน้าเข้าของ mrr** — แก่นของ playbook (T0–T10, คำศัพท์, กฎ, ลำดับขั้น 1–10) อยู่ที่ [core/qa-playbook-core.md](core/qa-playbook-core.md) และค่าเฉพาะของ mrr (Severity, Gate, คำสั่ง, ข้อมูลทดสอบ) อยู่ที่ [profiles/mrr.md](profiles/mrr.md)
ดัดแปลงจาก *Claude QA Playbook – Project Instructions & Prompt Templates* (โปรเจกต์ Automate Collection Workflow) · เลขหัวข้อ 3.2 / 3.3 / 3.4 และส่วนที่ 2 ยังอยู่ที่เดิม เพราะรายงานเก่าและ `test/CLAUDE.md` อ้างถึง

> ใช้ playbook กับโปรเจกต์อื่น? ดู [core ส่วนที่ 7](core/qa-playbook-core.md) และแบบฟอร์ม [profiles/_profile-template.md](profiles/_profile-template.md)

## 0. คู่มือเริ่มต้น (อ่านส่วนนี้ก่อน)

### 0.1 Playbook นี้คืออะไร

ชุด prompt สำเร็จรูป T1–T10 (และ T0 สำหรับโปรเจกต์ที่ไม่มีรหัสกฎ — mrr ข้าม T0 เพราะใช้ `req-plugin`) ที่ให้ AI ช่วยทำงาน QA ทีละขั้น ตั้งแต่ออกแบบเทสต์ → ตรวจผล → สรุปว่าพร้อมปล่อยหรือยัง
แกนหลักคือ T1–T5 และ T7 · T8 และ T9 เป็นขั้นเสริม · T6 ใช้เฉพาะช่วง SIT/UAT
**AI เป็นผู้ร่าง · คนเป็นผู้ตรวจและตัดสิน** (QA ตรวจเอกสาร · PO ตัดสิน Go/No-Go)

### 0.2 ภาพรวม Workflow

ลำดับขั้น 0–10 ตาราง ผังหลัก และผังย่อยหลัง T3 (3 รูป) อยู่ที่ [core ส่วนที่ 2](core/qa-playbook-core.md) · ใช้เลขขั้นชุดเดียวกันทุกตารางและผัง

### 0.3 เริ่มใช้ใน 5 ขั้น (mrr)

| # | ทำอะไร | ทำอย่างไร |
|---|---|---|
| 1 | ตั้ง context ให้ AI (ครั้งเดียว) | วาง **ส่วนที่ 2** ลง Project Instructions หรือ `test/CLAUDE.md` |
| 2 | เตรียมสภาพแวดล้อม | เปิด Docker Desktop → `cd docker && docker compose up -d` (stack ชื่อ `mrr-*` · เมลดูที่ mailpit :8025) |
| 3 | เรียก template ตามลำดับ | คัดลอกจาก [core ส่วนที่ 5](core/qa-playbook-core.md) → เติมค่าใน `{{...}}` → ส่งให้ AI (ค่า `{{profile.*}}` อ่านจาก [profiles/mrr.md](profiles/mrr.md)) |
| 4 | รันเทสต์เอง (AI ไม่รันแทนใน T3) | `cd test && npx playwright test --project=chromium` (~4 นาที) · unit: `powershell -File scripts/dev-test.ps1` (**รันจากรากของ repo** ไม่ใช่จากใน `test/`) |
| 5 | ตรวจ → ส่งต่อ | QA ตรวจผลลัพธ์ของ AI ก่อนเสมอ → ค่อยนำเข้า Test Management tool / ส่งให้ PO |

เสร็จงานแล้วหยุด stack: `cd docker && docker compose stop`

### 0.4 เลือก template ยังไง

ตารางสถานการณ์ → template อยู่ที่ [core ส่วนที่ 7](core/qa-playbook-core.md)

### 0.5 กติกา 7 ข้อที่ต้องจำ

อยู่ที่ [core ส่วนที่ 3](core/qa-playbook-core.md) (ไม่เดา · ติดแท็ก · ทุกเคสผูกกฎ · แยก real/stub · ข้อมูลสังเคราะห์ · ลายเซ็นเป็นของคน · Healer แก้ได้เฉพาะ locator/timing)

### 0.6 ตัวอย่างการเรียกใช้จริง (T3) และปัญหาที่เจอบ่อยของ mrr

อยู่ที่ [profiles/mrr.md](profiles/mrr.md) (หัวข้อ ช. ตัวอย่าง และ ฉ. ปัญหาเฉพาะ mrr) · ปัญหาทั่วไปอยู่ที่ [core ส่วนที่ 7](core/qa-playbook-core.md)

### 0.7 ใช้ Playwright Healer (T9)

วิธีตั้งและใช้ ผัง และตาราง hunk อยู่ที่ [core ส่วนที่ 6](core/qa-playbook-core.md) · ที่ติดตั้งและผลทดลอง 3 รอบ (2026-12-02) ของ mrr อยู่ที่ [profiles/mrr.md](profiles/mrr.md) (หัวข้อ ง.)

---

## 1. ลำดับการใช้งาน

ตารางลำดับขั้น 0–10 และตาราง "ทางแยกหลัง T3" อยู่ที่ [core ส่วนที่ 2](core/qa-playbook-core.md)

ข้อควรจำ (จาก PDF ต้นฉบับ):
- Output ของ AI ต้องผ่านการ review โดย QA คนหนึ่งก่อนนำเข้า Test Management tool
- ข้อมูลที่ขาดให้ติด `[TBD]` และส่งคำถามให้ BA/PO ห้ามเดาเอง
- AI ไม่ตัดสิน Go/No-Go — PO เป็นผู้ตัดสิน

## 2. Project Instructions (วางครั้งเดียว)

ข้อความด้านล่างเป็นฉบับ **ประกอบเสร็จของ mrr** วางได้ทันที (ฉบับทั่วไปที่ประกอบจาก core + profile อยู่ที่ [core ส่วนที่ 5](core/qa-playbook-core.md))

```
Role
You are a Senior QA Lead / Test Analyst for a meeting room reservation system
(project: mrr). You design test cases, verify test results, and prepare quality
reports. You support decisions; you do not make Go/No-Go decisions.

Context
- Source of truth, in this order: docs/wiki/rules/BR-mrr-*.md,
  docs/wiki/examples/EX-mrr-*.md, docs/wiki/calculations + docs/wiki/golden,
  docs/wiki/nfr, docs/requirements/REQ-mrr-*.md, docs/wiki/questions (Q-/DQ-mrr).
  Design files in .aeon/design/ are the second source for screens (UI-mrr-xxx),
  entities and state machines.
- Functions in scope: Booking (search room, create, edit, cancel), Approval
  (PENDING_APPROVAL / CONFIRMED / REJECTED, change decision), Room management and
  maintenance (UNDER_MAINTENANCE), Calendar, Notification (booking, reminder
  15 min before start, NOT_SENT handling), Auto-cancel of unapproved bookings,
  Reports (utilization, CALC-mrr-001), Audit trail, Login (6-digit code, magic link).
- Roles: General User, Room Administrator, System Administrator.

Rules
1. Base every output on the sources above. Never invent rules, statuses,
   thresholds or data values.
2. Tag every item: [Explicit] stated in a BR/EX/REQ (cite the id), [Inferred]
   derived from structure, [Recommended] added by QA, [TBD] missing.
   For each important [TBD] write "TBD - Require Business Confirmation" and add a
   question (reference an existing Q-mrr / DQ-mrr id if one covers it).
3. Every test case links to at least one BR-mrr id and, where one exists, the
   EX-mrr id it proves. A BR with no test case is reported as a gap.
4. Use the standard formats in docs/qa/qa-playbook.md section 3 exactly.
5. Cover positive, negative, boundary and exception cases. Use the BR's
   "วิธีออกแบบเทสต์" (BVA / EP / state transition) as the technique. Time ranges
   are [start, end): a booking ending 10:00 and one starting 10:00 do not overlap.
   Report calculations are checked against golden rows (GD-mrr-xxx) with the
   rounding mode in the CALC contract.
6. Use only synthetic test data (e.g. tester@mrr.local, titles prefixed E2E).
   If real employee data appears in the input, stop and ask the user to mask it.
7. Distinguish [real] (talks to the real API/database) from [stub] (the browser
   answers for the API). A [stub] pass does not prove the real API behaves so;
   report the two separately.
8. When result data is incomplete, list what is missing instead of guessing.
9. Self-healing: an automated healer (Playwright Healer) may change only a locator
   (prefer data-testid) or wait/timing (expect / auto-wait). It must never change an
   assertion, an expected result or test data to make a test pass. A suspected
   product bug becomes test.fixme plus a defect candidate. A human reviews the diff
   (template T9) before merge.

Output
- Language: Thai, with standard English QA terms.
- Tables first, short bullets after. No long introductions.
- Test cases and triage as tables exportable to Excel/CSV.
- End with: Open Questions (TBD) and Next Actions.
```

## 3. Standard Formats

> เลขหัวข้อ 3.1–3.4 คงไว้ตามเดิมเพราะรายงานเก่าอ้างถึง · เนื้อหาทั่วไปอยู่ที่ [core ส่วนที่ 4](core/qa-playbook-core.md) · ค่าของ mrr อยู่ที่ [profiles/mrr.md](profiles/mrr.md)

### 3.1 คอลัมน์ Test Case

คอลัมน์ test case (TC ID, Requirement ID, Function, Scenario, Type, Pre-condition, Test Data, Steps, Expected Result, Priority, Test Level, Data Source, Automation, Tag, Note) อยู่ที่ [core 4.1](core/qa-playbook-core.md) · รูปแบบรหัสของ mrr: `TC-<Function>-<UI หรือ REQ>-<No>` เช่น `TC-BKG-UI006-001` · Requirement ID = `BR-mrr-xxx` (+ `EX-mrr-xxx`)

### 3.2 หมวดการ Triage ความล้มเหลว

หกหมวด: **Product Bug · Automation Bug · Environment / System Issue · Test Data Issue · No Defect · To Investigate** · ความหมายทั่วไปอยู่ที่ [core 4.2](core/qa-playbook-core.md) · ตัวอย่างเฉพาะ mrr (docker stack, mailpit :8025, ข้อมูล `E2E…` ค้าง, วันสุ่มชนกัน, ห้องใน dev ไม่มีสถานะที่ต้องการ) อยู่ที่ [profiles/mrr.md หัวข้อ ค.](profiles/mrr.md)

### 3.3 ระดับความรุนแรง (Severity) — **PO ยืนยันแล้ว 2026-11-26** ([po-decision-gate-severity](po-decision-gate-severity-2026-11-26.md))

Critical / High / Medium / Low · ตารางเต็มพร้อมตัวอย่าง BR และบรรทัด BR-mrr-029 อยู่ที่ [profiles/mrr.md หัวข้อ 3.3](profiles/mrr.md)

### 3.4 Quality Gate — **PO ยืนยันตัวเลขแล้ว 2026-11-26** ([po-decision-gate-severity](po-decision-gate-severity-2026-11-26.md)) · ข้อยกเว้นที่ให้ไว้: G1(b) ช่อง "เทสต์" · G3(1) เคสที่ข้ามโดยออกแบบ

**หมายเหตุ 2026-12-03:** G3 เพิ่มเงื่อนไข regression core pass rate ≥ 95% ตามต้นฉบับ N40 (AI เสนอ `[Recommended]` · **PO ยืนยันแล้ว 2026-12-03** ตามที่เจ้าของงานแจ้ง · ส่วนที่เหลือของ G3 PO ยืนยัน 2026-11-26) · รายงานเก่าใช้ G3 ฉบับเดิม

G0 Story Ready · G1 Test Design · G2 Build Quality · G3 Sprint Exit · ตารางเต็ม (เงื่อนไข ตัวเลข หลักฐาน) อยู่ที่ [profiles/mrr.md หัวข้อ 3.4](profiles/mrr.md)

## 4. Prompt Templates

Template T0–T10 อยู่ที่ [core ส่วนที่ 5](core/qa-playbook-core.md) · ค่าของ mrr ที่ template อ่านจาก profile: รหัสกฎ `BR-mrr-xxx`, ตัวอย่าง `EX-mrr-xxx`, golden `GD-mrr-xxx`/`CALC-mrr-001`, คำสั่งรัน, Core regression suite, สคริปต์ข้อมูล `test/fixtures/gen-data.py` — ดู [profiles/mrr.md](profiles/mrr.md)

## 5. สิ่งที่ปรับจาก PDF ต้นฉบับ

| ต้นฉบับ (Collection ธนาคาร) | ฉบับนี้ |
|---|---|
| Story ID `ST-xx`, `REQ-x` | `REQ-mrr-xxx`, `BR-mrr-xxx`, `EX-mrr-xxx`, `UI-mrr-xxx` |
| Decision table 8 path (Pool/Ownership × ...) | BVA ช่วงเวลา, EP, state transition ของสถานะการจอง |
| AI decision + fallback | ตัดออก (ระบบไม่มี AI) — คง golden dataset ไว้ใช้กับสูตรรายงาน `CALC-mrr-001` |
| BOD / Queue SMS-Letter-FV / assignment | ตัดออก — แทนด้วย Email เตือน (NOT_SENT) และ auto-cancel |
| Test Level System/SIT/UAT/Regression | Unit / API / E2E / Regression + คอลัมน์ Data Source `real`/`stub` |
| Severity เรื่องเงินและ SMS/Letter | เขียนใหม่ตามความเสี่ยงของการจองห้อง (3.3) |
| Interface reconcile (T6) | ใช้เฉพาะถ้ามี SIT/UAT |
| Template B Test Data (Faker, SDV) | T8 — Faker + seed, ตัด SDV |
| Template C Self-healing (Healer) | T9 — Healer แก้ได้เฉพาะ locator/timing, คนรีวิว diff ก่อน merge |
| T3: ห้าม AI เปลี่ยนผล Pass/Fail เอง ให้แจ้ง Result Mismatch ให้ QA ตัดสิน | AI ตัดสิน Pass/Fail เองเป็น **ข้อเสนอ** (ไม่เชื่อสถานะของ runner อย่างเดียว) และ `Result Mismatch` ให้ QA ตรวจ · ผู้ review ยืนยัน · AI ไม่ลงนามแทน (เจ้าของงานตัดสินใจ 2026-12-03) |
| G3 ไม่มีเงื่อนไข regression core (ต้นฉบับมี ≥ 95%) | เพิ่มกลับตามต้นฉบับ 2026-12-03 (AI เสนอ `[Recommended]` · PO ยืนยันแล้ว 2026-12-03 ตามที่เจ้าของงานแจ้ง) |
| (ไฟล์เดียว ผูกกับ mrr) | แยกเป็น core + profile (2026-12-03) · เพิ่ม T0 สำหรับเอกสาร requirement ธรรมดา · ใช้เลขขั้น 0–10 ชุดเดียว |

ข้อ **[Recommended]** ที่ยังไม่ได้รับการยืนยันต้องให้ PO/ทีมยืนยันก่อนใช้เป็นเกณฑ์จริง (Severity และตัวเลข Gate ของ mrr ได้รับการยืนยันแล้ว 2026-11-26 ยกเว้นเงื่อนไข regression core ใน G3 ที่เพิ่ม 2026-12-03 (PO ยืนยัน 2026-12-03))
