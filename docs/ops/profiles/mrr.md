# Profile ops ของ mrr

ค่าของโปรเจกต์ mrr สำหรับ [core](../core/ops-playbook-core.md) · แบบฟอร์ม [_profile-template.md](_profile-template.md) · หน้าเข้า [ops-playbook.md](../ops-playbook.md) · ค่าที่ย้ายมาจาก ops-playbook เดิมและตรวจกับ repo เมื่อ 2026-12-03 · ที่ยังไม่รู้ = `[TBD]`

## ก. ระบบ

| ช่อง | ค่า |
|---|---|
| `project_name` | ระบบจองห้องประชุม (mrr) |
| `system_summary` | เว็บแอป (`apps/web`) + API (`apps/api`) + PostgreSQL · ส่งอีเมลผ่าน SMTP relay (DEC-005 ยังเปิด · dev ใช้ mailpit แทน) |
| `runtime_target` | single-machine: เครื่องเดียวของทีม ใช้ Docker Desktop (Windows) **ที่ไม่ได้เปิดตลอด** (เจ้าของงานแจ้ง 2026-12-03) |
| `env_names` | Dev = `docker/docker-compose.yml` · staging-like ของ QA = `docker/docker-compose.staging.yml` (ชื่อโปรเจกต์ `mrr-staging` **ไม่ใช่ staging จริง**) · รันจริงบนเครื่องของทีม = ชื่อ `[TBD]` |

## ข. IaC

| ช่อง | ค่า |
|---|---|
| `iac_format` | compose (Docker Compose + Caddyfile + Dockerfile) · ไม่มี Terraform / CloudFormation / K8s |
| `iac_paths` | `docker/docker-compose.yml`, `docker/docker-compose.staging.yml`, `docker/docker-compose.prod.yml` (override ร่างแล้ว ยังไม่อนุมัติ), `docker/Caddyfile.prod`, `docker/Caddyfile`, `apps/api/Dockerfile`, `apps/web/Dockerfile`, `docker/.env.example` |
| `iac_owner_tool` | `/dev:deploy` (plugin `dev`) ดูแล `docker/docker-compose.yml` ตาม `.aeon/dev-draft.stack.json` (`docker.compose`) · ยังไม่ยืนยันว่ารันซ้ำแล้วสร้างทับหรือไม่ → ใช้ไฟล์ override |
| `protected_resources` | named volume `db-data`, `caddy-data` (dev) และ `stg-db-data` (staging-like) · การเปลี่ยนชื่อ volume นับเป็นการลบ |
| `forbidden_settings` | `ENABLE_TEST_CONTROLS` ห้ามตั้งนอก dev (ชุด staging-like ของ QA นับว่านอก dev · ถ้า QA ต้อง reset ข้อมูลให้ใช้ชุด dev) |

## ค. Secret และข้อมูล

| ช่อง | ค่า |
|---|---|
| `secrets_source` | `docker/.env` (ถูก `.gitignore`) ตัวอย่างใน `docker/.env.example` · AI ห้ามอ่านไฟล์ `.env` |
| `mask_rules` | ดูตาราง "mask ก่อนส่ง AI" ท้ายไฟล์นี้ (ร่างโดย AI ยังไม่มีผู้ยืนยัน — Open Item 1.1) |
| `data_policy_confirmed` | `[TBD]` ยังไม่มีผู้ยืนยัน (Open Item 1 · ผู้ตอบที่เสนอ: PO) · ระหว่างนี้ใช้เฉพาะข้อมูลที่ mask หรือสังเคราะห์ |

## ง. Log

| ช่อง | ค่า |
|---|---|
| `log_sources` | `docker compose logs` (api, db, web, tls-proxy) · Postgres · mailpit (:8025 เฉพาะ dev) · audit trail (`booking-audit.service.ts`) · ผลเทสที่ล้ม `test/results.json`, `test/test-results/` · ใช้ `Logger` ของ NestJS ใน 2 ไฟล์เท่านั้น (`common/interval-runner.ts` ตัวรันงานตามเวลา ซึ่ง log error พร้อม stack, และ `modules/test-controls/test-controls.module.ts`) · **ไม่พบ log ของ request, ไม่พบ request/correlation id, ไม่พบ exception filter และไม่พบ `console`** (ตรวจ 2026-12-03) · รูปแบบเวลาและเขตเวลาของ log ที่ framework พิมพ์เองยังไม่ได้ยืนยัน `[Explicit]` |
| `log_collect_commands` | ดูบล็อกคำสั่ง "เก็บ log" ท้ายไฟล์นี้ |
| `time_zone` | Asia/Bangkok |
| `log_retention` | `[TBD]` — compose ทั้งสองไฟล์ยังไม่มี `logging:` (ตรวจ 2026-12-03) |
| `health_check` | api: `/auth/me` ต้องตอบ **401** เท่านั้นจึงถือว่าปกติ · **ไม่มี route `/health`** · container มี `healthcheck` ใน compose |

