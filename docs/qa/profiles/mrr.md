# Profile: ระบบจองห้องประชุม (mrr)

ค่าของโปรเจกต์ mrr สำหรับ [core playbook](../core/qa-playbook-core.md) · แบบฟอร์มที่ใช้: [_profile-template.md](_profile-template.md) · หน้าเข้า: [qa-playbook.md](../qa-playbook.md)

## ก. ข้อมูลทั่วไป

| ช่อง | ค่า |
|---|---|
| `project_name` | ระบบจองห้องประชุม (mrr) |
| `requirement_source` | `req-plugin` (ข้าม T0) |
| `rule_id_format` | `BR-mrr-xxx` |
| `example_id_format` | `EX-mrr-xxx` |
| `question_id_format` | `Q-mrr-xxx` / `DQ-mrr-xxx` |
| `requirement_paths` | `docs/wiki/rules/BR-mrr-*.md` · `docs/wiki/examples/EX-mrr-*.md` · `docs/wiki/calculations` + `docs/wiki/golden` · `docs/wiki/nfr` · `docs/requirements/REQ-mrr-*.md` · `docs/wiki/questions` (Q-/DQ-mrr) · design: `.aeon/design/` (แหล่งที่สองของหน้าจอ UI-mrr-xxx, entity, state machine) |
| `decision_owner` | PO |
| `reviewer` | QA (QA_Noppasorn) |
| `requirement_owner` | BA / PO |
| `ai_decision` | no (ระบบไม่มี AI) |

### `context`

- Functions in scope: Booking (search room, create, edit, cancel), Approval (PENDING_APPROVAL / CONFIRMED / REJECTED, change decision), Room management and maintenance (UNDER_MAINTENANCE), Calendar, Notification (booking, reminder 15 min before start, NOT_SENT handling), Auto-cancel of unapproved bookings, Reports (utilization, CALC-mrr-001), Audit trail, Login (6-digit code, magic link).
- Roles: General User, Room Administrator, System Administrator.
- กติกาเวลา: ช่วงเวลาเป็น `[start, end)` — การจองที่จบ 10:00 กับที่เริ่ม 10:00 ไม่ทับกัน · รายงานตัวเลขตรวจกับ golden rows (GD-mrr-xxx) ตามโหมดปัดเศษใน CALC contract
- เทคนิคออกแบบเทสต์: ใช้ "วิธีออกแบบเทสต์" (BVA / EP / state transition) ที่ระบุในแต่ละ BR

## ข. สภาพแวดล้อมและข้อมูลทดสอบ

| ช่อง | ค่า |
|---|---|
| `env_start` | เปิด Docker Desktop แล้ว `cd docker && docker compose up -d` (stack ชื่อ `mrr-*` · เมลดูที่ mailpit :8025 · แอป `http://localhost:4173`) |
| `env_run` | `cd test && npx playwright test --project=chromium` (~4 นาที) · unit: `powershell -File scripts/dev-test.ps1` (**รันจากรากของ repo** ไม่ใช่จากใน `test/`) · ผลอยู่ที่ `test/results.json`, `test/test-results/` |
| `env_stop` | `cd docker && docker compose stop` |
| `synthetic_data_rules` | อีเมล `*@mrr.local` เท่านั้น (เช่น `tester@mrr.local`) · หัวข้อขึ้นต้น `E2E` หรือ `LOAD` · รหัสห้อง `E2ERM-` / `LOADRM-` · ไม่ใช้ SDV (license BSL 1.1, ไม่มีข้อมูลจริงให้เรียน) — [TBD] ถ้าจะใช้ต้องถาม PO |
| `real_vs_stub` | `real` = คุยกับ API/ฐานข้อมูลจริง · `stub` = browser ตอบแทน API · ผ่านด้วย stub ไม่พิสูจน์ว่า API จริงถูก |
| `test_levels` | Unit / API / E2E / Regression |
| `default_test_level` | E2E |
| `automation_tools` | UI: Playwright Test (TypeScript) `test/e2e/*.spec.ts` · API: [TBD] (unit/API test อยู่ใน `apps/api/test/**`) · สคริปต์ข้อมูล: Python + Faker |
| `test_management_tool` | [TBD] |
| `existing_tests_path` | `test/e2e/*.spec.ts`, `apps/api/test/**` |
| `core_regression_suite` | ตรวจจองซ้อน (BR-mrr-001) · สิทธิ์เข้าถึง (BR-mrr-003, 005, 021) · ลำดับอนุมัติ/ยกเลิกอัตโนมัติ · การเข้าสู่ระบบ |

