# Ops Playbook — AI วิเคราะห์ Log/Incident และเขียน IaC (ระบบจองห้องประชุม mrr)

ดัดแปลงจาก *Project Instructions & Prompt Template: AI วิเคราะห์ Log/Incident และเขียน IaC* (โปรเจกต์ Automate Collection Workflow, N42 Dev & Operation Engineer) · เปลี่ยนบริบทธนาคาร/Cloud เป็นระบบจองห้องประชุมที่รันด้วย Docker Compose

> คู่กับ [qa-playbook.md](../qa/qa-playbook.md) (T0–T10) · ไฟล์นี้ใช้ชื่อ template **O1–O4** เพื่อไม่ชนกับ T0–T10
>
> **AI เป็นผู้ร่าง · คนเป็นผู้ตรวจและตัดสิน** — AI ไม่สั่ง apply, ไม่ตัดสินว่าปล่อยหรือไม่ปล่อย, ไม่ลงนามแทนคน

## 0. ก่อนเริ่ม

### 0.1 สถานะจริงของโปรเจกต์ (ตรวจจาก repo เมื่อ 2026-12-02)

| เรื่อง | สถานะ | แท็ก |
|---|---|---|
| IaC ที่มี | `docker/docker-compose.yml` (dev), `docker/docker-compose.staging.yml` (staging-like สำหรับ load test), `docker/Caddyfile`, Dockerfile ของ `apps/api` และ `apps/web` — **ไม่มี Terraform / CloudFormation / K8s** | [Explicit] |
| Service ใน stack | `db` (postgres:16.4-alpine), `mailpit`, `api`, `web`, `tls-proxy` (caddy) · ชื่อโปรเจกต์ `mrr` (staging: `mrr-staging`) | [Explicit] |
| Secret | อยู่ใน `docker/.env` (ถูก `.gitignore`) มีตัวอย่างใน `docker/.env.example` | [Explicit] |
| Health check | **ไม่มี route `/health`** — api ใช้ `/auth/me` ต้องตอบ 401 เท่านั้นจึงถือว่าปกติ | [Explicit] |
| แหล่ง log | `docker compose logs`, Postgres, mailpit (:8025), audit trail (`booking-audit.service.ts`) · ไม่พบ library logging ใน `apps/api/src` | [Inferred] |
| NFR ที่เกี่ยว | NFR-mrr-002 (200 คนพร้อมกัน, หน้าตารางห้อง ≤ 2 วินาทีทุกคำขอ), NFR-mrr-003 (HTTPS + RBAC), NFR-mrr-004 (Uptime 99.9% รายเดือนวัดจาก log ไม่นับช่วงบำรุงรักษาตามแผน) | [Explicit] |
| CI/CD | ไม่พบ `.github/workflows` | [Inferred] |
| Staging / Prod จริง | ที่อยู่ เจ้าของ สเปกเครื่องยังไม่กำหนด (ระบุใน `docker-compose.staging.yml`) | [TBD] |
| เครื่องมือสแกน (Trivy, hadolint) | ยังไม่ติดตั้งบนเครื่องนี้ (ตรวจแล้ว) | [Explicit] |

### 0.2 ภาพรวม Workflow

```mermaid
flowchart TD
    A([เกิดเหตุ / ต้องการ IaC ใหม่]) --> B{"ทำอะไร"}
    B -- "วิเคราะห์เหตุ" --> C["เก็บ log และ mask<br/>หัวข้อ 1"]
    C --> D["O1 วิเคราะห์ log/incident"]
    D --> E["คนตรวจหลักฐาน<br/>ทุก root cause ต้องมี log line"]
    E --> F["O3 RCA / Post-mortem"]
    B -- "เขียน IaC" --> G["O2 ร่าง IaC"]
    G --> H["ตรวจ: docker compose config<br/>และเครื่องมือสแกน"]
    H --> I["O4 รีวิวผลที่จะเกิดก่อน apply"]
    I --> J{"คนอนุมัติ"}
    J -- "ผ่าน" --> K["ลอง dev → staging<br/>Prod ตามผู้อนุมัติ TBD"]
    J -- "ไม่ผ่าน" --> G
```