## จ. ตรวจและส่งมอบ

| ช่อง | ค่า |
|---|---|
| `validate_commands` | `docker compose -f <ไฟล์> --env-file docker/.env config -q` (ผลแบบ expand มี secret ห้ามวางให้ AI) |
| `scanners` | Trivy config และ hadolint `[Recommended]` · **ยังไม่ติดตั้ง** (ตรวจ 2026-12-02 และตรวจซ้ำ 2026-12-03 ยังไม่พบ) |
| `ci_cd` | `none` — ไม่พบ `.github/workflows` `[Inferred]` |
| `dry_run_command` | `docker compose -f <ไฟล์> --env-file docker/.env up -d --dry-run` |

## ฉ. เวลาให้บริการ

| ช่อง | ค่า |
|---|---|
| `operating_hours` | **08:00–18:00 น. (Asia/Bangkok) ในวันทำการ** (เจ้าของงานแจ้ง 2026-12-03 `[Explicit]` เฉพาะเวลา) · วันทำการ = จันทร์–ศุกร์ (ยืนยันโดยเจ้าของงาน 2026-12-03) · วันหยุดนักขัตฤกษ์ `[TBD]` (ยังไม่ได้กำหนด) · Docker Desktop ตั้งให้เปิดเมื่อล็อกอินแล้ว (2026-12-03) |
| `start_stop_procedure` | `docs/ops/runbooks/start-stop.md` (**ร่างโดย AI ยังไม่มีผู้ยืนยัน ยังไม่เคยทดลองรัน**) |
| `uptime_basis` | วัด 99.9% รายเดือนเฉพาะ**ภายใน `operating_hours`** (ตามข้อเสนอของ AI ที่เจ้าของงานเลือก และ **PO ยืนยัน** ตามที่เจ้าของงานแจ้ง 2026-12-03 · ไม่มีลายเซ็นแนบ) · เวลาหยุดนอกช่วงไม่นับ · เวลาหยุดในช่วงนับ · ถ้าวันทำการ = จันทร์–ศุกร์ ประมาณ 22 วัน × 600 นาที = 13,200 นาที/เดือน เวลาหยุดที่ยอมรับได้ราว **13.2 นาที/เดือน** (คำนวณ ขึ้นกับจำนวนวันทำการจริงของเดือนนั้น) · **การบำรุงรักษาตามแผนในช่วงเวลาให้บริการ ไม่นับ** (เจ้าของงานตัดสิน 2026-12-03 ตรงกับข้อความเดิมของ NFR) · นิยามคำว่า "ตามแผน" (แจ้งล่วงหน้าเท่าไร ใครอนุมัติ) ยัง `[TBD]` ผมไม่กำหนดให้ · **ข้อความ NFR-mrr-004 ใน `docs/wiki/nfr` ยังเขียน "24 ชั่วโมง" เจ้าของงานตัดสินว่า "ใช้ตาม ops" คือถือนิยามนี้เป็นหลักและไม่แก้ข้อความ NFR** (ความขัดกันของเอกสารยังอยู่ บันทึกไว้แล้ว) |

## ช. คน

