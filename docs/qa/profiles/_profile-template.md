# Profile ของโปรเจกต์ — แบบฟอร์มเปล่า

คัดลอกไฟล์นี้เป็น `docs/qa/profiles/<ชื่อโปรเจกต์>.md` แล้วเติมทุกช่อง · core ([../core/qa-playbook-core.md](../core/qa-playbook-core.md)) อ่านค่าจากไฟล์นี้ผ่าน `{{profile.<ชื่อช่อง>}}`

**กติกาเมื่อไม่ทราบค่า:** ใส่ `[TBD]` แล้วเปิดคำถามไว้ท้าย profile (ผู้ตอบ + กำหนดตอบ) ห้ามเดาค่า · template ที่ต้องใช้ช่องนั้นจะติด `[TBD]` และถามต่อ ไม่ใช้ค่าสมมติ

## ก. ข้อมูลทั่วไป

| ช่อง | ความหมาย | ตัวอย่าง (mrr) | ค่าของโปรเจกต์นี้ |
|---|---|---|---|
| `project_name` | ชื่อและรหัสย่อโปรเจกต์ | ระบบจองห้องประชุม (mrr) | |
| `requirement_source` | `req-plugin` (มีรหัสกฎจาก plugin `req`) หรือ `plain-doc` (เอกสารธรรมดา → ต้องทำ T0 ก่อน) | `req-plugin` | |
| `rule_id_format` | รูปแบบรหัสกฎ (plain-doc ค่าเริ่มต้น `R-001`) | `BR-mrr-xxx` | |
| `example_id_format` | รูปแบบรหัสตัวอย่าง (ไม่มีให้ใส่ `none`) | `EX-mrr-xxx` | |
| `question_id_format` | รูปแบบรหัสคำถามที่ค้าง | `Q-mrr-xxx` / `DQ-mrr-xxx` | |
| `requirement_paths` | path ของเอกสาร requirement, rules, examples, design | `docs/wiki/rules`, `docs/wiki/examples`, `.aeon/design/` | |
| `context` | function ที่อยู่ในขอบเขตและบทบาทผู้ใช้ | Booking, Approval, ... / General User, Room Administrator, System Administrator | |
| `decision_owner` | ผู้ตัดสิน Go/Conditional Go/No-Go (AI ไม่ตัดสิน) | PO | |
| `reviewer` | ผู้ review output ของ AI และลงนาม (AI ไม่ลงนามแทน) | QA | |
| `requirement_owner` | เจ้าของ requirement ผู้ตอบคำถามและยืนยันข้อมูล | BA / PO | |
| `ai_decision` | ระบบมีการตัดสินใจด้วย AI หรือไม่ (`yes`/`no`) · ถ้า `yes` T1/T2/T5/T7 ต้องมีเคส fallback, golden dataset และบันทึกการเปลี่ยน AI model | no | |

## ข. สภาพแวดล้อมและข้อมูลทดสอบ

| ช่อง | ความหมาย | ตัวอย่าง (mrr) | ค่าของโปรเจกต์นี้ |
|---|---|---|---|
| `env_start` | คำสั่งเริ่ม environment | `cd docker && docker compose up -d` | |
| `env_run` | คำสั่งรันเทสต์ (คนรันเอง) | `cd test && npx playwright test --project=chromium` | |
| `env_stop` | คำสั่งหยุด environment | `cd docker && docker compose stop` | |
| `synthetic_data_rules` | กติกาข้อมูลสังเคราะห์ (โดเมนอีเมล, prefix ชื่อข้อมูล) | `*@mrr.local`, `E2E`, `LOAD` | |
| `real_vs_stub` | นิยามของโปรเจกต์ว่าอะไรคือ real และ stub (ระบุด้วยว่าเคส E2E ที่ผ่านเบราว์เซอร์ไปยัง backend จริงนับเป็น real หรือ stub) | browser ตอบแทน API = stub | |
| `test_levels` | ค่าที่ใช้ในคอลัมน์ Test Level | Unit / API / E2E / Regression (หรือ System / SIT / UAT / Regression) | |
| `default_test_level` | Test Level ค่าเริ่มต้นของเคส | E2E | |
| `automation_tools` | เครื่องมือและภาษามาตรฐานของ script แยกตาม Layer (UI / API) · ไม่มีให้ใส่ `none` | UI: Playwright Test (TypeScript) · API: Postman | |
| `test_management_tool` | ที่เก็บ test case และผลรัน (หรือ `repo`) | ชื่อเครื่องมือ | |
| `existing_tests_path` | path ของเทสที่มีอยู่แล้ว (T1 ห้ามสร้างซ้ำ) ไม่มีให้ใส่ `none` | `test/e2e/*.spec.ts`, `apps/api/test/**` | |
| `core_regression_suite` | เคสที่ต้องรันทุก build | จองซ้อน, สิทธิ์, อนุมัติ/ยกเลิกอัตโนมัติ, login | |