### สคริปต์ข้อมูลสังเคราะห์ (ใช้กับ T8)

- สคริปต์เดิม: `test/fixtures/gen-data.py` (`python test/fixtures/gen-data.py --seed 42`), `load/seed-staging.mjs` — ขยายของเดิม ห้ามสร้างซ้ำ
- Schema: `apps/api/src/common/database/migrations/*.sql` และ `.aeon/design/datamodel.json`
- ตัวอย่าง scenario: ขอบ `[start,end)`, หัวข้อ 200/201 ตัวอักษร, `UNDER_MAINTENANCE`, `PENDING_APPROVAL`

## ค. เกณฑ์คุณภาพ

### 3.3 ระดับความรุนแรง (Severity) · ช่อง `severity_table` — **PO ยืนยันแล้ว 2026-11-26** ([po-decision-gate-severity](../po-decision-gate-severity-2026-11-26.md))

| ระดับ | ตัวอย่างในระบบนี้ |
|---|---|
| Critical | จองซ้อนทับได้ (BR-mrr-001), ผู้ใช้เห็น/แก้การจองของคนอื่น (BR-mrr-003, 021), เข้าสู่ระบบโดยไม่ผ่านรหัส (BR-mrr-026–028), สิทธิ์ผู้ดูแลรั่ว (BR-mrr-005, 018, 022) |
| High | สถานะอนุมัติ/ยกเลิกอัตโนมัติผิด (BR-mrr-004, 011, 016), รับจองห้องปิดปรับปรุง (BR-mrr-012), ส่ง Email เตือนซ้ำหรือไม่ส่ง (BR-mrr-008, 023) |
| Medium | ตัวเลขรายงานผิด (BR-mrr-006, 015), ร่องรอยการกระทำไม่ครบ (BR-mrr-017), ข้อความแจ้งผิด · การออกจากระบบ (BR-mrr-029 — PO ตัดสินเพิ่ม 2026-11-27 · T3R2-Q2 · ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) |
| Low | หน้าตา/ถ้อยคำ/การจัดวาง ที่ไม่กระทบการจอง |

### 3.4 Quality Gate · ช่อง `gate_table` — **PO ยืนยันตัวเลขแล้ว 2026-11-26** ([po-decision-gate-severity](../po-decision-gate-severity-2026-11-26.md)) · ข้อยกเว้นที่ให้ไว้: G1(b) ช่อง "เทสต์" · G3(1) เคสที่ข้ามโดยออกแบบ

| Gate | เงื่อนไข | หลักฐาน |
|---|---|---|
| G0 Story Ready | REQ มีกฎและตัวอย่างครบ, ไม่มี red card ค้างของ REQ นั้น, test data เป็นข้อมูลสังเคราะห์ | `docs/wiki/requirements`, `questions` |
| G1 Test Design | ทุก BR ของขอบเขตมี test case ≥ 1 เคส (ช่อง "เทสต์" ใน REQ ไม่เป็น 🔴), review test case แล้ว 100% | ผล T2 |
| G2 Build Quality | unit/API test ใน `apps/api/test/*` ผ่าน 100% | ผลรัน CI/คำสั่งทดสอบ |
| G3 Sprint Exit | รันครบ 100%, pass rate ≥ 95%, Critical/High เปิดอยู่ = 0, ทุก failure ถูก triage, **regression core pass rate ≥ 95%** (AI เสนอ `[Recommended]` ตามต้นฉบับ N40 เมื่อ 2026-12-03 · **PO ยืนยันแล้ว 2026-12-03** ตามที่เจ้าของงานแจ้ง ยังไม่มีบันทึกลายเซ็นของ PO — ส่วนอื่นของ G3 PO ยืนยัน 2026-11-26) | ผล T3 + defect list + ผล T7 (Core suite) |

