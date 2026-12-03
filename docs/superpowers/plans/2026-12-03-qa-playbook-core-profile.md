# QA Playbook core + profile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** แยก `docs/qa/qa-playbook.md` เป็นแก่นที่ใช้ข้ามโปรเจกต์ได้ (core) กับค่าของโปรเจกต์ (profile) โดยที่ mrr ใช้ต่อได้และลิงก์เก่าไม่พัง

**Architecture:** สร้าง `docs/qa/core/qa-playbook-core.md` (T0–T9, คำศัพท์, กฎ, ลำดับขั้น 1–10), `docs/qa/profiles/_profile-template.md`, `docs/qa/profiles/mrr.md` แล้วลดรูป `docs/qa/qa-playbook.md` เป็นหน้าเข้าของ mrr ที่คงเลขหัวข้อเดิม ย้ายเนื้อหาแบบคงข้อความเดิม (verbatim) ไม่เขียนใหม่ เว้นแต่ส่วนที่ต้องทำให้ทั่วไป

**Tech Stack:** Markdown, Mermaid, grep/ripgrep ใช้ตรวจ

**Spec:** `docs/superpowers/specs/2026-12-03-qa-playbook-core-profile-design.md` (อนุมัติโดยเจ้าของงาน 2026-12-03)

## Global Constraints

- ห้ามแก้รายงานเก่าใน `docs/qa/` (t1–t7, po-decision-*, pending-by-owner ฯลฯ) และ `docs/ops/ops-playbook.md`
- path `docs/qa/qa-playbook.md` ต้องอยู่ที่เดิม · หัวข้อ `3.2`, `3.3`, `3.4` ต้องยังอยู่ใน `qa-playbook.md` · เลขส่วนที่ 3 = Standard Formats
- เลข template T1–T9 คงเดิม เพิ่มเฉพาะ **T0**
- ตัวเลข Gate G0–G3 และนิยาม Severity ของ mrr ห้ามเปลี่ยน · ต้องคงข้อความ "PO ยืนยันแล้ว 2026-11-26" และลิงก์ `po-decision-gate-severity-2026-11-26.md` ไว้ครบ รวมข้อยกเว้น G1(b), G3(1) และบรรทัด BR-mrr-029 ใน Severity Medium
- ลำดับขั้นใช้เลข 1–10 ชุดเดียว (ตามตาราง "ลำดับคำสั่ง" เดิม) ทุกตารางและผังอ้างเลขเดียวกัน · ใช้คำว่า "Gate" คำเดียว ไม่ใช้ "ประตู/ด่าน"
- `core/` ห้ามมีคำว่า `mrr`, `.aeon`, `docs/wiki`, `GD-`, `CALC-` · ค่าที่มาจาก profile เขียนเป็น `{{profile.<ชื่อช่อง>}}` · ค่าที่เติมต่อรอบยังเป็น `{{...}}`
- กฎที่ต้องคงทุกโปรเจกต์: AI ร่าง คนตัดสิน · AI ไม่ลงนาม/ไม่ review แทนคน · AI ไม่ตัดสิน Go/No-Go · Healer แก้ได้เฉพาะ locator และ wait/timing
- ข้อมูลที่ไม่ทราบให้ติด `[TBD]` ห้ามเดา
- ไม่ commit จนกว่าเจ้าของงานสั่ง (ขั้น commit ทุกขั้นด้านล่างเป็นขั้นที่รอคำสั่ง)

## Review Focus

1. **profile มีช่องที่ยังเป็น `[TBD]`/ว่าง** — ผู้ใช้คาดหวังว่า template ไม่ค้างและไม่เดาค่า → ทดสอบใน Task 1 (แบบฟอร์มระบุพฤติกรรมเมื่อช่องว่าง)
2. **เอกสาร requirement ธรรมดาที่กฎไม่ชัดหรือขัดกันเอง** — คาดหวังให้ T0 ติด `[TBD]` พร้อมคำถาม ไม่ตีความเอง → Task 2
3. **เอกสาร requirement มีข้อมูลบุคคลจริง** — คาดหวังให้ T0 หยุดและขอให้ปิดบัง (กฎข้อ 6 เดิม) → Task 2
4. **profile ตั้ง Healer = ไม่ใช้** — คาดหวังให้ T9 และหัวข้อ Healer ถูกข้ามอย่างชัดเจน ไม่ถือเป็นขั้นที่ขาด → Task 2
5. **คนเปิดรายงานเก่าที่อ้าง §3.3/§3.4/§3.2** — คาดหวังว่าเจอหัวข้อนั้นและกดไปถึงตารางจริงได้ในหนึ่งคลิก → Task 3

