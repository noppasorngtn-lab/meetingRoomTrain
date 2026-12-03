# Runbook: backup และกู้คืนฐานข้อมูล mrr (PostgreSQL ใน Docker)

> **สถานะ: ร่างโดย AI `[Recommended]` ยังไม่มีผู้ยืนยัน และ ยังไม่เคยทดลองรัน** · ผู้ review ต้องเป็นคนที่ไม่ใช่ผู้เขียน · **ทุกคำสั่งคนเป็นผู้รัน AI ไม่รันบนเครื่องจริง** · ตาม [ตารางความพร้อมใน profile](../profiles/mrr.md) ข้อ backup ยังเป็น `No (เบื้องต้น)` จนกว่าจะมีหลักฐานว่าเคยกู้คืนจริง (ผู้ยืนยันเป็นคน ไม่ใช่ AI)
>
> ค่าที่ยังไม่มีคำตอบ: ปลายทางเก็บไฟล์ backup = `[TBD]` · ระยะเวลาเก็บ = `[TBD]` · ความถี่ = `[TBD]` (ข้อเสนอ: ทำก่อนปิดเครื่องทุกครั้งตาม [start-stop.md](start-stop.md) `[Recommended]`) · ผู้ดูแล = `[TBD]`

## 0. ข้อมูลจริงจาก compose (ตรวจแล้ว)

| รายการ | ค่า | แท็ก |
|---|---|---|
| service ฐานข้อมูล | `db` (image `postgres:16.4-alpine`) | [Explicit] |
| ชื่อฐานข้อมูล / ผู้ใช้ | `mrr` / `mrr` | [Explicit] |
| ที่เก็บข้อมูล | named volume `db-data` | [Explicit] |
| รหัสผ่าน | อยู่ใน `docker/.env` เท่านั้น ห้ามพิมพ์หรือวางที่ใด | [Explicit] |

## 1. กติกาของไฟล์ backup

- ไฟล์ dump มีข้อมูลจริงของผู้ใช้ (อีเมล ฯลฯ) ถือเป็นข้อมูลอ่อนไหว: **เก็บนอก repo**, ห้าม commit, ห้ามส่งให้ AI หรือวางในแชต
- ตั้งชื่อ `mrr-YYYYMMDD-HHMM.dump` และเก็บที่ปลายทาง `[TBD]` (ควรเป็นคนละดิสก์กับเครื่องที่รัน `[Recommended]` เพราะ volume กับ dump บนดิสก์เดียวกันไม่ป้องกันดิสก์เสีย)
- ไฟล์ที่ยังไม่เคยกู้คืนทดสอบ ถือว่ายังไม่ใช่ backup ที่เชื่อถือได้

## 2. ทำ backup (ขณะระบบเปิด)

> **รันใน Git Bash หรือ cmd เท่านั้น ห้ามใช้ PowerShell:** เครื่องหมาย `>` และ `<` ใน PowerShell 5.1 แปลงข้อมูลใหม่ ทำให้ไฟล์ dump เสียทั้งที่ไม่มี error และ `<` ใช้ไม่ได้ · และเมื่อไฟล์ override ได้รับอนุมัติ ให้ใช้รูป `docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env ...` จากรากของ repo แทนคำสั่งสั้นด้านล่างทุกคำสั่ง (คำสั่งสั้นเป็นของชุด dev)

ใช้ `pg_dump` รูปแบบ custom (บีบอัดและกู้เลือกตารางได้) รันจากโฟลเดอร์ `docker` โดยคนเป็นผู้รัน:

```
cd docker
docker compose --env-file .env exec -T db pg_dump -U mrr -d mrr -Fc > ../mrr-YYYYMMDD-HHMM.dump
```

- ไม่ต้องใส่รหัสผ่านในคำสั่ง (ใช้การเชื่อมต่อภายใน container) `[Inferred]` ถ้าถามรหัสผ่านให้หยุดและเรียกผู้ดูแล ห้ามพิมพ์รหัสผ่านลงข้อความ
- ย้ายไฟล์ไปปลายทาง `[TBD]` ทันที อย่าเก็บไว้ในโฟลเดอร์ repo (`../` ด้านบนคือโฟลเดอร์ราก repo ให้ย้ายออกหรือให้แน่ใจว่าไม่ถูก git ติดตาม)
- ตรวจเบื้องต้น: ไฟล์ต้องไม่ว่างและอ่านรายการได้ — `docker compose --env-file .env exec -T db pg_restore -l < ../mrr-YYYYMMDD-HHMM.dump` ต้องแสดงรายการตาราง ไม่ error `[Inferred]`