## ค. เกณฑ์คุณภาพ (ต้องมีผู้ยืนยัน + วันที่)

| ช่อง | ความหมาย | ผู้ยืนยัน / วันที่ |
|---|---|---|
| `severity_table` | ตัวอย่าง Severity 4 ระดับ (Critical/High/Medium/Low) ของโปรเจกต์ | |
| `gate_table` | เงื่อนไขและตัวเลข Gate G0–G3 | |
| `gate_waivers` | ข้อยกเว้นของ Gate ที่ผู้ตัดสินให้ไว้ (ไม่มีให้ใส่ `none` = ไม่มีข้อยกเว้น) | |

ถ้า `severity_table` หรือ `gate_table` ยังว่าง: ให้ T3/T4/T5 ติด `[TBD]` แล้วเปิดคำถาม ห้ามเดาระดับ Severity หรือตัวเลข Gate

## ง. Healer

| ช่อง | ความหมาย | ค่าของโปรเจกต์นี้ |
|---|---|---|
| `healer` | `yes` หรือ `no` · ถ้า `no` T9 และหัวข้อ Healer ใน core ถือว่า **ข้ามโดยออกแบบ** ไม่ใช่ขั้นที่ขาด | |
| `healer_install_path` | path ที่ติดตั้ง agent (เช่น `test/.claude/agents/`) | |

## จ. ไฟล์จาก plugin (ถ้ามี) — ค่าเริ่มต้นทุกช่องคือ `none`

path ด้านล่างเป็นค่าที่ **ต้องยืนยันต่อโปรเจกต์** (plugin เวอร์ชันอื่นอาจสร้างโครงโฟลเดอร์ต่างกัน)

| ช่อง | ตัวอย่าง (mrr) | ใช้ใน | ถ้า `none` ให้ทำอะไรแทน | ค่าของโปรเจกต์นี้ |
|---|---|---|---|---|
| `plugin_trace_file` | `.aeon/design/trace.design.json` | T7 | ข้ามการใช้ trace · เลือก regression จากรายการ change กับ Core suite แทน และบันทึกว่าไม่มี trace | `none` |
| `plugin_golden` | `GD-mrr-xxx`, `CALC-mrr-001` | T1, T2, T7, T8 | ข้ามเคสเทียบ golden · ไม่ถือเป็น gap | `none` |
| `plugin_datamodel` | `.aeon/design/datamodel.json` | T8 | ใช้ schema/migration ที่ระบุใน profile · ถ้าไม่มีให้ติด `[TBD]` | `none` |
| `plugin_req_test_field` | มี (ช่อง "เทสต์" ใน REQ) | เงื่อนไข G1(b) | ตัดเงื่อนไข G1(b) ออกจาก `gate_table` ของโปรเจกต์นั้น | `none` |

## ฉ. คำถามที่ยังค้าง

| # | คำถาม | ผู้ตอบ | กำหนดตอบ |
|---|---|---|---|
| | | | |

## ช. รายการยืนยันก่อนใช้จริง

ตอบให้ครบก่อนเริ่มโปรเจกต์ (ดู core ส่วนที่ 7) · ข้อที่ยังไม่ได้ตอบใส่ `[TBD]` พร้อมผู้ตอบ

| # | ต้องยืนยันเรื่อง | สถานะ / คำตอบ | ผู้ยืนยัน / วันที่ |
|---|---|---|---|
| 1 | องค์กรอนุญาตให้ส่ง requirement/schema เข้าบริการ AI ที่ใช้หรือไม่ (และตั้งค่า privacy ของเครื่องมือแล้วหรือไม่) | | |
| 2 | เครื่องมือเก็บ test case และรายงานผลรัน (`test_management_tool`) | | |
| 3 | เกณฑ์ผ่าน/ไม่ผ่านของ Quality Gate (`gate_table`) | | |
| 4 | เครื่องมือ API automation และการเชื่อมกับ API ภายนอกใน environment ทดสอบ | | |
| 5 | ภาษา/framework มาตรฐานของ script (`automation_tools`) | | |
| 6 | ผู้อนุมัติ privacy ก่อนใช้เครื่องมือสร้างข้อมูลที่เรียนรู้จากข้อมูลจริง (หรือยืนยันว่าไม่ใช้) | | |
| 7 | AI model ที่ขับ Healer/agent และค่าใช้จ่ายอยู่ที่ใคร (ถ้า `healer` = yes) | | |