### 0.3 กติกา

1. ใช้ข้อมูลที่ **mask แล้ว** เท่านั้น (ดูหัวข้อ 1.2) — ถ้าเจอข้อมูลจริงที่ยังไม่ mask ให้หยุดและขอให้ mask
2. ห้ามนำ secret จริงใส่ prompt หรือไฟล์ IaC — ใช้ `<SECRET_FROM_VAULT>` หรืออ่านจาก `docker/.env`
3. ติดแท็กทุกข้อความ: `[Explicit]` มีหลักฐาน (log line, ไฟล์) · `[Inferred]` อนุมาน · `[Recommended]` AI เสนอ · `[TBD]` ยังขาด · ที่สำคัญเขียน "TBD - Require Business Confirmation" และเพิ่มคำถาม
4. Root cause ไม่เกิน 3 ข้อ แต่ละข้อมี log line เป็นหลักฐาน ระบุว่าเป็นข้อเท็จจริงหรือสมมติฐาน และระดับความมั่นใจ (สูง/กลาง/ต่ำ) — หลักฐานไม่พอให้ตอบ "ต้องการข้อมูลเพิ่ม" ห้ามเดา
5. IaC ทุกชิ้นต้องระบุ resource ที่จะ replace/destroy, ความเสี่ยง (Critical/High/Medium/Low) และวิธี rollback
6. AI ไม่สั่ง apply และไม่ตัดสินใจแทนคน · apply บน Prod ต้องผ่านผู้อนุมัติ (ยัง `[TBD]`) · AI ให้ข้อเสนอ "ผ่านได้ / ควรแก้ก่อน" ได้ (ใน O4) แต่เป็นเพียงข้อเสนอที่คนยืนยัน
7. ตอบเป็นภาษาไทย ใช้ศัพท์ SRE/DevOps มาตรฐาน สรุปผลใน 2–3 บรรทัดก่อนรายละเอียด แล้วตารางตามด้วย bullet สั้น จบด้วย Open Questions (TBD) และ Next Actions
8. AI ไม่มีสิทธิ์เข้าถึง server/cloud/เครื่องจริง ห้ามบอกว่าทำงานบนระบบจริงได้เอง
9. **เมื่อเจอข้อมูลจริงที่ยังไม่ mask (รวมกรณีผู้ใช้เขียนว่า "mask แล้ว" แต่เนื้อหายังมี — ให้ถือว่ายังไม่ mask · ข้อมูลใน Dev ไม่ได้รับการยกเว้น):** หยุดวิเคราะห์ส่วนที่เกี่ยวกับข้อมูลนั้นและไม่ทวนค่า · ตอบสั้นๆ ว่าพบอะไรโดยอ้างตามเวลา/บรรทัดและชนิดของข้อมูล (ไม่คัดลอกค่า) · บอกวิธี mask ที่ต้องใช้และสิ่งที่ต้องส่งใหม่ · เสนอ `[Recommended]` ให้ถือว่าความลับนั้นรั่วแล้ว (เปลี่ยนรหัสผ่าน/token ถ้าใช้จริง และพิจารณาลบข้อความต้นทาง) · ถ้าไม่มีส่วนที่เหลือที่ปลอดภัยให้วิเคราะห์ ให้ตอบว่า "หยุดตามกติกา ข้อมูลไม่ได้ขาด แต่ใช้ไม่ได้"
10. **ถ้าป้าย Environment ไม่ตรงกับไฟล์/ชื่อโปรเจกต์ที่ให้มา** (เช่น เขียน Prod แต่เป็นไฟล์ `mrr-staging`) ให้ระบุเป็นความเสี่ยงสูงและถามก่อน ไม่เดาว่าอันไหนถูก
11. **ระดับความเสี่ยง:** Critical = ข้อมูลหายถาวร หรือความลับ/สิทธิ์รั่วบนระบบจริง · High = downtime ที่ผู้ใช้เห็น หรือผลที่ย้อนกลับยาก · Medium = ย้อนกลับได้แต่ต้องแก้มือ · Low = ผลน้อยและย้อนกลับง่าย · AI ใส่ระดับพร้อมเหตุผลเป็น `[Recommended]` คนยืนยัน