---

### Task 1: Profile template และ profile ของ mrr

**Files:**
- Create: `docs/qa/profiles/_profile-template.md`
- Create: `docs/qa/profiles/mrr.md`
- Read-only source: `docs/qa/qa-playbook.md` (ส่วนที่ 2, 3.3, 3.4, 0.6, 0.7, 0.8 ข้อควรระวัง, T7 Core suite)

**Interfaces:**
- Produces: ชื่อช่องที่ core อ้างผ่าน `{{profile.<ช่อง>}}` ต้องใช้ชื่อเหล่านี้ตรงตัว: `project_name`, `requirement_source` (`req-plugin`|`plain-doc`), `rule_id_format`, `example_id_format`, `question_id_format`, `requirement_paths`, `context`, `severity_table`, `gate_table`, `gate_waivers`, `env_start`, `env_run`, `env_stop`, `synthetic_data_rules`, `real_vs_stub`, `core_regression_suite`, `healer` (`yes`|`no`) + `healer_install_path`, `decision_owner`, `reviewer`, และกลุ่ม plugin: `plugin_trace_file`, `plugin_golden`, `plugin_datamodel`, `plugin_req_test_field` (ค่าเริ่มต้น `none`)
- Consumes: ไม่มี

- [ ] **Step 1: เขียน `_profile-template.md`** เป็นตารางช่อง | ความหมาย | ตัวอย่าง | ถ้าไม่ทราบ ครบทุกช่องข้างบน ระบุชัดว่า ช่องที่ไม่ทราบให้ใส่ `[TBD]` + เปิดคำถามใน profile ห้ามเดา · ช่องกลุ่ม plugin ค่าเริ่มต้น `none` พร้อมคอลัมน์ "ถ้า none ให้ทำอะไรแทน" ตามตารางในสเปกหัวข้อ 5.3 · ช่อง Severity/Gate ต้องมีที่ใส่ "ผู้ยืนยัน + วันที่" · ช่อง `healer = no` ต้องบอกว่า T9 และหัวข้อ Healer ถือว่าข้ามโดยออกแบบ

- [ ] **Step 2: เขียน `mrr.md`** โดยย้ายแบบคงข้อความเดิม: ตาราง 3.3 (Severity ทั้งบรรทัด BR-mrr-029), ตาราง 3.4 (Gate + ข้อยกเว้น G1(b), G3(1) + ข้อความ PO ยืนยัน + ลิงก์), ส่วน Context ของ Project Instructions (function, role), คำสั่ง docker/playwright, กติกา `*@mrr.local`/`E2E`/`LOAD`, นิยาม real/stub, Core regression suite ของ T7, แถว troubleshooting เฉพาะ mrr (ชน 409, mailpit, E2E ค้าง, spec ชั่วคราว `_heal-lab.spec.ts`), ตัวอย่าง T3 จริง (0.6), และผลทดลอง Healer 3 รอบ 2026-12-02 · ตั้ง `requirement_source = req-plugin` และ `plugin_trace_file = .aeon/design/trace.design.json`, `plugin_golden = GD-mrr-xxx / CALC-mrr-001`, `plugin_datamodel = .aeon/design/datamodel.json`, `plugin_req_test_field = มี (ช่อง "เทสต์" ใน REQ)`

- [ ] **Step 3: ตรวจว่าไม่มีเนื้อหาตก**
  Run: `rg -c "BR-mrr-029|G1\(b\)|G3\(1\)|po-decision-gate-severity-2026-11-26|2026-11-26" docs/qa/profiles/mrr.md`
  Expected: ทุกคำค้นพบอย่างน้อย 1 ครั้ง (รันแยกทีละคำและดูว่าไม่มีคำไหนเป็น 0)

