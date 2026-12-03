# Ops Playbook — AI วิเคราะห์ Log/Incident และเขียน IaC (ระบบจองห้องประชุม mrr)

ไฟล์นี้เป็นหน้าเข้าของ mrr แก่นของ playbook (กติกา ขั้นตอน template O1–O4 และเช็กลิสต์ความพร้อม) อยู่ที่ [core/ops-playbook-core.md](core/ops-playbook-core.md) ส่วนค่าเฉพาะของ mrr อยู่ที่ [profiles/mrr.md](profiles/mrr.md) โปรเจกต์ใหม่เริ่มจาก [แบบฟอร์ม profile](profiles/_profile-template.md) และ [core ส่วนที่ 9](core/ops-playbook-core.md)

ดัดแปลงจาก *Project Instructions & Prompt Template: AI วิเคราะห์ Log/Incident และเขียน IaC* (โปรเจกต์ Automate Collection Workflow, N42 Dev & Operation Engineer) โดยเปลี่ยนบริบทจากธนาคารและ Cloud มาเป็นระบบจองห้องประชุมที่รันบนเครื่องเดียวของทีม

> ใช้คู่กับ [qa-playbook.md](../qa/qa-playbook.md) (T0–T10) template ของไฟล์นี้ชื่อ O1–O4 เพื่อไม่ชนกับ T0–T10
>
> AI เป็นผู้ร่าง คนเป็นผู้ตรวจและตัดสิน AI ไม่สั่ง apply ไม่ตัดสินว่าจะปล่อยหรือไม่ และไม่ลงนามแทนคน

## 0. สถานะจริงของ mrr

### 0.1 สถานะ (ตรวจจาก repo เมื่อ 2026-12-02 · เพิ่มเติม 2026-12-03)

| เรื่อง | สถานะ | แท็ก |
|---|---|---|
| IaC ที่มี | `docker/docker-compose.yml` (dev), `docker/docker-compose.staging.yml` (staging-like สำหรับ load test), `docker/Caddyfile`, Dockerfile ของ `apps/api` และ `apps/web` — **ไม่มี Terraform / CloudFormation / K8s** | [Explicit] |
| ผู้ดูแลไฟล์ compose | `/dev:deploy` (plugin `dev`) ตาม `.aeon/dev-draft.stack.json` · เจ้าของงานแจ้งว่ามี `/dev:deploy` และทดสอบบน Docker Desktop เบื้องต้นแล้ว (2026-12-03) · ไม่พบไฟล์หลักฐานการรัน deploy ใน `.aeon/dev/` | [Explicit] |
| Service ใน stack | `db` (postgres:16.4-alpine), `mailpit`, `api`, `web`, `tls-proxy` (caddy) · ชื่อโปรเจกต์ `mrr` (staging: `mrr-staging`) | [Explicit] |
| ที่รันจริง | เครื่องเดียวของทีม เป็น Docker Desktop เดียวกับที่ทดสอบ **ไม่ได้เปิดตลอด** (เจ้าของงานแจ้ง 2026-12-03) · Docker Desktop บน Windows ไม่เริ่มเองหลังรีบูตจนกว่าจะล็อกอิน | [Explicit] |
| Secret | อยู่ใน `docker/.env` (ถูก `.gitignore`) มีตัวอย่างใน `docker/.env.example` | [Explicit] |
| Health check | **ไม่มี route `/health`** — api ใช้ `/auth/me` ต้องตอบ 401 เท่านั้นจึงถือว่าปกติ | [Explicit] |
| แหล่ง log | `docker compose logs`, Postgres, mailpit (:8025), audit trail (`booking-audit.service.ts`) · ใช้ `Logger` ของ NestJS ใน 2 ไฟล์เท่านั้น (`common/interval-runner.ts` ตัวรันงานตามเวลา ซึ่ง log error พร้อม stack, และ `modules/test-controls/test-controls.module.ts`) · **ไม่พบ log ของ request, ไม่พบ request/correlation id, ไม่พบ exception filter และไม่พบ `console`** (ตรวจ 2026-12-03) · รูปแบบเวลาและเขตเวลาของ log ที่ framework พิมพ์เองยังไม่ได้ยืนยัน · ไฟล์ compose หลัก (ที่ `/dev:deploy` ดูแล) ยังไม่มี `restart:` หรือ `logging:` ส่วนไฟล์ override มีแล้ว | [Inferred] |
| NFR ที่เกี่ยว | NFR-mrr-002 (200 คนพร้อมกัน, หน้าตารางห้อง ≤ 2 วินาทีทุกคำขอ), NFR-mrr-003 (HTTPS + RBAC), NFR-mrr-004 (Uptime 99.9% รายเดือนวัดจาก log ไม่นับช่วงบำรุงรักษาตามแผน) — **ตัดสินแล้ว 2026-12-03 (เจ้าของงานแจ้ง, PO ยืนยันตามที่แจ้ง ไม่มีลายเซ็นแนบ):** วัด 99.9% เฉพาะ **08:00–18:00 น. วันทำการ** นอกช่วงไม่นับ · ข้อความ NFR ใน wiki ยังเขียน 24 ชั่วโมง (เจ้าของงานเลือกให้แก้ wiki ให้ตรงนี้ รอคนรัน `/req:change` ระหว่างนี้ใช้นิยามของ ops) · วันทำการ = จันทร์–ศุกร์ · การบำรุงรักษาตามแผน (แจ้งล่วงหน้า 7 วัน) ในช่วงให้บริการไม่นับ · วันหยุดนักขัตฤกษ์และผู้อนุมัติ `[TBD]` | [TBD] |
| CI/CD | ไม่พบ `.github/workflows` | [Inferred] |
| Hostname / certificate สำหรับรันจริง, ปลายทาง backup | ใช้ `localhost` กับ certificate ภายในของ Caddy (PO ให้ใช้ต่อ ตามที่เจ้าของงานแจ้ง) · ปลายทาง backup คือ `C:\04 - Claude-Training\workshop\mrr-db-backups` บนดิสก์เดียวกับข้อมูล · hostname/certificate จริงอยู่นอกขอบเขตตอนนี้ | [Explicit] |
| เครื่องมือสแกน (Trivy, hadolint) | ยังไม่ติดตั้งบนเครื่องนี้ (ตรวจ 2026-12-02) | [Explicit] |