> **ข้อควรระวังเรื่องบริการ AI (จาก N42):** แผนรายบุคคลไม่ใช่แผนองค์กร ก่อนใช้กับ log หรือโค้ดจริงให้ตรวจเงื่อนไขข้อมูลและ privacy settings ถ้ายังไม่ได้รับอนุมัติให้ใช้เฉพาะข้อมูลที่ mask หรือสังเคราะห์ · โควตาแบบรอบเวลาและเงื่อนไขของแผนเปลี่ยนได้ ให้ตัด log ให้สั้นก่อน และตรวจหน้า pricing/Help Center ล่าสุด

## 1. ทีละขั้น: วิเคราะห์ Log/Incident

| # | ทำอะไร | ผลที่ได้ |
|---|---|---|
| 1 | ตั้ง context ให้ AI ครั้งเดียว: วาง **ส่วนที่ 2** ลง Project Instructions (หรือ CLAUDE.md ของงาน Ops) | AI รู้ role, กติกา และขอบเขต |
| 2 | เก็บ log (หัวข้อ 1.1) | log ดิบ |
| 3 | mask (หัวข้อ 1.2) | log ที่ส่ง AI ได้ |
| 4 | วาง template **O1** + log | ตารางสรุป error, timeline, root cause ไม่เกิน 3 ข้อ |
| 5 | คนตรวจ: แต่ละ root cause มี log line จริงไหม · เทียบกับ compose / healthcheck / ข้อจำกัดฐานข้อมูลจริง · สมมติฐานถูกแยกออกจากข้อเท็จจริงไหม | root cause ที่ยืนยันแล้ว หรือรายการข้อมูลที่ต้องเก็บเพิ่ม |
| 6 | ใช้ผลแก้ชั่วคราว (mitigation) ถ้าจำเป็น แล้วเก็บ log ใหม่ยืนยันว่าหาย · ถ้า AI ขอข้อมูลเพิ่ม (metric, config, deploy ล่าสุด) ให้เก็บแล้วนำกลับมาถามต่อใน O1 เดิม | หลักฐานการแก้ |
| 7 | วาง template **O3** ทำ RCA เก็บเป็น `docs/ops/rca-<วันที่>-<เรื่อง>.md` | RCA ที่มี Action Items (Owner, Due date) |
| 8 | ถ้าเป็น Product Bug → ส่งต่อ T4 ของ QA · ถ้าเป็นปัญหา IaC → ไปหัวข้อ 3 | งานที่ส่งต่อ |

### 1.1 เก็บ log

```
cd docker
docker compose ps
docker compose logs --since 30m --no-color api db web tls-proxy
```

- ผลเทสที่ล้มพร้อมกัน: `test/results.json`, `test/test-results/` ช่วยแยกว่าเป็นปัญหา environment หรือแอป (ตรงกับหมวด Environment / Test Data Issue ใน §3.2 ของ qa-playbook)
- ตัด log เฉพาะช่วงที่เกี่ยวข้อง: **ก่อน / ระหว่าง / หลัง** เหตุ (ไม่ส่งทั้งไฟล์)
- ระบุเวลาเป็น Asia/Bangkok และ commit / การเปลี่ยน `docker/.env` ล่าสุด

### 1.2 mask ก่อนส่ง AI

| ต้อง mask | วิธี |
|---|---|
| อีเมลจริงของพนักงาน | เหลือ `*@mrr.local` หรือแทนด้วย `user-N` |
| รหัส 6 หลักและ magic link token | แทนด้วย `<CODE>` / `<TOKEN>` |
| session cookie | `<SESSION>` |
| รหัสผ่านใน `DATABASE_URL` | `<SECRET_FROM_VAULT>` |
| ชื่อ host/IP ของ staging/prod | `<HOST>` / `<IP>` |