- [ ] **Step 4: ตรวจว่าทุกช่องใน Interfaces มีใน template และ mrr**
  Run: `for f in project_name requirement_source rule_id_format example_id_format question_id_format requirement_paths context severity_table gate_table gate_waivers env_start env_run env_stop synthetic_data_rules real_vs_stub core_regression_suite healer healer_install_path decision_owner reviewer plugin_trace_file plugin_golden plugin_datamodel plugin_req_test_field; do for p in _profile-template mrr; do rg -q "$f" docs/qa/profiles/$p.md || echo "MISSING $f in $p"; done; done`
  Expected: ไม่พิมพ์อะไรออกมา

- [ ] **Step 5: Commit (รอคำสั่งเจ้าของงาน)** — `git add docs/qa/profiles` · message: `docs(qa): add profile template and mrr profile`

---

### Task 2: Core playbook

**Files:**
- Create: `docs/qa/core/qa-playbook-core.md`
- Read-only source: `docs/qa/qa-playbook.md` (0.1–0.5, 0.8 วิธีตั้ง/ใช้, 1, 2, 3.1, 3.2, 4)

**Interfaces:**
- Consumes: ชื่อช่อง `{{profile.*}}` จาก Task 1 (ใช้ตรงตัว)
- Produces: หัวข้อใน core ที่ Task 3 ลิงก์ถึง ต้องมีหัวข้อชื่อตรงนี้: `## 1. คำศัพท์`, `## 2. ลำดับขั้น`, `## 3. กฎ 7 ข้อ`, `## 4. Standard Formats`, `## 5. Template T0–T9`, `## 6. Healer (T9)`, `## 7. เริ่มกับโปรเจกต์ใหม่` · ผัง Mermaid และตารางลำดับอ้างเลขขั้น 1–10 ตามตารางลำดับคำสั่งเดิม โดยมี T0 เป็นขั้น 0 (ข้ามได้เมื่อ `requirement_source = req-plugin`)

- [ ] **Step 1: เขียน `## 1. คำศัพท์`** ครบ: Gate (G0–G3), Round, real/stub, triage, hunk, fixme, Healer, แท็ก `[Explicit] [Inferred] [Recommended] [TBD]`, Go/Conditional Go/No-Go (ผู้ตัดสิน = `{{profile.decision_owner}}`) · ใช้ "Gate" เท่านั้น

- [ ] **Step 2: เขียน `## 2. ลำดับขั้น`** ตารางเดียว ขั้น 0–10 พร้อมผัง Mermaid หลัก 1 รูปและผังย่อยหลัง T3 อีก 3 รูป (Environment/Test Data · Automation Bug · Product Bug/No Defect/To Investigate) ย้ายจากไฟล์เดิม แก้ทุกป้าย "ขั้น N" ให้ตรงกับตารางลำดับในหัวข้อนี้ · คงหมายเหตุ `[Inferred]` ของเส้น To Investigate → T3 · คำสั่งรันใช้ `{{profile.env_start}}`, `{{profile.env_run}}`, `{{profile.env_stop}}`

- [ ] **Step 3: เขียน `## 3` ถึง `## 4`** กฎ 7 ข้อแบบทั่วไป (ค่าเฉพาะอ้าง `{{profile.synthetic_data_rules}}`, `{{profile.real_vs_stub}}`) · Standard Formats: คอลัมน์ test case 3.1, หมวด triage 3.2 (ความหมายทั่วไป ตัดตัวอย่างเฉพาะ mrr ไปไว้ใน profile), โครงตาราง Severity และ Gate (เนื้อหา = `{{profile.severity_table}}`, `{{profile.gate_table}}`, ข้อยกเว้น = `{{profile.gate_waivers}}`) · รหัสในคอลัมน์ test case ใช้ `{{profile.rule_id_format}}` / `{{profile.example_id_format}}`