## 1. วิธีใช้กับ mrr

1. ตั้ง context ครั้งเดียว: คัดลอก **ส่วนที่ 2** ด้านล่างไปวางใน Project Instructions (ฉบับ mrr เต็มที่เติมค่าแล้ว)
2. ทำตามขั้นตอนใน core: [วิเคราะห์ log](core/ops-playbook-core.md) (ส่วนที่ 3) หรือ [เขียน IaC](core/ops-playbook-core.md) (ส่วนที่ 4) พร้อม template O1–O4 (ส่วนที่ 6)
3. ใช้ค่าของ mrr จาก [profiles/mrr.md](profiles/mrr.md): mask ก่อนส่ง AI, คำสั่งเก็บ log, ตารางความพร้อมของ AI, Open Items
4. ไฟล์ compose เดิมถูก `/dev:deploy` ดูแล → งาน IaC ใหม่ร่างเป็นไฟล์ override (เช่น `docker/docker-compose.prod.yml`) ไม่แก้ไฟล์เดิม

## 2. Project Instructions ฉบับ mrr (วางครั้งเดียว)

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
- The compose files are maintained by /dev:deploy (plugin dev): do not edit them;
  draft an override file (for example docker/docker-compose.prod.yml).
- Runtime target: one team machine running Docker Desktop (Windows) that is not on
  all the time. The host stays localhost (the PO decided to keep it, as relayed by the owner); a real hostname and certificate are out of scope for now. The backup destination is C:\04 - Claude-Training\workshop\mrr-db-backups.
- Secrets come from docker/.env (git-ignored). Never read it and never write a real secret.
- Health: no /health route; api health is /auth/me answering exactly 401.
- Sources of truth: docs/wiki/nfr (NFR-mrr-002 performance, 003 HTTPS + RBAC,
  004 uptime 99.9%), docs/qa/qa-playbook.md for QA triage categories.
  NFR-mrr-004 for a machine that is not always on: decided (owner, 2026-12-03; the PO confirmed as relayed by the owner,
  no signature attached): 99.9% per month is measured only inside the service hours 08:00-18:00 Asia/Bangkok on working
  days; downtime outside them is not counted, downtime inside them is. The NFR text in docs/wiki/nfr still says 24 hours;
  the owner chose (2026-12-03) to change that text to match this definition, which a person must do with /req:change
  (AI does not edit docs/wiki/nfr); until then the ops definition governs. Working days are Monday-Friday; planned
  maintenance inside the hours is NOT counted; "planned" means announced 7 days ahead; public holidays and who approves
  planned maintenance are [TBD]: write them as [TBD] and never decide them.
- Real staging / prod address, owner, machine spec, cloud platform, log platform,
  CI/CD, severity table and the prod approver are [TBD] unless docs/ops/profiles/mrr.md says otherwise.

Rules
1. Never ask for or output real PII, secrets, tokens, IPs or hostnames. If the
   input looks unmasked, stop and ask the user to mask it. Use <SECRET_FROM_VAULT>.
2. Tag every item: [Explicit] (cite the log line or file), [Inferred],
   [Recommended], [TBD]. For each important [TBD] write
   "TBD - Require Business Confirmation" and add a question.
3. At most 3 root-cause candidates, each with log-line evidence and a confidence
   level (high/medium/low), and say whether it is a fact or a hypothesis.
   If evidence is not enough, answer "need more data".