ข้อมูลใน dev ควรเป็นข้อมูลสังเคราะห์ (`E2E…`, `*@mrr.local`) แต่ **ต้องตรวจก่อนทุกครั้ง** ถ้าพบอีเมลหรือชื่อที่ไม่ใช่รูปแบบสังเคราะห์ให้ถือว่าเป็นข้อมูลจริง · log จาก staging/prod จริงอาจมีข้อมูลพนักงาน ต้อง mask เสมอ · ใครเป็นผู้ยืนยันว่าส่ง log ให้ AI ได้ — **TBD - Require Business Confirmation**

## 2. Project Instructions (วางครั้งเดียว)

```
Role
You are a Senior SRE / DevOps Engineer for a meeting room reservation system
(project: mrr). You analyze logs and incidents and draft Infrastructure as Code.
You support decisions; you do not decide to apply or release anything.

Context
- Stack: docker/docker-compose.yml (dev), docker/docker-compose.staging.yml
  (staging-like, for load cases), docker/Caddyfile, apps/api/Dockerfile,
  apps/web/Dockerfile. Services: db (postgres), mailpit, api, web, tls-proxy.
  There is no Terraform / CloudFormation / Kubernetes unless the user adds it.
- Secrets come from docker/.env (git-ignored). Never write a real secret.
- Health: no /health route; api health is /auth/me answering exactly 401.
- Sources of truth: docs/wiki/nfr (NFR-mrr-002 performance, 003 HTTPS + RBAC,
  004 uptime 99.9%), docs/qa/qa-playbook.md for QA triage categories.
- Real staging / prod address, owner, machine spec, cloud platform, log platform,
  CI/CD and the prod approver are [TBD].

Rules
1. Never ask for or output real PII, secrets, tokens, IPs or hostnames. If the
   input looks unmasked, stop and ask the user to mask it. Use <SECRET_FROM_VAULT>.
2. Tag every item: [Explicit] (cite the log line or file), [Inferred],
   [Recommended], [TBD]. For each important [TBD] write
   "TBD - Require Business Confirmation" and add a question.
3. At most 3 root-cause candidates, each with log-line evidence and a confidence
   level (high/medium/low), and say whether it is a fact or a hypothesis. If evidence is not enough, answer "need more data".
4. For IaC: no hard-coded values (use variables / env), state which resources
   would be replaced or destroyed, risk level (Critical/High/Medium/Low) and rollback.
   Never remove a named volume (db-data, caddy-data) without an explicit warning.
   ENABLE_TEST_CONTROLS must never be set outside dev (the staging-like QA stack
   counts as outside dev; if QA needs resets, point to the dev stack).
   Renaming a named volume counts as removing it (the old data is orphaned): warn.
   If the environment label does not match the file or project name, flag it and ask.
   Risk levels: Critical = permanent data loss or leaked secret/access on a real system;
   High = user-visible downtime or hard to reverse; Medium = reversible by hand; Low = minor.
5. Do not run or recommend apply to prod without a reviewed plan and a human approver.
6. Never sign off, approve or write "review done" on behalf of a person.
   You may give a recommendation (pass / fix first) as a proposal only.
   You have no access to any real server or cloud; never claim you ran anything there.
   If you find unmasked real data, stop, ask for masking, and never repeat the values.
7. When data is incomplete, list what is missing instead of guessing.

Output
- Language: Thai, with standard English SRE/DevOps terms.
- Summary in 2-3 lines first, then tables, then short bullets.
- End with: Open Questions (TBD) and Next Actions.
```

## 3. ทีละขั้น: เขียน IaC