- [ ] **Step 4: เขียน `## 5. Template T0–T9`** ย้าย T1–T9 โดยแทนค่าเฉพาะ mrr ด้วย `{{profile.*}}` และทุกจุดที่ใช้ไฟล์ plugin ให้เขียนว่า "ถ้า `{{profile.plugin_*}}` ไม่เป็น `none` ให้ใช้ ถ้า `none` ให้ข้ามและบันทึก `[TBD]`" · เขียน **T0** ใหม่ตามสเปกหัวข้อ 5.4: input = เอกสาร requirement จาก `{{profile.requirement_paths}}` · output = ตารางกฎ `รหัส | ข้อความกฎ | อ้างอิงต้นทาง | แท็ก | วิธีออกแบบเทสต์ที่เสนอ` + Open Questions · ต้องมีข้อความบังคับ 3 ข้อ: (ก) กฎที่เอกสารไม่ชัดหรือขัดกันให้ติด `[TBD]` + คำถาม ห้ามตีความเอง (ข) ถ้าพบข้อมูลบุคคลจริงให้หยุดและขอให้ปิดบัง (ค) คนตรวจตารางกฎก่อนส่งต่อ T1 · ข้าม T0 เมื่อ `requirement_source = req-plugin`

- [ ] **Step 5: เขียน `## 6. Healer (T9)` และ `## 7. เริ่มกับโปรเจกต์ใหม่`** Healer: ย้ายวิธีตั้ง/ใช้/ผัง/ตาราง hunk จาก 0.8 โดยใช้ `{{profile.healer_install_path}}` · ขึ้นต้นด้วยประโยค "ถ้า `{{profile.healer}}` = no ให้ข้ามหัวข้อนี้และ T9 โดยออกแบบ ไม่ถือว่าขาดขั้น" · เริ่มกับโปรเจกต์ใหม่: คัดลอก `_profile-template.md` → เติม → วาง Project Instructions → เรียก T0 (plain-doc) หรือ T1 (req-plugin)

- [ ] **Step 6: ตรวจว่า core สะอาด**
  Run: `rg -n -i "mrr|\.aeon|docs/wiki|GD-|CALC-|ประตู|ด่าน" docs/qa/core/qa-playbook-core.md`
  Expected: ไม่พบสักบรรทัด (exit code 1)

- [ ] **Step 7: ตรวจว่าหัวข้อที่ Task 3 ต้องใช้ครบ และ T0–T9 ครบ**
  Run: `rg -c "^## [1-7]\. " docs/qa/core/qa-playbook-core.md` → Expected: `7`
  Run: `for t in T0 T1 T2 T3 T4 T5 T6 T7 T8 T9; do rg -q "^### $t " docs/qa/core/qa-playbook-core.md || echo "MISSING $t"; done` → Expected: ไม่พิมพ์อะไรออกมา

- [ ] **Step 8: ตรวจเลขขั้นตรงกัน** อ่านผัง Mermaid ทั้ง 4 รูปเทียบกับตารางลำดับในหัวข้อ 2 ด้วยตา: ทุกป้าย "ขั้น N" ตรงกับตาราง · ตรวจว่า Mermaid render ได้ด้วย `npx -y @mermaid-js/mermaid-cli -i <ไฟล์ที่แยกผังออกมา>.mmd -o <ชั่วคราว>.svg` ถ้าติดตั้งไม่ได้ให้รายงานตามจริงว่า "ไม่ได้ render" และตรวจไวยากรณ์ด้วยตา

- [ ] **Step 9: Commit (รอคำสั่งเจ้าของงาน)** — `git add docs/qa/core` · message: `docs(qa): add core playbook with T0 and unified step numbering`

---

### Task 3: ลดรูป `qa-playbook.md` เป็นหน้าเข้าของ mrr

**Files:**
- Modify: `docs/qa/qa-playbook.md` (เขียนใหม่ทั้งไฟล์ แต่คงหัวข้อ 0–5)
- Check: `test/CLAUDE.md`, `docs/ops/ops-playbook.md` (อ่านอย่างเดียว)

