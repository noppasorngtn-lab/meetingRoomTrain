# Runbook: เปิด/ปิด mrr อย่างปลอดภัย (เครื่องเดียวที่ไม่ได้เปิดตลอด)

> **สถานะ: ร่างโดย AI `[Recommended]` ยังไม่มีผู้ยืนยัน** · ผู้ review ต้องเป็นคนที่ไม่ใช่ผู้เขียน (`reviewer` ใน [profiles/mrr.md](../profiles/mrr.md)) · **ทุกคำสั่งในไฟล์นี้คนเป็นผู้รัน AI ไม่รันบนเครื่องจริง** · **ทดลองรันจริง 2026-12-03** บน Docker Desktop (Windows) ด้วยไฟล์ override: เปิด ตรวจสุขภาพ ปิด เปิดซ้ำ ผ่านตามหัวข้อ 2, 4 และ 5 (ผลในหัวข้อ 7) ข้อความที่ยังไม่ได้ทดลองติดแท็ก `[Inferred]`
>
> ใช้ค่าจาก profile: เวลาให้บริการ `operating_hours` = `[TBD]` · ผู้ดูแลเมื่อเกิดเหตุ = `[TBD]` · ปลายทาง backup = `[TBD]`

## 0. ข้อควรระวังก่อนใช้

| เรื่อง | รายละเอียด | แท็ก |
|---|---|---|
| ไฟล์ compose ที่มีอยู่เป็นของชุด **dev** | `docker/docker-compose.yml` ตั้ง `ENABLE_TEST_CONTROLS: "true"` ให้ api (เปิด route `/__test/*`), เปิด mailpit และเปิดพอร์ต 3000, 4173, 8025 · ต้องไม่ใช้ไฟล์นี้เดี่ยวๆ เป็นชุดรันจริง | [Explicit] |
| ชุดรันจริงยังไม่มี | ไฟล์ override `docker/docker-compose.prod.yml` ร่างแล้ว (รอคนรีวิว) ตั้ง `ENABLE_TEST_CONTROLS` เป็น `"false"`, restart policy, หมุนเวียน log และผูกพอร์ต 3000/8025 กับ localhost · **เมื่อผู้รีวิวอนุมัติแล้ว** ให้รันทุกคำสั่งจากรากของ repo แบบ `docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env <คำสั่ง>` แทนคำสั่งสั้นด้านล่าง · ก่อนอนุมัติ ขั้นตอนด้านล่างรันได้เฉพาะชุด dev | [Explicit] |
| Docker Desktop บน Windows | โดยปกติเริ่มทำงานเมื่อผู้ใช้ล็อกอิน Windows ไม่ใช่ตอนเครื่องบูต (ขึ้นกับตัวเลือก "Start Docker Desktop when you sign in") ให้ผู้ดูแลเครื่องตรวจการตั้งค่าจริง | [Inferred] |
| ข้อมูลฐานข้อมูล | อยู่ใน named volume `db-data` (และ `caddy-data` สำหรับ certificate ของ Caddy) ห้ามลบ | [Explicit] |

## 1. ก่อนเปิด

1. Docker Desktop ทำงานอยู่ (ถ้าเพิ่งเปิดเครื่อง ให้ล็อกอินและรอจน Docker Desktop พร้อม)
2. มีไฟล์ `docker/.env` อยู่ในเครื่อง (ห้ามเปิดอ่านหรือวางเนื้อหาในแชต/ข้อความใดๆ) ถ้าไม่มีให้คัดลอกจาก `docker/.env.example` แล้วให้ผู้ดูแลกรอกค่าจริง
3. ตรวจไฟล์ตั้งค่า (ผลแบบ expand มี secret ห้ามวางให้ AI): `cd docker` แล้ว `docker compose --env-file .env config -q` · ผลที่ปกติคือไม่มีข้อความและ exit 0

## 2. เปิดระบบ