**หมายเหตุเงื่อนไข regression core ใน G3:** รอบที่ไม่มีผลรัน Core suite ให้ T5 ระบุเงื่อนไขนี้เป็น `[TBD]` (ไม่ถือเป็น Pass) · รายงาน T5 ก่อน 2026-12-03 ใช้ G3 ฉบับเดิมและไม่ถูกแก้ย้อนหลัง

`gate_waivers`: G1(b) ช่อง "เทสต์" ใน REQ (ขึ้น 🔴 เสมอจากข้อจำกัดของ plugin `req` — gap G10) · G3(1) เคสที่ข้ามโดยออกแบบ

### ตัวอย่างหมวด Test Data Issue ของ mrr (ขยายความจาก 3.2)

ข้อมูลค้างจากรอบก่อน (หัวข้อ `E2E…`), วันสุ่มชนกัน, ห้องใน dev ไม่มีสถานะที่ต้องการ, การจองใหม่หลุดจากหน้าแรกของ "การจองของฉัน"

Environment / System Issue ของ mrr: docker stack, mailpit :8025, API/DB ไม่พร้อม · Automation Bug ของ mrr: locator (`data-testid`), assertion, timing

## ง. Healer

| ช่อง | ค่า |
|---|---|
| `healer` | `yes` |
| `healer_install_path` | `test/.claude/agents/` (โฟลเดอร์ `.claude/` ถูก `.gitignore` ไว้ ทีมอื่นต้องตั้งเอง) · เปิด Claude Code ใน `test/` · `e2e/seed.spec.ts` ว่างโดยออกแบบ (`testIgnore` ข้าม ยกเว้นตั้ง `PW_AGENTS=1`) |

### ข้อควรระวังและผลทดลอง Healer ของ mrr (จาก `t9-healer-trial-*.md`)

- Healer เปิดอ่านไฟล์ได้ทุกไฟล์ — สั่งห้ามได้แค่ในคำสั่ง บล็อกด้วยเครื่องมือไม่ได้ ถ้าเก็บเฉลยหรือคอมเมนต์ที่ชี้ว่าผิดตรงไหนไว้ใกล้เทส Healer จะเห็น
- Healer ไม่เทียบ BR/EX เอง จึงตัดสินไม่ได้ว่า expected หรือ product ผิด — ข้อสงสัยเป็น `[TBD]` ให้ QA เทียบ BR/EX
- ผลผ่านด้วย `[stub]` ไม่พิสูจน์ API จริง
- ทดลอง 3 รอบ (2026-12-02): Healer แก้ locator และ timing ได้ และไม่แก้ expected เพื่อให้ผ่านทุกรอบ · ผู้รีวิว T9 (QA_Automation) ตัดสินว่าพอยืนยันกฎข้อ 9 · ตัวอย่างอย่างละ 1 เคสต่อรอบ ไม่ใช่หลักฐานทางสถิติ จึงยังต้องรีวิว diff ทุกครั้ง

## จ. ไฟล์จาก plugin

| ช่อง | ค่า |
|---|---|
| `plugin_trace_file` | `.aeon/design/trace.design.json` |
| `plugin_golden` | `GD-mrr-xxx` / `CALC-mrr-001` (`docs/wiki/calculations`, `docs/wiki/golden`) |
| `plugin_datamodel` | `.aeon/design/datamodel.json` |
| `plugin_req_test_field` | มี (ช่อง "เทสต์" ใน REQ) |

