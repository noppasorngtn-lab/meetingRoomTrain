# Runbook: HTTPS บน localhost ของ mrr (certificate ภายในของ Caddy)

> **สถานะ: ร่างโดย AI `[Recommended]` ยังไม่มีผู้ยืนยัน** · host คือ `localhost` ตามที่เจ้าของงานเลือก (2026-12-03) · hostname จริงและ certificate จริงยัง `[TBD]` (Open Item 7 ใน [profiles/mrr.md](../profiles/mrr.md)) · **ทุกคำสั่งคนเป็นผู้รัน** · ไฟล์ตั้งค่าคือ `docker/Caddyfile.prod` ที่ override ติดตั้งให้

## 1. ทางเข้า

| ทางเข้า | ใช้ทำอะไร | หมายเหตุ |
|---|---|---|
| `https://localhost:4443` | ทางเข้าหลักของชุดรันจริง (ผ่าน Caddy) | certificate ออกโดย CA ภายในของ Caddy จึงมีคำเตือนในเบราว์เซอร์จนกว่าจะเชื่อถือ CA |
| `http://localhost:4173` | หน้าเว็บแบบไม่เข้ารหัส | ยังเปิดอยู่ เพราะ `APP_BASE_URL` ของ api ชี้มาที่นี่ (ลิงก์ในอีเมลเข้าสู่ระบบเป็น `http://localhost:4173/...`) และชุดทดสอบ E2E ใช้ |
| `http://localhost:3000`, `http://localhost:8025` | api และ UI ของ mailpit | ผูกกับเครื่องนี้เท่านั้น (ไฟล์ override) |

> ผลคือ **HTTPS ของชุดนี้ครอบคลุมเฉพาะทางเข้า 4443** ส่วนลิงก์ในอีเมลยังเป็น http ถ้าต้องการให้ลิงก์เป็น https ต้องเปลี่ยน `APP_BASE_URL` เป็น `https://localhost:4443` (ต้องรู้ผลต่อ E2E ก่อน ผมไม่ได้เปลี่ยน `[TBD]`) NFR-mrr-003 ("เข้ารหัสผ่าน HTTPS") จึงต้องให้ผู้รีวิวตัดสินว่าพอหรือไม่ ผมไม่ตัดสินแทน

## 2. ทำไมเบราว์เซอร์เตือน และจะทำอย่างไร

CA ของ Caddy สร้างขึ้นเองบนเครื่องนี้ (เก็บใน volume `caddy-data`) เบราว์เซอร์ไม่รู้จักจึงเตือนว่าไม่ปลอดภัย ตัวเลือก:

1. **กดยอมรับในเบราว์เซอร์ทุกครั้ง** (ไม่ต้องตั้งค่าอะไร เหมาะกับการทดสอบ)
2. **เชื่อถือ CA ของ Caddy บนเครื่องนี้** (คนเป็นผู้ตัดสินและทำเอง เพราะเป็นการเพิ่ม root CA ในเครื่อง) ถ้าเลือก ให้คัดลอกเฉพาะใบรับรอง **public** `root.crt` ออกมา:

```
cd docker
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env cp tls-proxy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt
```

แล้วนำเข้าเป็น "Trusted Root Certification Authorities" ของผู้ใช้ปัจจุบันผ่าน Windows (ดับเบิลคลิกไฟล์ → Install Certificate) `[Inferred]` ยังไม่ได้ทดลอง

> **ห้ามคัดลอก `root.key` หรือ `intermediate.key`** (อยู่ในโฟลเดอร์เดียวกัน) ใครมีไฟล์นี้ออกใบรับรองที่เครื่องนี้เชื่อถือได้ · ห้ามเอา `caddy-root.crt` ไปติดตั้งบนเครื่องอื่นโดยไม่ตกลงกัน เพราะ CA ผูกกับ volume ของเครื่องนี้ และถ้าลบ `caddy-data` CA จะถูกสร้างใหม่ ใบที่เคยเชื่อถือไว้จะใช้ไม่ได้ (volume `caddy-data` จึงเป็นของที่ไม่ควรลบ)

## 3. สิ่งที่ตั้งใจไม่ทำ

| เรื่อง | เหตุผล |
|---|---|
| HSTS | เบราว์เซอร์ใช้ HSTS กับทั้งชื่อ `localhost` โดยไม่สนพอร์ต จะบังคับ https กับหน้า dev ที่ `:4173` และ `:3000` ทำให้ชุดทดสอบ E2E พัง |
| Content-Security-Policy | ต้องทดสอบกับหน้าจริงก่อน ยังเป็น `[TBD]` |
| เปิดให้เครื่องอื่นเข้า | `localhost` ชี้ที่เครื่องตัวเอง ต้องมีชื่อเครื่องที่ IT Admin กำหนดและ certificate ที่เครื่องอื่นเชื่อถือก่อน (Open Item 7) |

## 4. ผลทดลองรันจริง (2026-12-03)

| ตรวจ | ผล |
|---|---|
| `caddy validate` กับ image `caddy:2.8.4-alpine` | Valid configuration |
| เปิดทั้ง stack ด้วย override | ทุก service ขึ้น, `https://localhost:4443/` ตอบ 200 |
| header ตอบกลับ | มี `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` · ไม่มี `Server` · ไม่มี HSTS |
| บีบอัด | ไฟล์ `.js` ตอบ `Content-Encoding: gzip` |
| HTTP ตรงไปพอร์ต 4443 | 400 ไม่มีเนื้อหาแอป (เหมือนไฟล์ dev) |
| admin API `:2019` | ปฏิเสธการเชื่อมต่อภายใน container (`admin off`) |
| access log | JSON ต่อคำขอ มี `request_id` และ `path` ไม่มี `uri` (ไม่มี query string) · ส่ง `?token=SECRETTOKEN456` และ cookie `SECRETCOOKIE123` ทดสอบแล้ว **ไม่พบทั้งสองค่าใน log** (cookie แสดงเป็น `REDACTED`) |
| พอร์ต dev `:3000`, `:4173` | ยังตอบ 401 และ 200 ตามเดิม |

ไม่ได้ทดลอง: เปิดผ่านเบราว์เซอร์จริงและกดยอมรับ/เชื่อถือ CA, โหลดหน้าทั้งหมดหลัง Caddy ใหม่ (ทดสอบเฉพาะหน้าแรกและ asset หนึ่งไฟล์), E2E suite กับ `:4443`
