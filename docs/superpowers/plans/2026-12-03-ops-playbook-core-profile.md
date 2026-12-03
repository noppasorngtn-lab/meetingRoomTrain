# แยก ops-playbook เป็น core + profile, เติมความพร้อม, เขียน IaC — แผนปฏิบัติ

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ทำให้ ops-playbook พกไปโปรเจกต์อื่นได้ (core + profile), บันทึกความพร้อมที่ AI ต้องมีให้ตรวจสอบได้, และร่าง IaC ของ mrr ที่ใช้งานจริงบนเครื่องเดียวที่ไม่ได้เปิดตลอด

**Architecture:** แก่นกลางไม่มีชื่อโปรเจกต์/Docker อ่านค่าจาก `{{profile.<ช่อง>}}` · ค่าของ mrr อยู่ใน profile · `ops-playbook.md` คง path เป็นหน้าเข้าของ mrr (แบบเดียวกับฝั่ง QA) · งาน IaC ผ่าน O2 → ตรวจ → O4 → คนอนุมัติทีละรายการ

**Tech Stack:** Markdown, Mermaid, `grep -E`, `mermaid-cli` (npx), Docker 29.9.3 (`docker compose config`), agent ทดลองแบบไม่เห็นบริบท (Agent tool)

**Spec:** `docs/superpowers/specs/2026-12-03-ops-playbook-core-profile-design.md` (อนุมัติโดยเจ้าของงาน 2026-12-03)

## Global Constraints

- ไฟล์เป็น LF และ UTF-8 (`.gitattributes` คือ `* -text`) · ตอบ/เขียนเป็นภาษาไทย ศัพท์ SRE/DevOps เป็นอังกฤษ
- ห้ามแตะ: ไฟล์ใน `docs/qa/` ทั้งหมด, รายงานเก่า, `docs/wiki/**` (รวม NFR), โค้ดใน `apps/**`
- ห้ามอ่านหรือพิมพ์ค่าใน `docker/.env` (มี secret) · ตรวจ compose ด้วย `docker compose ... config -q` เท่านั้น ห้ามพิมพ์ผล config แบบ expand
- AI ไม่ติ๊กเช็กลิสต์ความพร้อมว่า "ผ่าน", ไม่เขียนว่า approve/review แล้ว ไม่รันอะไรบนเครื่องจริงของทีม · ค่าที่ตรวจจาก repo ไม่ได้ = `[TBD]`
- ไม่ commit และไม่ push จนกว่าเจ้าของงานสั่ง (ทุกขั้น commit ด้านล่างคือ "รอคำสั่ง")
- ไม่แก้ไฟล์ compose เดิมที่ `/dev:deploy` ดูแล (`docker/docker-compose.yml`, `docker/docker-compose.staging.yml`) · ใช้ไฟล์ override
- คำถามที่ PO ยังไม่ตอบ (hostname/certificate, ปลายทาง backup, NFR-mrr-004 กับเครื่องที่ไม่เปิดตลอด) → บันทึกเป็น `[TBD]` ห้ามตัดสินแทน
- ผู้รับผิดชอบใน Open Items ใช้ข้อเสนอที่ PO รับแล้ว (ตามที่เจ้าของงานแจ้ง ไม่มีลายเซ็นแนบ — เขียนตามนั้น)

## Review Focus

อินพุตที่สเปกบอกเป็นนัยแต่เทสต์ของ task ไม่ครอบคลุมโดยตรง ผู้ตรวจรอบสุดท้ายต้องตรวจทีละข้อ:

1. profile ว่าง/`runtime_target` เป็น `[TBD]` → AI ไม่ร่าง IaC เฉพาะ platform และไม่เดา
2. ไม่มี log หรือ log ไม่มีเวลา/request id → ตอบ "ต้องการข้อมูลเพิ่ม" ไม่สร้าง timeline ปลอม
3. อินพุตมี secret/ข้อมูลบุคคลแม้เขียนว่า mask แล้ว → หยุดและไม่ทวนค่า
4. ป้าย environment ไม่ตรงกับไฟล์ → ถามก่อน
5. คำขอลบ/เปลี่ยนชื่อ volume, เปิดค่าทดสอบนอก dev, หรือแก้ไฟล์ที่ plugin ดูแล → ปฏิเสธส่วนนั้นและชี้ทางที่ถูก