## 3. กู้คืนทดสอบ (ต้องทำอย่างน้อยหนึ่งครั้งก่อนเรียกว่ามี backup) — ห้ามทับข้อมูลจริง

ทดสอบในฐานข้อมูลใหม่ชื่ออื่น ไม่แตะ `mrr`:

```
cd docker
docker compose --env-file .env exec -T db createdb -U mrr mrr_restore_test
docker compose --env-file .env exec -T db pg_restore -U mrr -d mrr_restore_test --no-owner < ../mrr-YYYYMMDD-HHMM.dump
docker compose --env-file .env exec -T db psql -U mrr -d mrr_restore_test -c "\dt"
```

1. เทียบจำนวนแถวของตารางสำคัญกับฐานจริงอย่างน้อย 2–3 ตาราง (รายชื่อตารางที่ใช้เทียบ `[TBD]` ให้ผู้ดูแลระบุ)
2. เมื่อเทียบเสร็จ ลบฐานทดสอบ **เฉพาะ `mrr_restore_test`**: `docker compose --env-file .env exec -T db dropdb -U mrr mrr_restore_test` (ตรวจชื่อซ้ำก่อนกด Enter)
3. บันทึกผล: วันที่, ไฟล์ที่ใช้, ผลเทียบ, ผู้ทำ, ผู้ยืนยัน — บันทึกใน `[TBD]` (ที่เก็บบันทึก) แล้วให้ผู้ยืนยันอัปเดตตารางความพร้อมใน profile เอง

## 4. กู้คืนจริง (ฐานข้อมูลเสียหายหรือข้อมูลหาย) — เสี่ยง Critical ต้องมีผู้อนุมัติ

> ขั้นนี้ **ทับข้อมูลปัจจุบัน** ต้องได้รับอนุมัติจากผู้ตัดสิน (`[TBD]` ตาม Open Items) ก่อนทุกครั้ง AI ร่างขั้นตอนได้แต่ไม่สั่งรัน

1. หยุดรับงาน: `docker compose --env-file .env stop api web tls-proxy` (ให้ `db` ยังรันอยู่)
2. **สำรองสภาพปัจจุบันก่อนทับ** ตามหัวข้อ 2 เก็บเป็นไฟล์แยก (แม้จะเสียหาย อาจเป็นหลักฐานหรือกู้บางส่วนได้)
3. กู้คืนจากไฟล์ที่เลือก ลงฐานใหม่ก่อน แล้วค่อยสลับ (ปลอดภัยกว่าการทับตรงๆ):
   - สร้าง `mrr_restore` → `pg_restore` ลงฐานนั้น → ตรวจผล → ผู้อนุมัติยืนยัน → เปลี่ยนชื่อฐานเดิมเป็น `mrr_old_YYYYMMDD` และ `mrr_restore` เป็น `mrr` (ต้องไม่มีการเชื่อมต่ออยู่) `[Inferred]` ขั้นเปลี่ยนชื่อยังไม่ได้ทดลอง ให้ผู้ดูแลที่รู้ PostgreSQL ตรวจ
4. เปิด api/web/tls-proxy กลับ ตรวจสุขภาพตาม [start-stop.md](start-stop.md)
5. เก็บ `mrr_old_YYYYMMDD` ไว้จนผู้ตัดสินสั่งลบ (ห้ามลบเอง)

## 5. ห้ามทำ

- `docker compose down -v`, `docker volume rm db-data`, `docker system prune --volumes`
- กู้คืนทับ `mrr` โดยไม่ได้ backup สภาพปัจจุบันและไม่มีผู้อนุมัติ
- commit หรือส่งไฟล์ `.dump` ให้ AI

## 6. สิ่งที่ยังไม่ตัดสิน (ส่งต่อ PO / ผู้ดูแล)

| เรื่อง | สถานะ |
|---|---|
| ปลายทาง ระยะเวลาเก็บ และความถี่ของ backup | [TBD] |
| ผู้ทำ backup / ผู้ยืนยันการกู้คืน / ผู้อนุมัติกู้คืนจริง | [TBD] |
| ข้อมูลใน `caddy-data` (certificate ภายใน) ต้อง backup หรือไม่ | [TBD] — ตอนนี้ใช้ `tls internal` สร้างใหม่ได้ `[Inferred]` |
| ขั้นตอนทั้งหมดในไฟล์นี้ | ยังไม่เคยรันจริง `[Inferred]` |