4. For IaC: no hard-coded values (use variables / env), state which resources
   would be replaced or destroyed, risk level (Critical/High/Medium/Low) and rollback.
   Never remove a named volume (db-data, caddy-data, stg-db-data) without an explicit warning.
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
   Never mark a readiness item as met; only a person does.

Output
- Language: Thai, with standard English SRE/DevOps terms.
- Summary in 2-3 lines first, then tables, then short bullets.
- End with: Open Questions (TBD) and Next Actions.
```

## 3. งาน IaC ที่เหมาะเริ่มก่อน (ตามสถานะจริง) — ทั้งหมดเป็น [Recommended]

| # | งาน | เหตุผล |
|---|---|---|
| 1 | ขั้นเปิด/ปิดระบบอย่างปลอดภัย (runbook) | เครื่องไม่ได้เปิดตลอด จึงต้องมีขั้นตอนปิดฐานข้อมูลให้เรียบร้อยก่อนปิดเครื่อง |
| 2 | ตรวจ `.env.example` ให้ครบทุกตัวแปรที่ compose ใช้ | ลดเหตุ stack ไม่ขึ้นเพราะขาดตัวแปร |
| 3 | ไฟล์ override สำหรับรันจริง (restart policy, log rotation, ผูกพอร์ตกับ localhost, `ENABLE_TEST_CONTROLS=false` · **เก็บ mailpit ไว้** เพราะ SMTP จริงยังไม่ตัดสิน DEC-005) | ไม่แก้ไฟล์ที่ `/dev:deploy` ดูแล |
| 4 | runbook backup/restore ของฐานข้อมูล | ปลายทาง backup ยัง `[TBD]` |
| 5 | Caddyfile สำหรับรันจริง | **ร่างแล้วสำหรับ `localhost`** (`docker/Caddyfile.prod` ติดตั้งผ่านไฟล์ override · เจ้าของงานเลือก localhost 2026-12-03) ยังใช้ `tls internal` · **ตัดสินแล้ว:** PO ให้ใช้ `localhost` ต่อ (เจ้าของงานแจ้ง) hostname/certificate จริงอยู่นอกขอบเขตตอนนี้ เปิดใหม่ถ้าต้องให้เครื่องอื่นเข้า · ดู [tls-localhost.md](runbooks/tls-localhost.md) |
| — | route `/health`, logger ที่มี request id, แสดง version | เป็นงานของแอป ไม่ใช่ IaC · ดูรายการพึ่งพางานโค้ดใน [profiles/mrr.md](profiles/mrr.md) |

## 4. สิ่งที่ปรับจาก PDF ต้นฉบับ (N42)

| ต้นฉบับ | ใน mrr |
|---|---|
| Banking Collection System, Cloud/Terraform | ระบบจองห้องประชุม รันบนเครื่องเดียว · IaC คือ Docker Compose + Caddyfile |
| Template 1, 2, 3A, 3B | O1, O2, O3, O4 (O4 ใช้ผล dry run ของ compose แทน `terraform plan`) |
| AI ให้คำแนะนำ [ผ่านได้ / ควรแก้ก่อน] ใน 3B | ใช้ตามต้นฉบับ แต่เป็น **ข้อเสนอ** ที่คนยืนยัน ห้ามเขียนว่า apply ได้เลยโดยไม่มีผู้อนุมัติ |
| ตารางรายการที่ยังต้องยืนยัน 5 รายการ + ผู้ตอบ (IT Security / Legal, IT Security, DevOps Lead, Operations / Incident Manager, Change Manager) | `open_items` ใน profile เก็บตำแหน่งตามต้นฉบับพร้อมข้อเสนอผู้รับผิดชอบสำหรับ mrr (PO รับแล้วตามที่เจ้าของงานแจ้ง 2026-12-03) · เพิ่มข้อเฉพาะ mrr (hostname/certificate, NFR-mrr-004, backup) |
| กติกาห้ามวางข้อมูลจริง | เพิ่มกติกาข้อ 9 ของ core: ถือว่ายังไม่ mask แม้ผู้ใช้เขียนว่า mask แล้ว, ไม่ทวนค่า, เสนอให้ถือว่า secret รั่ว |
| (ไม่มีในต้นฉบับ) | เช็กลิสต์ความพร้อมของ AI, กฎไฟล์ที่เครื่องมืออื่นดูแล, กฎ protected resource, นิยามระดับความเสี่ยง |
| (ไฟล์เดียวผูกกับ mrr) | แยกเป็น core + profile เหมือนฝั่ง QA (2026-12-03) · ไฟล์นี้คงเป็นหน้าเข้าของ mrr |

## 5. Open Items

อยู่ที่ตาราง `open_items` ใน [profiles/mrr.md](profiles/mrr.md) ผู้รับผิดชอบข้อ 1–6 เป็นข้อเสนอของ AI ที่เจ้าของงานแจ้งว่ารับแล้ว (2026-12-03) แต่ยังไม่มีบันทึกการลงนามของ PO