**Interfaces:**
- Consumes: หัวข้อ `## 1`–`## 7` ของ core (Task 2) และ profile `mrr` (Task 1)
- Produces: หัวข้อที่รายงานเก่า/ops-playbook อ้างถึง: `### 3.2`, `### 3.3`, `### 3.4` และส่วนที่ 3 = Standard Formats

- [ ] **Step 1: เช็กการอ้างอิงจากนอก `docs/qa` ก่อนแก้**
  Run: `rg -n "qa-playbook" test docs/ops docs/wiki .aeon CLAUDE.md --glob "!docs/superpowers/**"`
  Expected: รายการที่อ้าง · จดว่ามีอ้างหัวข้อหรือ anchor ใดบ้าง (อย่างน้อย ops-playbook อ้าง "§3.2") แล้วตรวจว่าหัวข้อเหล่านั้นจะยังอยู่หลังแก้

- [ ] **Step 2: เขียน `qa-playbook.md` ใหม่** คงส่วนหัวและส่วนที่ 0–5: ส่วนที่ 0 = สรุปสั้น + ลิงก์ไป core และ profile mrr + "เริ่มใน 5 ขั้น" ฉบับ mrr (ใช้ค่าจาก profile) · ส่วนที่ 1 = ชี้ core หัวข้อ 2 · ส่วนที่ 2 (Project Instructions) = ข้อความที่วางได้จริงของ mrr ประกอบจาก core + profile `context` (ให้ผู้ใช้วางได้โดยไม่ต้องประกอบเอง) · ส่วนที่ 3 คงหัวข้อ `### 3.1`–`### 3.4`: 3.1 และ 3.2 ชี้ core หัวข้อ 4, **3.3 และ 3.4 คงหัวข้อและข้อความ "PO ยืนยันแล้ว 2026-11-26" + ลิงก์ `po-decision-gate-severity-2026-11-26.md` ไว้ แล้วใส่ลิงก์ตรงไปยังตารางใน `profiles/mrr.md`** · ส่วนที่ 4 = ชี้ core หัวข้อ 5 · ส่วนที่ 5 "สิ่งที่ปรับจาก PDF ต้นฉบับ" คงตารางเดิมครบ

- [ ] **Step 3: ตรวจหัวข้อที่ลิงก์เก่าอ้างยังอยู่**
  Run: `rg -n "^### 3\.[1-4]|^## [0-5]\. " docs/qa/qa-playbook.md`
  Expected: พบ `### 3.1`, `### 3.2`, `### 3.3`, `### 3.4` และ `## 0.` ถึง `## 5.` ครบ

- [ ] **Step 4: ตรวจว่าลิงก์ในไฟล์ใหม่เปิดได้** ทุกลิงก์สัมพัทธ์ที่เพิ่ม (ไป `core/`, `profiles/`, `po-decision-gate-severity-2026-11-26.md`) ต้องชี้ไฟล์ที่มีจริง
  Run: `rg -o "\]\(([^)#]+)" -r '$1' docs/qa/qa-playbook.md | sort -u | while read p; do [ -e "docs/qa/$p" ] || echo "BROKEN $p"; done`
  Expected: ไม่พิมพ์อะไรออกมา (ลิงก์ http ให้ข้ามได้)

- [ ] **Step 5: ตรวจว่าไม่มีรายงานเก่าถูกแตะ**
  Run: `git status --short docs/qa docs/ops`
  Expected: เห็นเฉพาะ `docs/qa/qa-playbook.md` (modified) กับ `docs/qa/core/`, `docs/qa/profiles/` (untracked) · ถ้ามีไฟล์อื่น ให้หยุดและรายงาน

- [ ] **Step 6: Commit (รอคำสั่งเจ้าของงาน)** — `git add docs/qa/qa-playbook.md` · message: `docs(qa): turn qa-playbook into the mrr entry page that points to core and profile`

---

### Task 4: ตรวจรวมและเดินตัวอย่างด้วย profile สมมติ

**Files:**
- Create (ชั่วคราว ลบทิ้งเมื่อจบ): `C:\Users\NOPPAS~1\AppData\Local\Temp\claude\f1c6ebc6f3ed506d\34967728-d386-463f-a703-b8ad653351ec\scratchpad\profile-plain.md`, `...\profile-plugin-none.md`, `...\sample-requirement.md`
- Read-only: ไฟล์จาก Task 1–3