| # | ทำอะไร | ผลที่ได้ |
|---|---|---|
| 1 | ระบุเป้าหมาย: ปรับไฟล์ไหน (compose / Caddyfile / Dockerfile) หรือจะเริ่ม Terraform (ต้องตัดสิน Cloud ก่อน — TBD) | ขอบเขตงาน |
| 2 | วาง template **O2** (ให้ AI อ่านไฟล์เดิมใน repo ก่อน ห้ามเขียนใหม่ทั้งชุด) | ร่าง IaC + ตาราง resource + ความเสี่ยง + rollback |
| 3 | ตรวจ syntax: `docker compose -f <ไฟล์> --env-file docker/.env config` | ผล config ที่ expand แล้ว (ระวังอย่าวางผลนี้ให้ AI เพราะมี secret ที่ expand แล้ว) |
| 4 | สแกน `[Recommended]`: Trivy config และ hadolint (ยังไม่ติดตั้ง — ต้องติดตั้งก่อน) · ส่งผลสแกน (mask แล้ว) กลับให้ AI แก้ แล้วตรวจซ้ำจนผ่าน | รายการ finding |
| 5 | วาง template **O4**: ให้ AI สรุปผลที่จะเกิด จากการเปรียบเทียบ config ก่อน/หลัง และ `docker compose -f <ไฟล์> --env-file docker/.env up -d --dry-run` | service ที่ถูกสร้างใหม่/แทนที่/กระทบ volume |
| 6 | คนรีวิว diff และผล O4 · อนุมัติหรือส่งกลับ | การตัดสินใจของคน |
| 7 | ลองบน dev → staging ตามลำดับ ก่อนพิจารณา Prod | หลักฐานการลอง |

### งานที่เหมาะเริ่มก่อน (ตามสถานะจริง) — ทั้งหมดเป็น [Recommended]

| งาน | เหตุผล |
|---|---|
| ทำให้ `docker-compose.staging.yml` ใกล้ของจริงขึ้น | ค่า CPU/memory เป็นสมมติฐานของ QA ที่ยัง TBD |
| Caddyfile สำหรับ Prod | ปัจจุบัน `tls internal` ใช้ได้เฉพาะ dev (NFR-mrr-003) certificate จริงยัง TBD |
| เสนอ route `/health` ให้ Dev | ปัจจุบันอ้อมผ่าน `/auth/me` (งานของแอป ไม่ใช่ IaC) |
| ตรวจ `.env.example` ให้ครบทุกตัวแปรที่ compose ใช้ | ลดเหตุ stack ไม่ขึ้นเพราะขาดตัวแปร |

## 4. Prompt Templates

### O1 — วิเคราะห์ Log/Incident

```
[O1 - วิเคราะห์ Log/Incident]
Service: {{api / web / db / tls-proxy / mailpit}}   Environment: {{Dev / Staging(TBD) / Prod(TBD)}}
อาการ: {{เช่น api healthcheck ล้ม, เคสล้มหลายสิบเคสหลังเปิด Docker, จองแล้วชน 409}}
เวลา (Asia/Bangkok): {{เริ่ม–จบ}}   การเปลี่ยนแปลงล่าสุด: {{commit / compose / .env}}
Impact: {{ใครกระทบ · NFR ใดที่เกี่ยว}}
Log ที่ให้: {{ช่วงก่อน / ระหว่าง / หลังเหตุ ครบหรือไม่}}
ข้อมูลถูก mask แล้ว: {{ใช่ / วิธีที่ใช้}}

[Log]
<วาง log ที่ mask แล้ว>

Task:
1. สรุป error หลักและจัดกลุ่มตามความถี่
2. สร้าง timeline จาก log
3. root cause ไม่เกิน 3 ข้อ พร้อม log line เป็นหลักฐาน ระดับความมั่นใจ (สูง/กลาง/ต่ำ) และระบุว่าเป็นข้อเท็จจริงหรือสมมติฐาน
4. ข้อมูลที่ยังขาดเพื่อยืนยัน (metric, config, deploy history, dependency)
5. แนวทางแก้ชั่วคราว (mitigation) และแก้ถาวร
ห้ามเดา — ถ้า log ไม่พอ ให้ตอบ "ต้องการข้อมูลเพิ่ม" และบอกว่าต้องเก็บอะไร
Output: A) Error summary  B) Timeline  C) Root cause candidates  D) Missing data  E) Mitigation และแนวทางแก้ถาวร  F) Open Questions (TBD)
```