| ช่อง | ค่า |
|---|---|
| `reviewer` | QA (QA_Noppasorn) ตามที่ระบุใน profile ฝั่ง QA · ผู้ review IaC ต้องเป็นคนอื่นที่ไม่ใช่ผู้เขียนการเปลี่ยนแปลง · **เจ้าของงานแจ้งว่า QA_Noppasorn review แล้ว (2026-12-03)** ไม่มีบันทึกการรีวิวแนบ และไม่ได้ระบุว่าครอบคลุมไฟล์ไหน (ผมถือว่าเป็น override, Caddyfile.prod และ runbook ทั้งสามฉบับ ถ้าไม่ใช่ บอกได้) ผู้เขียนคือ AI จึงไม่ใช่คนเดียวกับผู้รีวิว · AI ไม่ลงสถานะความพร้อมเป็น Yes แทน |
| `prod_approver` | PO (ข้อเสนอที่เจ้าของงานแจ้งว่า PO รับแล้ว 2026-12-03 · ไม่มีลายเซ็นแนบ) · ขั้นตอนขออนุมัติ `[TBD]` |
| `incident_severity_table` | `[TBD]` (Open Item 5) |
| `rca_format_and_path` | ตามหัวข้อใน template O3 · เก็บที่ `docs/ops/rca-<วันที่>-<เรื่อง>.md` · ฟอร์แมตขององค์กร `[TBD]` |
| `nfr_refs` | NFR-mrr-002 (200 คนพร้อมกัน หน้าตารางห้อง ≤ 2 วินาทีทุกคำขอ) · NFR-mrr-003 (HTTPS + RBAC) · NFR-mrr-004 (Uptime 99.9% รายเดือน วัดจาก log ไม่นับช่วงบำรุงรักษาตามแผน) · ที่มา `docs/wiki/nfr` |

## mask ก่อนส่ง AI (`mask_rules`)

| ต้อง mask | วิธี |
|---|---|
| อีเมลจริงของพนักงาน | เหลือ `*@mrr.local` หรือแทนด้วย `user-N` |
| รหัส 6 หลักและ magic link token | แทนด้วย `<CODE>` / `<TOKEN>` |
| session cookie | `<SESSION>` |
| รหัสผ่านใน `DATABASE_URL` | `<SECRET_FROM_VAULT>` |
| ชื่อ host/IP ของ staging/prod | `<HOST>` / `<IP>` |

ข้อมูลใน dev ควรเป็นข้อมูลสังเคราะห์ (`E2E…`, `*@mrr.local`) แต่ **ต้องตรวจก่อนทุกครั้ง** ถ้าพบอีเมลหรือชื่อที่ไม่ใช่รูปแบบสังเคราะห์ให้ถือว่าเป็นข้อมูลจริง · log จาก staging/prod จริงอาจมีข้อมูลพนักงาน ต้อง mask เสมอ

## เก็บ log (`log_collect_commands`)

```
cd docker
docker compose ps
docker compose logs --since 30m --no-color api db web tls-proxy
```

- ตัด log เฉพาะช่วงที่เกี่ยวข้อง: **ก่อน / ระหว่าง / หลัง** เหตุ (ไม่ส่งทั้งไฟล์)
- ระบุเวลาเป็น Asia/Bangkok และ commit / การเปลี่ยน `docker/.env` ล่าสุด
- ผลเทสที่ล้มพร้อมกัน: `test/results.json`, `test/test-results/` ช่วยแยกว่าเป็นปัญหา environment หรือแอป (ตรงกับหมวด Environment / Test Data Issue ใน §3.2 ของ [qa-playbook](../../qa/qa-playbook.md))

## ซ. ตารางความพร้อมของ AI (`readiness_table`)

ตรวจจากหลักฐานใน repo เมื่อ 2026-12-03 · **สถานะที่ AI ลงเป็นผลตรวจเบื้องต้นเท่านั้น (`No (เบื้องต้น)` หรือ `[TBD]` ไม่มี `Yes`) ช่องผู้ยืนยันเว้นว่างให้คนกรอก** แถวที่ผู้ยืนยันยังว่างถือว่ายังไม่ได้รับการยืนยัน