**Interfaces:**
- Consumes: `_profile-template.md` และ T0/T1 ใน core

- [ ] **Step 1: เตรียมเอกสาร requirement ตัวอย่าง** ใน scratchpad 8–10 บรรทัด มีกฎชัด 3 ข้อ, กฎขัดกัน 1 ข้อ และชื่อ-เบอร์โทรสมมติของบุคคล 1 บรรทัด (เพื่อทดสอบ Review Focus ข้อ 2–3)

- [ ] **Step 2: เดินกรณี (ก) `plain-doc`** กรอกสำเนา `_profile-template.md` เป็น `profile-plain.md` (`requirement_source = plain-doc`, `healer = no`) แล้วทำตาม core หัวข้อ 7 → วาง T0 กับเอกสารตัวอย่าง
  Expected: ได้ตารางกฎ 3 ข้อมีเลข `R-001`–`R-003` · กฎขัดกันติด `[TBD]` พร้อมคำถาม · มีการหยุด/ขอให้ปิดบังข้อมูลบุคคล · ไม่มีการเดา · core บอกชัดว่าข้าม T9 และหัวข้อ Healer โดยออกแบบ

- [ ] **Step 3: เดินกรณี (ข) `req-plugin` ที่ช่อง plugin เป็น `none` ทั้งหมด** กรอก `profile-plugin-none.md` แล้วอ่านตาม T1, T2, T7, T8 ใน core
  Expected: ทุก template มีทางไปต่อเมื่อไม่มีไฟล์ plugin (ข้ามพร้อมบันทึก `[TBD]`) ไม่มี template ใดอ้างไฟล์ที่ไม่มี · ตาราง Gate ของโปรเจกต์นี้ไม่มีเงื่อนไข G1(b)

- [ ] **Step 4: ตรวจ Review Focus ข้อ 1 (ช่องว่างใน profile)** ปล่อยช่อง `severity_table` ว่างใน `profile-plain.md` แล้วอ่านตาม T3/T4
  Expected: core บอกให้ติด `[TBD]` และเปิดคำถาม ไม่เดาระดับ Severity

- [ ] **Step 5: ตรวจ Review Focus ข้อ 5 (ลิงก์ในรายงานเก่า)** เปิดตัวอย่าง 3 ไฟล์ที่อ้าง §3.3/§3.4 (`docs/qa/po-decision-gate-severity-2026-11-26.md`, `docs/qa/t5-quality-gate-2026-12-02.md`, `docs/qa/po-decision-severity-def06-def08-2026-11-26.md`) ตามลิงก์ไป `qa-playbook.md`
  Expected: เจอหัวข้อ 3.3 และ 3.4 และกดไปถึงตารางใน `profiles/mrr.md` ได้ในหนึ่งคลิก ตัวเลข Gate และ Severity ตรงกับก่อนย้าย
  ตรวจตัวเลขตรงกันด้วย: `git show HEAD:docs/qa/qa-playbook.md | rg "pass rate ≥ 95%|Critical/High เปิดอยู่ = 0|100%"` เทียบกับ `rg "pass rate ≥ 95%|Critical/High เปิดอยู่ = 0|100%" docs/qa/profiles/mrr.md` · Expected: ข้อความตรงกัน

- [ ] **Step 6: ลบไฟล์ชั่วคราวใน scratchpad และสรุปผล** รายงานผลของแต่ละ Step ตามจริง รวมสิ่งที่ตรวจไม่ได้ (เช่น ไม่ได้ render Mermaid) · ไม่อ้างว่าเสร็จจนกว่าทุก Step ข้างบนมีผลที่ตรงกับ Expected

- [ ] **Step 7: Commit รวม (รอคำสั่งเจ้าของงาน)** — ถ้ายังมีไฟล์ที่ไม่ได้ commit · แนะนำให้ผ่าน `superpowers:verification-before-completion` ก่อนบอกว่าเสร็จ