> **คำสั่งสั้นด้านล่างเป็นของชุด dev** หลังไฟล์ override ได้รับอนุมัติ ห้ามใช้รูปนี้ (จะสร้าง api ใหม่โดยเปิด `ENABLE_TEST_CONTROLS` และเปิดพอร์ตทุกอินเทอร์เฟซ) ให้รันจากรากของ repo ด้วย `docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env <คำสั่ง>` ทุกคำสั่งในไฟล์นี้

```
cd docker
docker compose --env-file .env up -d
docker compose ps
```

- ลำดับเริ่มต้นเป็นไปเองตาม `depends_on` ที่รอสถานะ healthy: `db` → `mailpit` → `api` → `web` → `tls-proxy` (ตามไฟล์ compose ปัจจุบัน)
- รอจนคอลัมน์ STATUS ของ `db`, `mailpit`, `api`, `web` เป็น `healthy` (ใช้เวลาสักครู่ api มี `start_period` 10 วินาที)
- ตรวจสุขภาพตามเกณฑ์ของ profile (`health_check`):
  - api: `curl.exe -s -o NUL -w "%{http_code}" http://localhost:3000/auth/me` ต้องได้ **401 เท่านั้น** (ไม่มี route `/health`) · ได้ค่าอื่นถือว่าไม่ปกติ
  - web: `curl.exe -s -o NUL -w "%{http_code}" http://localhost:4173/` ต้องได้ **200**
- ถ้าบริการใดไม่ healthy: **หยุดและอย่าลบ volume** เก็บ log ตาม [profiles/mrr.md](../profiles/mrr.md) (หัวข้อเก็บ log) mask แล้วส่ง O1

## 3. ระหว่างใช้งาน — ห้ามทำ

- `docker compose down -v`, `docker volume rm ...`, `docker system prune --volumes` (ลบข้อมูลฐานข้อมูลถาวร ความเสี่ยง Critical)
- ตั้ง `ENABLE_TEST_CONTROLS=true` ในที่ไม่ใช่ชุด dev
- วางเนื้อหา `docker/.env` หรือ `DATABASE_URL` ที่มีรหัสผ่านลงในแชต/เอกสาร

## 4. ปิดระบบก่อนปิดเครื่อง

1. แจ้งผู้ใช้ให้ออกจากระบบก่อน และรอให้ไม่มีงานที่กำลังทำ (เวลาแจ้งล่วงหน้า `[TBD]`)
2. ถ้ามีการเปลี่ยนข้อมูลสำคัญตั้งแต่ backup ครั้งล่าสุด: ทำ backup ก่อน ตาม [backup-restore.md](backup-restore.md) (ร่างแล้ว ยังไม่เคยกู้คืนทดสอบ → ถือว่า **ยังไม่มี backup ที่ยืนยันแล้ว** บอกผู้ตัดสินก่อนปิด)
3. หยุด stack (ไม่ใช่ `down -v`):

```
cd docker
docker compose --env-file .env stop
docker compose --env-file .env ps -a
```

4. ตรวจสถานะ: `db` ต้องเป็น `Exited (0)` (ถ้าไม่ใช่ ให้หยุดและเรียกผู้ดูแล ห้ามปิดเครื่องทันที) · `api` และ `web` ไม่ออกด้วย 0 เป็นปกติ: ทดลองจริงได้ `api` = `Exited (137)` และ `web` = `Exited (1)` ส่วน `db`, `mailpit`, `tls-proxy` = 0 ([Explicit] 2026-12-03) ดังนั้นเกณฑ์ปลอดภัยคือดูที่ `db` เท่านั้น · ควรให้ทีมพัฒนาตรวจว่า api/web จัดการสัญญาณปิดระบบอย่างสะอาดหรือไม่ (ไม่ขวางการใช้ runbook)
5. ปิด Docker Desktop แล้วค่อยปิดเครื่อง
6. ข้อสังเกต: เวลารอก่อนบังคับหยุดของ container ตามค่าเริ่มต้นสั้น (10 วินาที) ถ้าฐานข้อมูลใหญ่อาจไม่พอ ให้พิจารณาเพิ่ม `stop_grace_period` ให้ `db` ในไฟล์ override `[Recommended]` (ค่าที่เหมาะสมต้องวัดจากขนาดข้อมูลจริง `[TBD]`)