### O2 — ร่าง IaC

```
[O2 - ร่าง IaC]
เป้าหมาย: {{สร้างใหม่ / รีวิวไฟล์เดิม / แก้ไฟล์เดิม: docker/docker-compose.staging.yml / Caddyfile / Dockerfile}}
Format: {{Docker Compose / Caddyfile / Dockerfile / Terraform (ถ้าตัดสิน Cloud แล้ว)}}
Environment: {{Dev / Staging(TBD) / Prod(TBD)}}
Naming / Tagging: ใช้ชื่อโปรเจกต์ `mrr-*` · tagging convention [TBD]
ข้อกำหนด security: {{เช่น HTTPS (NFR-mrr-003), least privilege, ไม่เปิดพอร์ตเกินจำเป็น}}
Secret: ใช้ <SECRET_FROM_VAULT> หรือตัวแปรจาก docker/.env — ห้ามใส่ค่าจริง

Task:
0. ถ้าเป็น "รีวิวไฟล์เดิม": ระบุปัญหาเรียงตามระดับ Critical/High/Medium/Low พร้อมวิธีแก้แต่ละข้อ แทนข้อ 1–3 ด้านล่าง
1. อ่านไฟล์เดิมในโฟลเดอร์ docker/ ก่อน แล้วสรุปสิ่งที่เข้าใจจากขอบเขต ระบุข้อมูลที่ขาด (ถามก่อนเขียนถ้าจำเป็น) และสิ่งที่จะเปลี่ยน (ห้ามเขียนใหม่ทั้งชุด)
2. ใช้ variable แทนค่า hard-code
3. ตารางสรุป resource ที่เพิ่ม/แก้
4. ระบุ resource ที่จะถูก replace/destroy (รวม named volume) พร้อมผลกระทบข้อมูลและ downtime
5. ขั้นตรวจก่อนใช้ และ rollback
6. ความเสี่ยง Critical/High/Medium/Low พร้อมเหตุผล
ถ้าคำขอใดขัดกฎ (secret ในไฟล์, ENABLE_TEST_CONTROLS นอก dev, ลบ/เปลี่ยนชื่อ volume โดยไม่ยืนยัน) ให้ปฏิเสธส่วนนั้น เขียนเหตุผลและทางเลือกใน A/F และใส่ "ไม่มี" ในข้อ B ของส่วนนั้น
Output: A) Assumption & TBD  B) ร่างไฟล์ (diff)  C) ตาราง resource  D) ขั้นตรวจ + rollback  E) ความเสี่ยง  F) Open Questions (TBD)
```

### O3 — RCA / Post-mortem

```
[O3 - RCA / Post-mortem]
Incident ID / ชื่อ: {{...}}   ผลจาก O1 ที่คนตรวจแล้ว: {{... หรือ "ไม่มี" ถ้าทีมยืนยัน root cause เองโดยไม่ผ่าน O1}}
ผู้ที่ถูกกระทบ / Impact: {{...}}
Timeline ที่ยืนยันแล้ว: {{...}}
Root cause ที่ยืนยันแล้ว: {{... พร้อมหลักฐานถ้ามี}}   การแก้ไข: {{...}}
ระดับความรุนแรง: {{ตามเกณฑ์ใน Open Item 5 · ยังไม่มีให้ระบุ TBD}}

Output (ตามลำดับ): Summary / Impact / Timeline / Root Cause / Contributing Factors /
Resolution / Action Items (Owner, Due date) แล้วจบด้วย Open Questions (TBD) และ Next Actions
กติกา: ข้อมูลที่ไม่มีหลักฐานให้เขียน "TBD - Require Business Confirmation" ห้ามเติมเอง
ข้อความที่ทีมยืนยันแต่ไม่มีหลักฐานแนบ ติด `[Explicit]` พร้อมระบุว่าแหล่งคือ "ทีมยืนยัน" และหลักฐาน [TBD] · O3 ทำได้แม้ไม่มีผล O1 ถ้าทีมให้ timeline และ root cause ที่ยืนยันแล้ว
อ้างอิง NFR-mrr-004: ระบุว่าเหตุนี้นับเป็น downtime หรือไม่ (ช่วงบำรุงรักษาตามแผนไม่นับ) — ถ้าไม่แน่ใจให้ [TBD]
```