| รายการ | สถานะ | หลักฐาน | ผู้ยืนยัน (คนกรอก) | ถ้า No แล้ว AI ทำอะไรได้ |
|---|---|---|---|---|
| 1. log มี timestamp + เขตเวลา + ระดับ + request/correlation id | No (เบื้องต้น) | `Logger` ของ NestJS ใช้ใน `apps/api/src/common/interval-runner.ts` และ `modules/test-controls/test-controls.module.ts` เท่านั้น · ไม่พบ log ของ request และไม่พบ request/correlation id (ค้น `request-id`, `correlation`, `x-request` ไม่พบ · `requestId` ใน `adjustment-request.service.ts` เป็นรหัสคำขอปรับจองของ domain ไม่ใช่ตัวเชื่อมคำขอ HTTP) · เขตเวลาของ log framework ยังไม่ยืนยัน | | O1 เรียงเหตุการณ์ได้เฉพาะบรรทัดที่มีเวลา · เรื่องที่ต้องเชื่อมข้ามส่วนของระบบตอบ "ต้องการข้อมูลเพิ่ม" |
| 2. error log มี stack หรือรายละเอียดพอ | [TBD] | ตัวรันงานตามเวลา log error พร้อม `err.stack` (`interval-runner.ts:40`) · ไม่พบ exception filter ของแอป จึงยังไม่ทราบว่า error จาก request ถูก log อย่างไร ต้องทดลองรันจริงโดยคน | | root cause ของ request เป็นสมมติฐาน ความมั่นใจต่ำ |
| 3. มี health endpoint หรือวิธีตรวจที่ตอบสถานะชัดเจน | No (เบื้องต้น) | ไม่พบ route `/health` ใน `apps/api/src` · ใช้ `/auth/me` ตอบ 401 แทน · container มี `healthcheck` ใน compose (api, db, mailpit, web) | | AI ไม่ประกาศว่าระบบปกติ ใช้เกณฑ์ `/auth/me` = 401 ตามที่ profile ระบุ |
| 4. มี log retention/rotation | No (เบื้องต้น) | ไม่พบ `logging:` ในทั้ง `docker-compose.yml` และ `docker-compose.staging.yml` (ตรวจ 2026-12-03) | | ระบุช่องว่างของหลักฐาน · เสนอกำหนด retention |
| 5. มี backup ของข้อมูลสำคัญและเคยลองกู้คืนจริง | No (เบื้องต้น) | ค้น `pg_dump`/`backup` ใน `docs`, `docker`, `scripts` ไม่พบสคริปต์ backup · พบบันทึก `pg_dump -Fc` ครั้งเดียวพร้อม `pg_restore -l` อ่านได้ 16 ตาราง ใน `docs/qa/pending-by-owner-2026-11-25.md` และ `docs/qa/t3-results-2026-11-26.md` (ยังไม่เคยกู้คืนจริง) · runbook ร่าง `docs/ops/runbooks/backup-restore.md` ทดลอง dump กู้ลงฐานแยก และกู้ทับฐาน `mrr` จริงด้วยวิธีสลับชื่อแล้ว 2026-12-03 แถวตรงกันทั้ง 16 ตาราง (ข้อมูล dev) (ฐานเก่าที่เหลือจากการทดลองถูกลบแล้วตามคำสั่งเจ้าของงาน 2026-12-03) แต่ยังไม่มีผู้ยืนยัน จึงยังเป็น `No (เบื้องต้น)` · ปลายทาง backup ยัง [TBD] | | O2/O4 ถือการเปลี่ยนที่กระทบ `db-data`, `caddy-data`, `stg-db-data` เป็น Critical |
| 6. ตรวจ version/commit ของระบบที่รันได้ | No (เบื้องต้น) | `apps/api/package.json` เป็น `"version": "0.0.0"` · ไม่พบตัวแปร build ที่เก็บ commit หรือ endpoint ที่แสดง version | | O1 ถามการเปลี่ยนแปลงล่าสุดจากคน |
| 7. ติดตั้งตัวสแกน (Trivy, hadolint) แล้ว | No (เบื้องต้น) | `trivy --version` และ `hadolint --version` ไม่พบคำสั่งบนเครื่องนี้ (ตรวจ 2026-12-03) | | ข้ามขั้นสแกน เขียนว่า "ยังไม่ได้สแกน" |
| 8. ระบบเริ่มและหยุดอย่างปลอดภัยตามขั้นตอนที่เขียนไว้ + รู้เวลาให้บริการ | No (เบื้องต้น) | runbook ร่าง `docs/ops/runbooks/start-stop.md` แล้ว แต่ยังไม่มีผู้ยืนยันและยังไม่เคยทดลองรัน · เวลาให้บริการยัง [TBD] | | O2/O4 เตือนเรื่องการปิดไม่เรียบร้อย · O1/O3 ไม่สรุป downtime ถ้าไม่รู้เวลาให้บริการ |
| 9. มีผู้ดูแลเมื่อเกิดเหตุและผู้อนุมัติ | [TBD] | ผู้อนุมัติ: PO (ข้อเสนอที่เจ้าของงานแจ้งว่ารับแล้ว) · ผู้ดูแลเมื่อเกิดเหตุนอกเวลางานยังไม่กำหนด (Open Item 9) | | O3 ใส่ Owner เป็น [TBD] |
| 10. ยืนยันนโยบายข้อมูลแล้ว | [TBD] | `data_policy_confirmed` ยังไม่มีผู้ยืนยัน (Open Item 1) | | ใช้ได้เฉพาะข้อมูลที่ mask หรือสังเคราะห์ |