## 5. เมื่อเครื่องดับหรือถูกปิดโดยไม่ได้หยุด stack ก่อน

1. เปิดตามหัวข้อ 2 ตามปกติ
2. ดู log ของ `db`: `docker compose --env-file .env logs --no-color db` · ทดลองจริง 2026-12-03 (container ทั้งชุดค้างสถานะ `Exited (255)` หลังเครื่องดับ): log ของ `db` แสดง "was not properly shut down; automatic recovery in progress" → "redo done" → "database system is ready to accept connections" และข้อมูลครบ ([Explicit] สำหรับกรณีที่ไม่มีงานเขียนค้างจำนวนมาก)
3. ถ้าไม่เห็นว่าพร้อมรับการเชื่อมต่อ: **หยุด ไม่ลบ volume** เก็บ log (mask แล้ว) ส่ง O1 และเรียกผู้ดูแล
4. หลังเปิดสำเร็จ ให้ตรวจข้อมูลล่าสุดที่ผู้ใช้เพิ่งทำก่อนเครื่องดับว่ายังอยู่หรือไม่ แล้วบันทึกเหตุ (ถ้าเข้าเกณฑ์ incident ตาม `incident_severity_table` ซึ่งยัง `[TBD]`)

## 6. สิ่งที่ยังไม่ตัดสิน (ส่งต่อ PO)

| เรื่อง | สถานะ |
|---|---|
| เวลาให้บริการ (เปิดช่วงไหน) | [TBD] |
| NFR-mrr-004 (Uptime 99.9%) ใช้กับเครื่องที่ไม่ได้เปิดตลอดอย่างไร | ตัดสินแล้ว (เจ้าของงานแจ้ง 2026-12-03, PO ยืนยันตามที่แจ้ง): วัดเฉพาะ **08:00–18:00 น. วันทำการ** นอกช่วงไม่นับ · ข้อความ NFR ใน wiki ยังเขียน 24 ชั่วโมง (ใช้นิยามของ ops เป็นหลัก) · วันทำการ = จันทร์–ศุกร์ (ยืนยันแล้ว) · การบำรุงรักษาตามแผนในช่วงให้บริการ **ไม่นับ** · "ตามแผน" = แจ้งล่วงหน้า 7 วัน · วันหยุดนักขัตฤกษ์และผู้อนุมัติการบำรุงรักษา `[TBD]` · เจ้าของงานเลือกให้แก้ข้อความ NFR ใน wiki ให้ตรงนี้ (รอคนรัน `/req:change`) |
| **ผลต่อการเปิดเครื่อง** | เวลา 08:00 คือเส้นที่ระบบต้องพร้อม: ถ้ามีคนล็อกอินเปิด Docker Desktop หลัง 08:00 ช่วงที่ยังไม่ขึ้นนับเป็น downtime ควรกำหนดคนและเวลาเปิดก่อน 08:00 (ใช้เวลาประมาณ 1 นาทีหลัง Docker Desktop พร้อม ตามผลทดลอง) และปิดหลัง 18:00 เท่านั้น `[Recommended]` · ตั้ง `AutoStart` แล้ว แต่ต้องมีคนล็อกอินก่อน |
| ปลายทาง backup | `mrr-db-backups` บนดิสก์ C: (เจ้าของงานกำหนด) · ดู [backup-restore.md](backup-restore.md) |
| เปิดอัตโนมัติหลังล็อกอินหรือให้คนเปิดเอง | เจ้าของงานสั่งเปิด: ตั้ง `AutoStart` = True แล้ว 2026-12-03 (ไฟล์ตั้งค่าเดิมสำรองเป็น `settings-store.json.bak-before-autostart`) · **ยังไม่ยืนยันด้วยการรีบูตจริง** และต้องล็อกอิน Windows ก่อน (ไม่ใช่ตอนบูต) |
| ผู้ดูแลเมื่อเกิดเหตุนอกเวลางาน | IT Admin ชื่อ IT_Adisorn (เจ้าของงานแจ้ง 2026-12-03) ช่องทางติดต่อ `[TBD]` |