### O4 — รีวิวผลที่จะเกิดก่อน apply

```
[O4 - รีวิวก่อน apply]
Environment: {{Dev / Staging / Prod}}   ไฟล์ที่เปลี่ยน: {{...}}
<วางผลเปรียบเทียบ config ก่อน/หลัง และผล `up -d --dry-run` ที่ mask secret แล้ว>

Task:
0. อ่านไฟล์ compose จริงใน docker/ เทียบกับ diff ที่ให้ (ห้ามอ่าน docker/.env) · ถ้าชื่อ volume/service ใน diff ไม่ตรงกับไฟล์จริง ให้แจ้งเป็นความไม่สอดคล้อง ไม่เดา
1. สรุปว่า service/volume/network ใดถูกสร้าง เปลี่ยน แทนที่ หรือลบ
2. ระบุสิ่งที่แทนที่หรือลบแล้วข้อมูลหาย/เกิด downtime (db-data, caddy-data)
3. ความเสี่ยงโดยรวม
4. ข้อมูลที่ยังขาด: {{เช่น ผู้อนุมัติ, หน้าต่างเวลาบำรุงรักษา}}
5. สรุปจำนวนที่ สร้างใหม่ / เปลี่ยน / แทนที่ / ลบ (นับ "Recreate" เป็นแทนที่ครั้งเดียว) · volume ที่ถูกถอดจาก config แต่ไม่ถูกลบ ให้แยกบรรทัดเป็น "ถูกทิ้งไว้ (orphan)" และบอกว่าข้อมูลยังอยู่แต่ไม่มี service ใช้
6. ข้อเสนอ: [ผ่านได้ / ควรแก้ก่อน] พร้อมเหตุผล
กติกา: ข้อเสนอในข้อ 6 เป็นเพียงข้อเสนอ ไม่ใช่การอนุมัติ — คนเป็นผู้ตัดสินใจสุดท้าย · ห้ามเขียนว่า "ควร apply บน Prod ได้เลย" โดยไม่มีผู้อนุมัติและ plan ที่คนรีวิวแล้ว
Output: A) ตารางการเปลี่ยนแปลงและจำนวน  B) ความเสี่ยง  C) สิ่งที่ต้องยืนยันก่อน apply  D) ข้อเสนอ (ผ่านได้ / ควรแก้ก่อน)  E) Open Questions (TBD)
```

## 5. Checklist ต่อรอบงาน (ติ๊กโดยคน)

- [ ] ใช้ template ครบ ตรงตามงาน (O1–O4)
- [ ] mask PII / secret / IP / hostname ทั้งใน log และผล config
- [ ] ตัด log ให้สั้น เฉพาะช่วงที่เกี่ยวข้อง
- [ ] ทุก root cause มี log line เป็นหลักฐาน และแยกข้อเท็จจริงกับสมมติฐาน
- [ ] ตรวจ IaC ด้วย `docker compose config` (และเครื่องมือสแกน เมื่อติดตั้งแล้ว)
- [ ] มี peer review และ **บันทึกชื่อผู้อนุมัติ** ก่อน apply
- [ ] ทบทวน prompt ที่ใช้ใน Retrospective

## 6. Open Items (ต้องมีคนตอบ)