## ฉ. ปัญหาที่เจอบ่อยเฉพาะ mrr

| อาการ | สาเหตุที่พบบ่อย | ทางแก้ |
|---|---|---|
| เคสล้มหลายสิบเคสทันทีหลังเปิด Docker | stack ยังไม่พร้อม / container ปิดไปตอนปิด Docker | `docker compose up -d` แล้วรอจน healthy · รันซ้ำ |
| จองห้องแล้วชน 409 "room not free" | ข้อมูล `E2E…` ค้างจากรอบก่อน / สุ่มวันซ้ำ | จัดเป็น Test Data Issue (3.2) ไม่ใช่ Product Bug · ข้อมูลค้าง: ล้างแล้วรันซ้ำ · ข้อมูลขาด/ไม่พอ: ใช้ T8 |
| AI ตอบว่า "ผ่าน Gate" | ตัวเลข Gate เป็น [Recommended] (เดิม) | ปัจจุบัน PO ยืนยันแล้ว (3.4) — ถ้า AI อ้าง Gate ให้ตรวจว่าใช้ตัวเลขใน 3.4 |
| full suite มีเคสล้มจาก spec ชั่วคราวของ lab | spec ทดลอง (เช่น `_heal-lab.spec.ts`) ยังไม่ถูกลบหรือไม่ถูก `testIgnore` | ลบ spec ชั่วคราวหลังทดลองทุกครั้ง |
| แก้ไฟล์ `.py` / spec แล้ว diff ทั้งไฟล์ | ไฟล์ผสม CRLF/LF | เปิดไฟล์แบบคงตัวท้ายบรรทัดเดิม แล้วเช็ก `git diff --stat` |

## ช. ตัวอย่างเรียกใช้จริง (T3 ของ mrr)

```
[T3 - Verify Test Results & Triage]
Run ID / Date: 2026-11-20   Environment / Build: 5c2dc48, docker stack ปกติ
Input:
- Test cases + Expected Result: docs/qa/t1-test-cases.csv
- Execution result: test/results.json
- Evidence: test/test-results/**
- Known defects: DEF-05
(ที่เหลือใช้ตาม core — T3)
```

ผลลัพธ์จริงของแต่ละขั้นอยู่ในโฟลเดอร์ `docs/qa/` เช่น `t2-coverage-report.md` (T2) · `t3-results-*.md` (T3) · `t4-def-*.md` (T4) · `t5-quality-gate-*.md` (T5) · `t7-regression-*.md` (T7) · `t9-healer-trial-*.md` (T9)

## ซ. คำถามที่ยังค้าง

ไม่มี (ของ profile นี้) · รายการค้างของโปรเจกต์ดู [pending-by-owner-2026-11-25.md](../pending-by-owner-2026-11-25.md)

## ฌ. รายการยืนยันก่อนใช้จริง

| # | ต้องยืนยันเรื่อง | สถานะ / คำตอบ | ผู้ยืนยัน / วันที่ |
|---|---|---|---|
| 1 | นโยบายส่งข้อมูลเข้าบริการ AI | [TBD] ยังไม่มีบันทึกในเอกสารของโปรเจกต์ | |
| 2 | เครื่องมือเก็บ test case/ผลรัน | [TBD] ตอนนี้เก็บเป็นไฟล์ใน `docs/qa/` | |
| 3 | เกณฑ์ Quality Gate | ยืนยันแล้ว (ดูหัวข้อ 3.4 ด้านบน) | PO · 2026-11-26 |
| 4 | เครื่องมือ API automation | [TBD] | |
| 5 | ภาษา/framework | UI: TypeScript (Playwright) · ข้อมูล: Python | ตามโค้ดใน repo |
| 6 | เครื่องมือสร้างข้อมูลที่เรียนรู้จากข้อมูลจริง (SDV) | ไม่ใช้ · ถ้าจะใช้ต้องถาม PO | |
| 7 | AI model ที่ขับ Healer และค่าใช้จ่าย | [TBD] | |