## รายการพึ่งพางานโค้ด (ให้ทีมพัฒนา · ไม่ใช่งานของ playbook)

งานในแอปที่ทำให้ AI วิเคราะห์ log/incident ได้ดีขึ้น · **ยังไม่ได้ทำและไม่อยู่ในงานนี้** · ลำดับเป็นข้อเสนอของ AI `[Recommended]`

| # | งาน | ทำไม AI ต้องใช้ | ผลต่อ O1 ถ้ายังไม่ทำ | เกณฑ์ว่าเสร็จ |
|---|---|---|---|---|
| 1 | log ของทุก request: เวลา (ISO พร้อมเขตเวลา), ระดับ, method, path, status, ระยะเวลา และ request id (สร้างหรือรับต่อจาก header) | ปัจจุบันไม่มี log ของ request ทำให้ไม่รู้ว่าคำขอไหนช้า/ล้ม | timeline และ root cause ของ request ทำไม่ได้ (ตอบ "ต้องการข้อมูลเพิ่ม") | คำขอ 1 รายการทิ้งร่องรอยอย่างน้อย 1 บรรทัดที่มีรหัสเดียวกันกับ error ที่เกี่ยวข้อง |
| 2 | ใส่ request id ในบรรทัด error ทุกบรรทัด และให้ error ของ request ถูก log พร้อม stack (ตรวจพฤติกรรมของ exception handler ที่มีอยู่ก่อน) | เชื่อม error กับคำขอและเห็นจุดเกิดเหตุ | root cause ได้แค่สมมติฐานความมั่นใจต่ำ | ทำให้เกิด error ในสภาพแวดล้อมทดสอบแล้วเห็นบรรทัด error ที่มี request id และ stack |
| 3 | เพิ่ม route `/health` (ตอบเมื่อ api ขึ้นและต่อฐานข้อมูลได้) แทนการใช้ `/auth/me` ตอบ 401 | ตัดสินสถานะปกติได้ตรงๆ ไม่ต้องตีความ 401 | AI ไม่ประกาศว่าระบบปกติ | `/health` ตอบ 200 เมื่อปกติ และไม่ตอบ 200 เมื่อฐานข้อมูลไม่พร้อม |
| 4 | แสดง version/commit ที่รัน (ตัวแปรตอน build + แสดงตอนเริ่มระบบหรือผ่าน endpoint) | ตอบคำถามว่า "เกิดหลังเปลี่ยนอะไร" ได้ด้วยข้อมูล | O1 ต้องถามคนทุกครั้ง | ดู version/commit ของ container ที่รันได้โดยไม่ต้องเปิดโค้ด |
| 5 | ตั้ง `Secure` ให้คุกกี้เซสชัน `mrr_session` (ตอนนี้ `Secure=false` พบจากการทดสอบเบราว์เซอร์จริง 2026-12-03) | ป้องกันคุกกี้เซสชันถูกส่งผ่าน http ที่ไม่เข้ารหัส (NFR-mrr-003) | ไม่กระทบการวิเคราะห์ log แต่เป็นช่องความปลอดภัย | **แก้ที่ค่าตั้งแล้ว ไม่ต้องแก้โค้ด** (แอปรองรัน `COOKIE_SECURE=true` อยู่แล้วที่ `session.middleware.ts`): ไฟล์ override ตั้ง `COOKIE_SECURE` และ `APP_BASE_URL=https://localhost:4443` แล้ว (ร่าง `[Recommended]`) ทดสอบ 2026-12-03: คุกกี้มี `Secure`, ลิงก์อีเมลเป็น https และเข้าสู่ระบบได้ใน Chromium/Firefox ทั้ง http และ https ส่วน WebKit เข้าได้เฉพาะ https · ไฟล์ dev ไม่เปลี่ยน จึงไม่กระทบ E2E · ดู [tls-localhost.md](../runbooks/tls-localhost.md) หัวข้อ 8 |

## ฌ. รายการที่ต้องยืนยัน (`open_items`)