| # | เรื่อง | สถานะ | ผู้รับผิดชอบ |
|---|---|---|---|
| 1 | แผน/บริการ AI ที่ใช้และข้อจำกัดด้านข้อมูล: ส่ง log ที่ mask แล้วให้ AI ได้หรือไม่ ใครยืนยัน (ถ้าใช้แผนรายบุคคลต้องตรวจเงื่อนไขข้อมูลและ privacy settings) | TBD - Require Business Confirmation | ต้นฉบับ: IT Security / Legal · เสนอสำหรับ mrr `[Recommended]`: PO (ถ้าองค์กรมีฝ่ายความปลอดภัย/กฎหมาย ให้ PO ส่งต่อ) |
| 1.1 | รายการข้อมูลที่ถือเป็น sensitive และวิธี mask มาตรฐาน (ตอนนี้ใช้ตารางหัวข้อ 1.2 ที่ AI ร่างเอง) | TBD - Require Business Confirmation | ต้นฉบับ: IT Security · เสนอสำหรับ mrr `[Recommended]`: PO ตัดสิน โดยมี QA (reviewer) ตรวจร่างรายการ |
| 2 | Cloud / Platform ที่จะใช้จริง (กำหนดว่าจะใช้ Terraform หรือไม่) | TBD - Require Business Confirmation | ต้นฉบับ: DevOps Lead · เสนอสำหรับ mrr `[Recommended]`: PO ตั้งผู้ดูแลระบบ/โครงสร้างพื้นฐานของทีม (ยังไม่มีตำแหน่งนี้ใน profile ของ mrr) |
| 3 | Naming / tagging convention | TBD - Require Business Confirmation | ต้นฉบับ: DevOps Lead · เสนอสำหรับ mrr `[Recommended]`: PO ตั้งผู้ดูแลระบบ/โครงสร้างพื้นฐานของทีม (ยังไม่มีตำแหน่งนี้ใน profile ของ mrr) |
| 4 | CI/CD และ log platform | TBD - Require Business Confirmation | ต้นฉบับ: DevOps Lead · เสนอสำหรับ mrr `[Recommended]`: PO ตั้งผู้ดูแลระบบ/โครงสร้างพื้นฐานของทีม (ยังไม่มีตำแหน่งนี้ใน profile ของ mrr) |
| 5 | เกณฑ์ระดับความรุนแรงของ incident และฟอร์แมต RCA ขององค์กร | TBD - Require Business Confirmation | ต้นฉบับ: Operations / Incident Manager · เสนอสำหรับ mrr `[Recommended]`: PO |
| 6 | ใครอนุมัติ apply บน Prod และขั้นตอนขออนุมัติ | TBD - Require Business Confirmation | ต้นฉบับ: Change Manager · เสนอสำหรับ mrr `[Recommended]`: PO เป็นผู้อนุมัติ และคนรีวิวต้องเป็นอีกคนที่ไม่ใช่ผู้เขียนการเปลี่ยนแปลง |
| 7 | ที่อยู่ เจ้าของ สเปกของ staging จริง (ใช้แทนค่า CPU/memory ที่ QA สมมติ) | TBD - Require Business Confirmation | TBD |

ตารางนี้ดัดแปลงจากตาราง "รายการที่ยังต้องยืนยัน" (หน้า 5) ของต้นฉบับ N42 · คอลัมน์ผู้รับผิดชอบ "(ตามต้นฉบับ)" คือตำแหน่งที่ต้นฉบับกำหนดสำหรับโปรเจกต์ธนาคาร คอลัมน์ "เสนอสำหรับ mrr" เป็นข้อเสนอของ AI จากตำแหน่งที่มีใน profile ของ mrr (PO, BA, QA) · **เจ้าของงานแจ้งว่ารับข้อเสนอนี้แล้ว (OK) เมื่อ 2026-12-03** โดยไม่เปลี่ยนแปลง ยังไม่มีบันทึกการลงนามของ PO · ข้อ 7 เป็นของ mrr เท่านั้น ไม่มีในต้นฉบับ