## 7. ผลทดลองรันจริง (2026-12-03, AI รันตามคำสั่งเจ้าของงาน)

| ขั้น | ผล |
|---|---|
| `config -q` ด้วยไฟล์ override | ผ่าน (exit 0) |
| เปิด (`up -d`) ด้วยไฟล์ override | ทุก service ขึ้น `healthy`, `restart: unless-stopped`, log 10m × 5 ไฟล์, api และ mailpit ผูก 127.0.0.1 |
| เกณฑ์ health | api `/auth/me` = 401, web `/` = 200, TLS 4443 = 200 |
| `/__test/clock` (ต้องปิดนอก dev) | 404 ใน override |
| กู้ตัวเองหลังเครื่องดับ | สำเร็จ ข้อมูลครบ (bookings 1,982 แถวก่อนและหลัง) |
| ปิด (`stop`) | ใช้เวลา ~5 วินาที `db` = Exited (0) |
| เปิดซ้ำ | ไม่มีข้อความ recovery ข้อมูลครบ |

| ปิดระหว่างงานเขียนหนัก (ฐานทดลอง `rehearse_load` เขียนต่อเนื่องแล้ว `stop` กลางทาง) | `db` = Exited (0), เปิดซ้ำไม่มีข้อความ recovery, แถวที่ commit ครบต่อเนื่องไม่มีช่องว่าง (12,478 แถว max = count) · ฐาน `mrr` จริงไม่เปลี่ยน |

| ฆ่า db กะทันหัน (`docker kill -s KILL`) ระหว่างงานเขียนหนักบนฐานทดลอง | db ออก 137 · ภายใน ~12 วินาที **restart policy ไม่ได้เปิดกลับให้เอง** (ต้องรัน `up -d`) · หลังเปิด log แสดง "not properly shut down; automatic recovery" → "ready to accept connections" · แถวที่ commit ไม่มีช่องว่าง (5,698 แถว max = count) · `mrr` จริงไม่เปลี่ยน |
| restart Docker Desktop (`docker desktop restart`) ขณะ stack รันอยู่ | db ปิดแบบสะอาด ("database system is shut down") แล้วทุก container **ขึ้นกลับเองด้วย `unless-stopped`** healthy ข้อมูลครบ (1,982 แถว) |
| ตั้งค่า Docker Desktop `AutoStart` (เปิดเมื่อล็อกอิน) | **`False` ตอนทดลอง** (อ่านจาก `%APPDATA%\Docker\settings-store.json`) ภายหลังเจ้าของงานสั่งเปิดและตั้งเป็น `True` แล้ว (หัวข้อ 6) · ก่อนเปิด หลังรีบูตเครื่อง Docker Desktop จึงไม่เริ่มเอง และ stack ไม่ขึ้นจนกว่าคนจะเปิด Docker Desktop · restart policy ช่วยได้เฉพาะหลัง Docker Desktop ทำงานอยู่แล้ว |

ไม่ได้ทดลอง: **รีบูตเครื่องจริง** (จะตัด session นี้ และเป็นการปิดเครื่องของผู้ใช้โดยไม่ได้ขออนุญาต) และการตัดไฟจริง (`docker kill` จำลองได้เฉพาะ container ตาย ไม่ใช่ทั้งโฮสต์ดับ จึงไม่ครอบคลุมกรณีดิสก์เขียนไม่ครบจากไฟฟ้าดับ)