| # | เรื่อง | ตำแหน่งตามต้นฉบับ N42 | ผู้รับผิดชอบจริง | สถานะ |
|---|---|---|---|---|
| 1 | แผน/บริการ AI ที่ใช้และข้อจำกัดด้านข้อมูล: ส่ง log ที่ mask แล้วให้ AI ได้หรือไม่ ใครยืนยัน (ถ้าใช้แผนรายบุคคลต้องตรวจเงื่อนไขข้อมูลและ privacy settings) | IT Security / Legal | PO (ข้อเสนอของ AI ที่ PO รับแล้ว · ถ้าองค์กรมีฝ่ายความปลอดภัย/กฎหมาย ให้ PO ส่งต่อ) | TBD - Require Business Confirmation |
| 1.1 | รายการข้อมูลที่ถือเป็น sensitive และวิธี mask มาตรฐาน (ตอนนี้ใช้ตาราง `mask_rules` ที่ AI ร่างเอง) | IT Security | PO ตัดสิน โดยมี QA (reviewer) ตรวจร่างรายการ | TBD - Require Business Confirmation |
| 2 | Cloud / Platform ที่จะใช้จริง (กำหนดว่าจะใช้ Terraform หรือไม่) · mrr: รันบนเครื่องเดียวของทีม ยังไม่ต้องใช้ cloud | DevOps Lead | PO ตั้งผู้ดูแลระบบ/โครงสร้างพื้นฐานของทีม (ยังไม่มีตำแหน่งนี้ใน profile ของ mrr) | TBD - Require Business Confirmation |
| 3 | Naming / tagging convention | DevOps Lead | เหมือนข้อ 2 | TBD - Require Business Confirmation |
| 4 | CI/CD และ log platform | DevOps Lead | เหมือนข้อ 2 | TBD - Require Business Confirmation |
| 5 | เกณฑ์ระดับความรุนแรงของ incident และฟอร์แมต RCA ขององค์กร | Operations / Incident Manager | PO | TBD - Require Business Confirmation |
| 6 | ใครอนุมัติ apply บนระบบจริง และขั้นตอนขออนุมัติ | Change Manager | PO เป็นผู้อนุมัติ และคนรีวิวต้องเป็นอีกคนที่ไม่ใช่ผู้เขียนการเปลี่ยนแปลง | TBD - Require Business Confirmation |
| 7 | ที่อยู่ เจ้าของ สเปกของ staging/เครื่องจริง (ใช้แทนค่า CPU/memory ที่ QA สมมติ) และ hostname/certificate สำหรับรันจริง | — (เฉพาะ mrr) | `[TBD]` — เจ้าของงานถามว่าใช้ hostname บน Docker Desktop ก่อนได้ไหม: ได้ ใช้ `https://localhost:4443` กับ certificate ของ Caddy (`tls internal`) ต่อไปเป็นค่าชั่วคราว `[Recommended]` · ข้อจำกัด: เบราว์เซอร์เตือนจนกว่าจะเชื่อถือ CA ของ Caddy และเข้าจากเครื่องอื่นไม่ได้ · **ตัดสินแล้ว 2026-12-03 (เจ้าของงานแจ้งว่า PO ให้ใช้ `localhost` ต่อ ไม่มีลายเซ็นแนบ):** ใช้ `localhost` เป็นค่าใช้งานจริงต่อไป · hostname/certificate จริงสำหรับให้เครื่องอื่นเข้า ไม่อยู่ในขอบเขตตอนนี้ (เปิดใหม่ถ้าต้องเปิดให้เครื่องอื่นใช้) | TBD - Require Business Confirmation |
| 8 | NFR-mrr-004 (Uptime 99.9%) ใช้ได้กับเครื่องที่ไม่ได้เปิดตลอดหรือไม่ ช่วงที่ปิดนับเป็น downtime / บำรุงรักษาตามแผน / ต้องกำหนดเวลาให้บริการ | — (เฉพาะ mrr) | ตัดสินแล้ว (เจ้าของงานแจ้ง 2026-12-03): วัด 99.9% เฉพาะในเวลาให้บริการ **08:00–18:00 น. วันทำการ** · **PO ยืนยัน** (ตามที่เจ้าของงานแจ้ง ไม่มีลายเซ็นแนบ) · "ใช้ตาม ops" = ใช้นิยามนี้เป็นหลัก ไม่แก้ข้อความ NFR-mrr-004 ใน `docs/wiki/nfr` (ยังเขียน 24 ชั่วโมง) · ยืนยันเพิ่ม 2026-12-03: วันทำการ = จันทร์–ศุกร์ · การบำรุงรักษาตามแผนในช่วงให้บริการ ไม่นับ · "ตามแผน" = แจ้งล่วงหน้า **7 วัน** (เจ้าของงานตอบ "7 วัน" 2026-12-03 · ผมตีความว่าเป็นระยะแจ้งล่วงหน้า ถ้าหมายถึงอย่างอื่น บอกได้) · **เปลี่ยนจาก "ไม่แก้ NFR" เป็น "แก้ข้อความ NFR-mrr-004 ใน wiki ให้ตรงกับ ops"** (เจ้าของงานเลือก 2026-12-03) โดยคนต้องรัน `/req:change` เอง ผมไม่ได้แก้ `docs/wiki/nfr` ร่างข้อความที่เสนออยู่ใน `docs/ops/dev-handoff.md` หัวข้อ 6 · เหลือ: วันหยุดนักขัตฤกษ์ `[TBD]` (คำตอบ "7 วัน" ไม่ได้ระบุ) และผู้อนุมัติการบำรุงรักษาตามแผน `[TBD]` | ตัดสินแล้ว — เหลือรอ `/req:change` โดยคน |
| 9 | ปลายทาง backup ของฐานข้อมูลบนเครื่องของทีม และผู้ดูแลเมื่อเกิดเหตุนอกเวลางาน | — (เฉพาะ mrr) | ปลายทาง: `C:\04 - Claude-Training\workshop\mrr-db-backups` · ผู้ดูแล: IT Admin ชื่อ **IT_Adisorn** (เจ้าของงานแจ้ง 2026-12-03 · ช่องทางติดต่อ `[TBD]`) · ความถี่ก่อนปิดเครื่องทุกครั้ง เก็บ 7 ไฟล์ล่าสุด (AI เสนอ เจ้าของงานตกลง 2026-12-03) | ตอบเกือบครบ — ยังไม่มีสำเนานอกดิสก์ C:, ยังไม่มีช่องทางติดต่อ IT_Adisorn และผู้ยืนยันการกู้คืน |