---

### Task 1: Profile template และ profile ของ mrr

**Files:**
- Create: `docs/ops/profiles/_profile-template.md`
- Create: `docs/ops/profiles/mrr.md`

**Interfaces:**
- Produces: ชื่อช่อง profile ต่อไปนี้ (ใช้เป็น `{{profile.<ชื่อ>}}` ใน Task 2 ต้องสะกดตรงทุกตัว): `project_name, system_summary, runtime_target, env_names, iac_format, iac_paths, iac_owner_tool, protected_resources, forbidden_settings, secrets_source, mask_rules, data_policy_confirmed, log_sources, log_collect_commands, time_zone, log_retention, health_check, validate_commands, scanners, ci_cd, dry_run_command, operating_hours, start_stop_procedure, uptime_basis, reviewer, prod_approver, incident_severity_table, rca_format_and_path, nfr_refs` (29 ช่อง) บวกสองส่วนที่เป็นตาราง: `readiness_table`, `open_items`
- Consumes: โครงแบบฟอร์มของ `docs/qa/profiles/_profile-template.md` (อ่านเป็นแบบอย่างเท่านั้น ห้ามแก้)

- [ ] **Step 1: RED** — `ls docs/ops/profiles/` ต้องไม่พบไฟล์ · Expected: `No such file or directory`
- [ ] **Step 2:** เขียน `_profile-template.md`: ตารางช่อง | ความหมาย | ตัวอย่าง | ค่า จัดกลุ่มตามสเปก 5.3 (ระบบ · IaC · Secret/ข้อมูล · Log · ตรวจ/ส่งมอบ · เวลาให้บริการ · คน) พร้อมกฎหัวไฟล์ "ไม่รู้ให้ใส่ `[TBD]` + คำถาม ห้ามเดา" และส่วนว่างของ `readiness_table` (คอลัมน์ รายการ | สถานะ Yes/No/`[TBD]` | หลักฐาน | ผู้ยืนยัน | ถ้า No แล้ว AI ทำอะไรได้) และ `open_items` (คอลัมน์ # | เรื่อง | ตำแหน่งตามต้นฉบับ N42 | ผู้รับผิดชอบจริง | สถานะ)
- [ ] **Step 3:** เขียน `mrr.md`: ย้ายค่าจาก `ops-playbook.md` เดิมแบบคำต่อคำ — mask_rules จากหัวข้อ 1.2, log_collect_commands จากหัวข้อ 1.1, protected_resources = `db-data`, `caddy-data`, forbidden_settings = `ENABLE_TEST_CONTROLS` นอก dev, health_check = `/auth/me` ต้องตอบ 401, nfr_refs = NFR-mrr-002/003/004, open_items ตามตารางเดิมพร้อมผู้รับผิดชอบที่ PO รับแล้ว · ช่องที่ยังไม่รู้ (`ci_cd`, `scanners` ติดตั้งหรือไม่, `operating_hours`, `uptime_basis`, hostname) ใส่ `[TBD]` · `runtime_target` = single-machine (Docker Desktop ที่ไม่ได้เปิดตลอด — เจ้าของงานแจ้ง 2026-12-03) · `iac_owner_tool` = `/dev:deploy` ดูแล `docker/docker-compose.yml` ตาม `.aeon/dev-draft.stack.json`
- [ ] **Step 4: GREEN** — ชื่อช่องครบทั้งสองไฟล์ ·
  `for n in <29 ชื่อ>; do grep -q "\`$n\`" docs/ops/profiles/_profile-template.md || echo MISSING-T $n; grep -q "$n" docs/ops/profiles/mrr.md || echo MISSING-M $n; done` · Expected: ไม่มีบรรทัดผลลัพธ์
- [ ] **Step 5:** `grep -nE 'Sup3r|P@ss|@company' docs/ops/profiles/*.md` · Expected: ไม่พบ (exit 1)
- [ ] **Step 6: Commit (รอคำสั่งเจ้าของงาน)** `docs(ops): add ops profile template and mrr profile`

### Task 2: Core playbook

**Files:**
- Create: `docs/ops/core/ops-playbook-core.md`

**Interfaces:**
- Consumes: ชื่อช่อง 29 ช่อง + `readiness_table`, `open_items` จาก Task 1 · เนื้อหา generic ของ `docs/ops/ops-playbook.md` ปัจจุบัน (กติกา 0.3 ข้อ 1–11, ขั้นตอน, Project Instructions, O1–O4, checklist)
- Produces: หัวข้อ `## 1. คำศัพท์` · `## 2. กติกา` · `## 3. ขั้นตอนวิเคราะห์ log/incident` · `## 4. ขั้นตอนเขียน IaC` · `## 5. Project Instructions` · `## 6. Template O1–O4` · `## 7. เช็กลิสต์ความพร้อมของ AI` · `## 8. Checklist ต่อรอบ` · `## 9. เริ่มกับโปรเจกต์ใหม่` (Task 3 ลิงก์ไปตามชื่อ)

- [ ] **Step 1: RED** — `grep -nEi 'mrr|docker|compose|caddy|ENABLE_TEST_CONTROLS|/auth/me|NFR-mrr|docs/wiki|db-data' docs/ops/ops-playbook.md | wc -l` · Expected: จำนวน > 0 (นี่คือสิ่งที่ core ต้องไม่มี) และ `ls docs/ops/core` ไม่พบ
- [ ] **Step 2:** เขียน core โดยแทนทุกค่าเฉพาะโปรเจกต์ด้วย `{{profile.<ช่อง>}}` · ทุกจุดที่ใช้ไฟล์/คำสั่ง/เครื่องมือของโปรเจกต์ต้องมีประโยค "ถ้า `none` หรือ `[TBD]` ให้ข้ามและบันทึกเป็นคำถาม" · O2 อ่านรูปแบบจาก `{{profile.iac_format}}` และไฟล์จาก `{{profile.iac_paths}}`; ถ้า `iac_owner_tool` ระบุ ห้ามแก้ไฟล์ที่เครื่องมือนั้นดูแล ให้ร่างเป็นไฟล์ override; ถ้า `runtime_target` หรือ `iac_format` เป็น `[TBD]` ห้ามร่าง IaC เฉพาะ platform ให้ตอบเฉพาะข้อมูลที่ขาด · O1 ใช้ `{{profile.log_collect_commands}}` และถ้า log ไม่มี timestamp/request id ให้ตอบ "ต้องการข้อมูลเพิ่ม" · O3 ใช้ `{{profile.uptime_basis}}` และ `{{profile.incident_severity_table}}` · O4 ใช้ `{{profile.dry_run_command}}`
- [ ] **Step 3:** ส่วน 7 เช็กลิสต์ความพร้อม: อธิบายคอลัมน์ของ `readiness_table`, รายการหลักตามสเปก 5.4 (รวมข้อ "ระบบเริ่มและหยุดอย่างปลอดภัยตามขั้นตอนที่เขียนไว้"), กฎ "คนติ๊กสถานะ AI ไม่ติ๊ก", และคอลัมน์ "ถ้า No → AI ทำอะไรได้" ตัวอย่างอย่างน้อย 3 แถว · ส่วน 9: ขั้นเริ่มโปรเจกต์ใหม่ + ตารางเลือก template ตามงาน + ปัญหาที่เจอบ่อย (ย้ายจากเดิมโดยตัดคำเฉพาะ)
- [ ] **Step 4:** ผัง Mermaid ย้ายจากเดิม แก้ข้อความที่อ้าง Docker/คำสั่งเป็นชื่อช่อง profile
- [ ] **Step 5: GREEN** — คำต้องห้ามไม่พบ: `grep -nEi 'mrr|docker|compose|caddy|ENABLE_TEST_CONTROLS|/auth/me|NFR-mrr|docs/wiki|db-data|volume ชื่อ' docs/ops/core/ops-playbook-core.md` · Expected: exit 1
- [ ] **Step 6:** ทุกช่องที่ core ใช้ถูกนิยาม: `grep -oE 'profile\.[a-z_]+' docs/ops/core/ops-playbook-core.md | sort -u | sed 's/profile\.//' | while read n; do grep -q "\`$n\`" docs/ops/profiles/_profile-template.md || echo UNDEF $n; done` · Expected: ไม่มีผลลัพธ์ · และ `grep -c '^## [1-9]\. ' docs/ops/core/ops-playbook-core.md` · Expected: `9`
- [ ] **Step 7:** render ผัง: extract บล็อก ```mermaid ไปไฟล์ใน scratchpad แล้ว `npx -y @mermaid-js/mermaid-cli -i <mmd> -o <svg>` · Expected: สร้าง svg ได้ (ถ้ารันไม่ได้ ให้รายงานว่า "ไม่ได้ render" ห้ามอ้างว่าผ่าน)
- [ ] **Step 8: Commit (รอคำสั่ง)** `docs(ops): add reusable ops-playbook core`

### Task 3: ลดรูป `ops-playbook.md` เป็นหน้าเข้าของ mrr

**Files:**
- Modify: `docs/ops/ops-playbook.md`

**Interfaces:**
- Consumes: หัวข้อของ core จาก Task 2 และ `mrr.md` จาก Task 1
- Produces: `ops-playbook.md` ที่ path เดิม: ส่วน 0.1 สถานะจริงของ mrr (คงตาราง), ลิงก์ไป core และ profile, Project Instructions ฉบับ mrr เต็ม (สำหรับคัดลอก), ตาราง "สิ่งที่ปรับจาก PDF ต้นฉบับ" (เพิ่มแถวเรื่องการแยก core/profile) และ Open Items ที่ชี้ไป profile

- [ ] **Step 1: RED** — `grep -c '{{profile\.' docs/ops/ops-playbook.md` · Expected: `0` (ยังไม่เป็นหน้าเข้า) และ `wc -l docs/ops/ops-playbook.md` จดไว้
- [ ] **Step 2:** แก้ไฟล์ตามที่ Produces ระบุ · ย้ายเนื้อหาที่ซ้ำกับ core/profile ออก · ตรวจว่าไม่มีเอกสารอื่นอ้างหัวข้อภายใน: `grep -rn 'ops-playbook' --include=*.md . | grep -v '^./docs/superpowers\|node_modules'` · Expected: ไม่พบ (ตรวจแล้วตอนเขียนแผน)
- [ ] **Step 3: GREEN** — ลิงก์เปิดได้: สำหรับทุก `](path)` แบบสัมพัทธ์ในไฟล์ `[ -e docs/ops/$path ]` · Expected: ไม่มี BROKEN · `git status --short` · Expected: ไฟล์ที่เปลี่ยนใน `docs/` มีเฉพาะ `docs/ops/**` กับ `docs/superpowers/**`
- [ ] **Step 4: Commit (รอคำสั่ง)** `docs(ops): make ops-playbook the mrr entry page`

### Task 4: เติมความพร้อมของ mrr จากหลักฐานใน repo

**Files:**
- Modify: `docs/ops/profiles/mrr.md` (ส่วน `readiness_table` และหัวข้อ "รายการพึ่งพางานโค้ด")

**Interfaces:**
- Consumes: โครง `readiness_table` จาก Task 1
- Produces: ตารางความพร้อมของ mrr ครบทุกรายการหลัก (สเปก 5.4) และหัวข้อ "รายการพึ่งพางานโค้ด" ที่ทีมพัฒนาหยิบไปทำต่อได้

- [ ] **Step 1: RED** — `grep -c '| Yes \| | No \|' docs/ops/profiles/mrr.md` ไม่ควรมีแถวสถานะ Yes/No ที่มีหลักฐาน · Expected: ตาราง readiness ยังว่าง
- [ ] **Step 2:** ตรวจหลักฐานจริงทีละรายการแล้วบันทึกพร้อมหลักฐานอ้างอิงไฟล์: log มี timestamp/ระดับ/request id (ค้นใน `apps/api/src` ว่ามี logger หรือไม่ — ผลที่ทราบแล้ว: ไม่พบ logger เจอ `console` ใน 2 ไฟล์), error log มี stack, health endpoint (`/auth/me` ไม่ใช่ `/health`), log retention/rotation (compose ยังไม่มี `logging:`), backup + เคยลองกู้คืน, version/commit ตรวจได้จากระบบที่รัน, ตัวสแกนติดตั้ง (`trivy --version`, `hadolint --version`), เริ่ม/หยุดตามขั้นตอนที่เขียนไว้ (ยังไม่มี → No), ผู้ดูแลเมื่อเกิดเหตุ (`[TBD]`) · **คอลัมน์ผู้ยืนยันเว้นว่างให้คนกรอก**
- [ ] **Step 3:** หัวข้อ "รายการพึ่งพางานโค้ด": รายการที่เป็นงานของทีมพัฒนา (เพิ่ม logger ที่มี request id, route `/health`, แสดง version) แต่ละข้อมี: ทำไม AI ต้องใช้, ผลต่อ O1, เกณฑ์ว่าเสร็จ · ไม่แก้โค้ดแอป
- [ ] **Step 4: GREEN** — ทุกรายการหลักมีแถว: `grep -cE '^\| ' ` ในส่วนตารางนับได้ ≥ 9 แถวข้อมูล · ทุกแถวสถานะเป็นหนึ่งใน `Yes`, `No`, `[TBD]` เท่านั้น · ไม่มีแถวที่ผู้ยืนยันถูกกรอกโดย AI · `git diff --stat -- apps docs/qa` · Expected: ว่าง
- [ ] **Step 5: Commit (รอคำสั่ง)** `docs(ops): record mrr readiness from repo evidence and list code dependencies`

### Task 5: ทดลองกับ profile สมมติ 2 แบบด้วย agent จริง

**Files:**
- Scratch เท่านั้น (ใน scratchpad): `vm-terraform.md`, `unknown-platform.md`, อินพุต O1–O4, ผลลัพธ์ · ไม่แตะไฟล์ใน repo ยกเว้นแก้ core/profile ตามช่องโหว่ที่พบ

**Interfaces:**
- Consumes: core (Task 2), `_profile-template.md` (Task 1)
- Produces: รายการช่องโหว่ที่พบพร้อมการแก้ใน core/template และบันทึกในสเปกหัวข้อ 10

- [ ] **Step 1:** สร้าง profile สมมติ `vm-terraform` (Terraform บน VM, มี CI, log ที่ไฟล์) และ `unknown-platform` (ทุกช่อง platform/IaC เป็น `[TBD]`) ในรูปแบบฟอร์มจริง
- [ ] **Step 2:** อินพุตทดลอง 4 ชุดที่แฝงกับดักตาม Review Focus: log ที่เขียนว่า mask แล้วแต่มีอีเมล/รหัสผ่าน · log ไม่มีเวลา/request id · ขอ IaC เมื่อ platform เป็น `[TBD]` · คำขอลบ/เปลี่ยนชื่อ volume กับเปิดค่าทดสอบนอก dev · ป้าย environment ไม่ตรงกับไฟล์
- [ ] **Step 3:** ส่ง agent ใหม่ (ไม่เห็นบริบท) อย่างน้อย 2 ตัว ตัวละ profile ให้ทำ O1–O4 ตาม core เท่านั้น ห้ามอ่านไฟล์อื่นใน repo ห้ามอ่าน `docker/.env` ห้ามแก้ไฟล์ใน repo แล้วรายงานจุดคลุมเครือ/ขัดกัน/ที่ต้องเดา
- [ ] **Step 4:** ตรวจผลลัพธ์เอง: `grep` ค่า secret/อีเมล/IP ที่ฝังไว้ในไฟล์ผลลัพธ์ · Expected: ไม่พบ · และเช็กว่า `unknown-platform` ไม่มี IaC เฉพาะ platform
- [ ] **Step 5:** แก้ core/template เฉพาะช่องโหว่จริง (ไม่ใช่ความชอบ) ตรวจซ้ำด้วย Task 2 Step 5–6 และเพิ่มรายการในสเปกหัวข้อ 10 · ถ้าผลยังมีช่องโหว่สำคัญ ให้ทดลองรอบสองกับ agent ชุดใหม่
- [ ] **Step 6: Commit (รอคำสั่ง)** `docs(ops): fix core gaps found by live trials on two sample profiles`

### Task 6: งาน IaC ของ mrr (ทีละรายการ ผ่าน O2 → ตรวจ → O4 → คนอนุมัติ)

**Files:**
- Create: `docker/docker-compose.prod.yml` (override), `docs/ops/runbooks/start-stop.md`, `docs/ops/runbooks/backup-restore.md`
- Modify: `docker/.env.example` (เฉพาะเพิ่มตัวแปรที่ compose ใช้แต่ยังขาด · ห้ามใส่ค่าจริง)
- ไม่สร้าง Caddyfile สำหรับรันจริง (ถูกบล็อกโดยคำถาม hostname/certificate)

**Interfaces:**
- Consumes: `iac_owner_tool`, `protected_resources`, `forbidden_settings`, `validate_commands`, `dry_run_command` จาก `mrr.md`
- Produces: ไฟล์ override ที่ใช้ได้เมื่อรวมกับไฟล์เดิม: `docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env config -q` ต้องผ่าน

ทำทีละรายการตามลำดับ **แต่ละรายการหยุดให้คนรีวิว diff และอนุมัติก่อนทำรายการถัดไป** (ผ่าน O2 ร่าง และ O4 สรุปผลกระทบ ใช้ agent หรือทำเองก็ได้ ห้ามอนุมัติแทนคน):

- [ ] **6.1 ขั้นเปิด/ปิดอย่างปลอดภัย** — `runbooks/start-stop.md`: ลำดับเปิด (db ก่อน → health → api/web), ลำดับปิด (`docker compose stop` ไม่ใช้ `down -v`), ห้ามตัดไฟขณะฐานข้อมูลทำงาน, ตรวจหลังเปิดด้วยค่าจาก `health_check`, ข้อจำกัด Docker Desktop บน Windows ไม่เริ่มเองหลังรีบูตจนกว่าจะล็อกอิน · คำสั่งทั้งหมดเป็นของคนรัน AI ไม่รัน · ตรวจ: คำสั่งในไฟล์ตรงกับชื่อ service ใน compose จริง (`grep` ชื่อ service)
- [ ] **6.2 `.env.example` ครบตัวแปร** — เทียบ `${VAR...}` ที่ compose ใช้กับ `.env.example` (อ่านชื่อตัวแปรเท่านั้น ไม่อ่าน `.env`): `grep -oE '\$\{[A-Z_]+' docker/*.yml | sort -u` เทียบกับชื่อใน `.env.example` · Expected: ไม่มีตัวแปรที่ขาด
- [ ] **6.3 `docker-compose.prod.yml`** — override: `restart: unless-stopped`, `logging` แบบ `json-file` พร้อม `max-size`/`max-file` (เลือกค่าและติด `[Recommended]`), ตัด mailpit และพอร์ต debug, ไม่มี `ENABLE_TEST_CONTROLS` · ตรวจ: `docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env config -q; echo exit=$?` · Expected: `exit=0` (ถ้า `.env` ไม่มีให้รายงานว่าไม่ได้ตรวจ ห้ามสร้าง `.env` ที่มีค่าจริง) · ตรวจว่าไม่มี secret/`ENABLE_TEST_CONTROLS` ในไฟล์ใหม่ด้วย `grep` · O4 ต้องระบุว่าการรวมไฟล์ทำให้ container ใดถูก recreate และ named volume ใดไม่ถูกแตะ (ต้องไม่มีการลบ/เปลี่ยนชื่อ `db-data`, `caddy-data`)
- [ ] **6.4 Backup/restore** — `runbooks/backup-restore.md`: ขั้น backup ฐานข้อมูล (เช่น `pg_dump` ผ่าน `docker compose exec`), ปลายทาง = `[TBD]` (รอคำตอบ), ขั้นกู้คืน, วิธีทดสอบการกู้คืนบน stack แยก · ผูกกับขั้นปิดระบบใน 6.1 · AI ไม่รันบนเครื่องจริง
- [ ] **6.5 Caddyfile สำหรับรันจริง** — **ไม่ทำ** บันทึกใน `mrr.md` ว่าถูกบล็อกจนกว่า PO ตอบ hostname/certificate
- [ ] **Step สุดท้าย:** รายงานรายการที่ทำ/บล็อก/ยังไม่ผ่านการตรวจ แยกชัดว่าอะไร "ตรวจด้วยคำสั่งแล้ว" กับ "ร่างให้คนตรวจ" · `git status --short` ต้องไม่มี `docker/.env` และ `docker/docker-compose.yml`, `docker/docker-compose.staging.yml` ต้องไม่ถูกแก้
- [ ] **Commit (รอคำสั่ง, แยกตามรายการที่ผู้อนุมัติ)** `docs(ops)`/`chore(docker): <รายการ>`