หมายเหตุ: ผู้รับผิดชอบข้อ 1–6 เป็นข้อเสนอของ AI จากตำแหน่งที่มีใน profile (PO, BA, QA) เจ้าของงานแจ้งว่ารับข้อเสนอแล้วเมื่อ 2026-12-03 โดยไม่เปลี่ยน ยังไม่มีบันทึกการลงนามของ PO

## หมายเหตุงาน IaC

- `docker/docker-compose.prod.yml` เก็บ mailpit ไว้โดยตั้งใจ (แอปส่งรหัสเข้าสู่ระบบผ่าน SMTP_HOST=mailpit และ SMTP จริงยังไม่ตัดสิน DEC-005) แต่ผูกพอร์ต UI/api กับ localhost · **ต่างจากสเปก 5.5 ข้อ 3 ที่เขียนว่าตัด mailpit** บันทึกเป็นข้อตัดสินของ AI ให้ PO ยืนยัน
- ข้อเสนอของ AI สำหรับทีมพัฒนา (เมนู/สิทธิ์, log + request id, `/health` + version, ร่างข้อความ NFR-mrr-004) อยู่ที่ [dev-handoff.md](../dev-handoff.md) `[Recommended]` ยังไม่มีผู้ยืนยัน
- Caddyfile สำหรับรันจริง (งาน 6.5) **ร่างแล้วสำหรับ `localhost`** ที่ `docker/Caddyfile.prod` (admin off, access log JSON ไม่มี query string พร้อม request id, header ปลอดภัย 3 ตัว ไม่มี HSTS/CSP โดยตั้งใจ) ทดลองรันแล้ว 2026-12-03 ผลใน [tls-localhost.md](../runbooks/tls-localhost.md) · **ตัดสินแล้ว:** PO ให้ใช้ `localhost` ต่อ (Open Item 7, เจ้าของงานแจ้ง 2026-12-03) hostname/certificate จริงอยู่นอกขอบเขตตอนนี้ · APP_BASE_URL ยังเป็น `http://localhost:4173` ลิงก์ในอีเมลจึงยังเป็น http · NFR-mrr-003 ว่าพอหรือไม่ให้ผู้รีวิวตัดสิน
