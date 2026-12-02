# รายงาน T1 — สร้าง Test Case (E2E) · REQ-mrr-001 ถึง 005

วันที่: 2026-11-17 (อัปเดตรอบ 2026-11-18 เพิ่ม EX-106–110 และรอบ 2 เพิ่ม EX-111–122 ตาม CHG-mrr-003) · Test Level: E2E · ขอบเขต: ทั้ง 5 REQ (28 BR ที่ใช้อยู่ · 128 EX) · ใช้ template T1 ของ [qa-playbook.md](qa-playbook.md)

ไฟล์ที่เกี่ยวข้อง: [t1-test-cases.csv](t1-test-cases.csv) (นำเข้า Excel/Test Management ได้) · สร้างโดย [t1-generate.py](t1-generate.py) (`python docs/qa/t1-generate.py`)

> **รอบ 2 (EX-111–122, CHG-mrr-003): เคสใหม่ 11 เคส (EX-119 ผูกเข้ากับ TC-BKG-UI006-104 ตามคำตัดสิน QA) · ~~ยังไม่ผ่าน QA review~~ **QA review ผ่าน — QA_Noppasorn 2026-11-18 · ยืนยันอีกครั้ง 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน · GAP-06 ของ T2 2026-11-27)** · เขียนสคริปต์แล้ว 11 เคส (`t1-round2.spec.ts`; TC-NTF-JOB-110 เป็น test.fixme) · หลัง Dev แก้ตาม v2 และเจ้าของตอบเรื่องถ้อยคำ (2026-11-18): ผ่าน 10 · ล้ม 0 · ข้าม 1 (ดู §B6 · EX-118/120/122 ต้องให้ req แก้ถ้อยคำข้อความ — OQ-T1-16)** (~~ไม่นับใน 'review เสร็จ' ด้านล่าง~~ review แล้ว ดูข้างต้น) · BR-mrr-007/017/020 เป็น @v2 — เคสเดิมที่ EX ผูกทั้ง v1+v2 ถูกอัปเดตช่อง Requirement ID เป็น v2 (ถ้อยคำ Expected ของเคสเดิมไม่เปลี่ยน — ตรวจซ้ำว่ายังตรงกับ EX-019–022, 054–057, 066–067 ปัจจุบัน)
>
> **สถานะรอบ 1: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-18 · ขอบเขต: ทุกเคส (CSV 101 เคส + §B3 ออกจากระบบ + §B4 อุปกรณ์เสริม)** — Tag ในคอลัมน์ยังเป็น AI-generated เพราะบอกที่มาของเคส ไม่ใช่สถานะ review · เขียนสคริปต์ Playwright ครบและรันกับระบบจริงแล้ว (เฉพาะเคสรอบ 1 · ข้อ 0) · ผลรันผ่านไม่ใช่การ review เคส · §B3/B4 เป็นเคส [Recommended] นอก BR (B3 PO รับแล้ว: OQ-T1-10)
>
> **review ซ้ำ TC-RMM-UI013-108/109 (EX-031/032): เสร็จแล้ว 2026-11-18** (QA แจ้ง) — Expected ถูกแก้ให้ตรง wiki v2 หลังรอบ review ที่ปิดไป (REQ-mrr-003 ซิงก์เป็น v2 แล้ว 2026-11-18 · commit e01d23c · คำขอ: [req-request-sync-req003-ex031-032-2026-11-18.md](req-request-sync-req003-ex031-032-2026-11-18.md)) · ผลการ review (ผ่าน/แก้) ไม่ได้ระบุมา — ไม่บันทึกเป็นผลลัพธ์
> **รอบ 4 (EX-125–127, CHG-mrr-004 · BR-mrr-006@v2 อันดับเท่ากัน 1,1,3): เคสใหม่ 4 เคส (111–114) · **QA review เสร็จ (completed) โดย QA_Noppasorn 2026-11-20 ดู §B7** · เขียนสคริปต์แล้วทั้ง 4 (`t1-reports.spec.ts` + fixture ใน `support/report-fixture.ts`, ห้อง E2E Rpt F/G/H ใน `support/accounts.ts`) **รันกับระบบจริงแล้ว 2026-11-19 (Chromium · Docker stack mrr): ผ่าน 3/3 · ทั้งไฟล์ t1-reports.spec.ts 12/12** — พิสูจน์ว่า assertion จับผิดได้: ตั้งให้ห้อง D คาดหวังอันดับ 2 แล้วล้ม (Received 3) · ยังไม่ผ่าน QA review · ผูก EX-125–127 ใน e2e-ex-map.json แล้ว · ค่าที่ใช้ใน EX รันจาก CALC-mrr-001@v1.mjs แล้ว**
>
## 0. สรุป

- EX ทั้งหมด **128** รายการ · มีสคริปต์แล้ว **9** (ไม่สร้างซ้ำ) · คลุมบางส่วน **1** · **เคสใหม่ 118**
- Automation (จัดตอนออกแบบเคส 2026-11-17: Yes 19 · Partial 65 · No 34) — **ปรับเมื่อ 2026-11-25 ตามที่ผู้ใช้สั่ง: 34 แถวที่เดิม No เป็น Yes** เพราะมีสคริปต์และผ่านใน `test/results.json` ทุกแถว · ปัจจุบันใน CSV: **Yes 75** · **Partial 65** (ต้องเตรียมข้อมูล §C) · **No 0** (Yes 75 รวมเคสที่เพิ่มหลังออกแบบ) — กลไกที่ขาด (ผู้ใช้หลายบทบาท นาฬิกา งานตามเวลา อีเมลล่ม fixture รายงาน) ทำครบแล้ว ดู OQ-T1-01–03
- **เขียนสคริปต์แล้ว 118 จาก 118 เคส** (คอลัมน์ Script ใน CSV · อ่านจากชื่อเคสใน `test/e2e/*.spec.ts` · TC-AUD-UI010-107/108 ตั้งชื่อจาก loop จึงใช้ mapping ใน t1-generate.py)
- **ผลรัน 2026-11-18** (Chromium · ระบบจริงบน Docker · suite เต็ม): 145 ผ่าน · 1 ข้าม (NFR-005 อุปกรณ์สัมผัสบนเดสก์ท็อป ข้ามโดยออกแบบ) · 0 ล้ม · รัน 2 รอบติด ผลเหมือนกัน · ตัวเลขนี้รวมเคสเดิมนอก T1 ด้วย ไม่ใช่เฉพาะเคสในไฟล์นี้
- Priority: Critical 35 · High 42 · Medium 41 · Low 0 — ตาม §3.3 ของ playbook ซึ่งเป็น [Recommended] รอ PO ยืนยัน
- Data Source: เคสใหม่ทั้งหมดออกแบบเป็น `real` (คุยกับ API/DB จริง) — ไม่มีเคส stub ใหม่ เพราะ stub พิสูจน์ได้แค่หน้าจอ ไม่ใช่กฎ
- **ข้อควรระวัง:** ผู้ใช้ 9 บัญชี ห้อง E2E นาฬิกาฝั่งเซิร์ฟเวอร์ งานตามเวลา และการหยุด mailpit พร้อมแล้ว (global-setup.ts, support/*) · สิ่งอำนวยความสะดวกใน dev พร้อมแล้ว 2 รายการ (E2E Projector, E2E Whiteboard) มีเคสใช้แล้ว §B4 · เคสที่รอ EX จาก req (OQ-T1-11, 12) · เคสออกจากระบบ §B3 มีสคริปต์แล้ว (t1-logout.spec.ts) แต่ AC-112 พิสูจน์ที่ชั้น [stub] เท่านั้น · มี 8 เคส [stub] เดิมนอก T1 (booking.spec.ts, nfr-005) ซึ่งไม่ใช่เคสใหม่

## A) Test Condition

| Condition ID | Condition | Source (BR / EX) |
|---|---|---|
| TCND-001-01 | ช่วงเวลาที่จบเท่ากับเริ่มของอีกรายการ ไม่ทับ (ขอบ [start,end)) | BR-mrr-001 · EX-mrr-001 |
| TCND-001-02 | ทับกัน 1 นาที ต้องปฏิเสธ | BR-mrr-001 · EX-mrr-002 |
| TCND-001-03 | การจอง PENDING_APPROVAL กันช่วงเวลา | BR-mrr-001 · EX-mrr-003 |
| TCND-001-04 | การจองที่ถูกยกเลิกไม่กันช่วงเวลา | BR-mrr-001 · EX-mrr-004 |
| TCND-001-05 | ค้นหาห้องว่าง: แสดงเฉพาะห้องที่ความจุพอ ไม่ถูกจองทับ · ไม่พบห้องแสดงข้อความแนะนำ | BR-mrr-001 · EX-mrr-106, 107 |
| TCND-001-06 | ค้นหาห้องว่าง: การจองรออนุมัติกันช่วงเวลา · ห้องปิดปรับปรุงไม่แสดง | BR-mrr-001 · EX-mrr-108 |
| TCND-002-01 | หัวข้อ+ผู้เข้าร่วมครบ อุปกรณ์เสริมไม่บังคับ | BR-mrr-002 · EX-mrr-005 |
| TCND-002-02 | ขาดหัวข้อ | BR-mrr-002 · EX-mrr-006 |
| TCND-002-03 | ขาดผู้เข้าร่วม | BR-mrr-002 · EX-mrr-007 |
| TCND-002-04 | เลือกอุปกรณ์เสริม 1 รายการ → การจองบันทึกอุปกรณ์นั้น | BR-mrr-002 · EX-mrr-119 |
| TCND-003-01 | แก้ไข/ยกเลิกของตัวเอง | BR-mrr-003 · EX-mrr-008, 009 |
| TCND-003-02 | แก้ไข/ยกเลิกของผู้อื่น (ยิงตรง) ต้องปฏิเสธ | BR-mrr-003 · EX-mrr-010 |
| TCND-003-03 | หน้าการจองของฉันแสดงเฉพาะของตัวเอง | BR-mrr-003 · EX-mrr-011 |
| TCND-004-01 | ห้องต้องอนุมัติ → PENDING_APPROVAL → CONFIRMED | BR-mrr-004 · EX-mrr-012, 013 |
| TCND-004-02 | ผู้จองอนุมัติเองไม่ได้ | BR-mrr-004 · EX-mrr-014 |
| TCND-004-03 | ห้องไม่ต้องอนุมัติ → CONFIRMED ทันที | BR-mrr-004 · EX-mrr-001 |
| TCND-005-01 | เพิ่ม/แก้/ปิดปรับปรุงห้อง โดย RA | BR-mrr-005 · EX-mrr-015, 016 |
| TCND-005-02 | General User / System Administrator ทำไม่ได้ | BR-mrr-005 · EX-mrr-017, 018, 090 |
| TCND-005-03 | ลบห้อง = ARCHIVED ไม่แสดงในค้นหา/จอง โดย RA | BR-mrr-005 · EX-mrr-109 |
| TCND-005-04 | ผู้ที่ไม่ใช่ RA ลบห้องไม่ได้ ห้องไม่เปลี่ยน | BR-mrr-005 · EX-mrr-110 |
| TCND-006-01 | อัตราการใช้งาน = นาทีที่จองใช้ได้ ÷ นาทีทำการ × 100 ปัด round half up 2 ตำแหน่ง | BR-mrr-006 · EX-mrr-084 |
| TCND-006-02 | ขอบเขตชั่วโมงทำการ (หลัง 18:00 / เสาร์ไม่นับ) | BR-mrr-006 · EX-mrr-085 |
| TCND-006-03 | ตัวหารหักช่วงปิดปรับปรุง | BR-mrr-006 · EX-mrr-086 |
| TCND-006-04 | ตัวหาร 0 แสดง '—' ไม่จัดอันดับ | BR-mrr-006 · EX-mrr-087 |
| TCND-007-01 | จองสำเร็จ → Email ถึงผู้จองเท่านั้น | BR-mrr-007 · EX-mrr-019 |
| TCND-007-02 | ใกล้เริ่ม/เปลี่ยนเวลา → ถึงผู้จองและผู้เข้าร่วมทุกคน | BR-mrr-007 · EX-mrr-020, 021 |
| TCND-007-03 | แก้เฉพาะหัวข้อไม่ส่ง Email | BR-mrr-007 · EX-mrr-022 |
| TCND-007-04 | การจองรออนุมัติยังไม่ส่ง 'จองสำเร็จ' (กฎ v2) | BR-mrr-007 · EX-mrr-114 |
| TCND-007-05 | อนุมัติ → Email 'อนุมัติแล้ว' ถึงผู้จองเท่านั้น (กฎ v2) | BR-mrr-007 · EX-mrr-115 |
| TCND-007-06 | ยกเลิก (ผู้จอง/RA) → Email 'ยกเลิกการจอง' ถึงผู้จองและผู้เข้าร่วมทุกคน (กฎ v2) | BR-mrr-007 · EX-mrr-116, 117 |
| TCND-007-07 | ปฏิเสธ → Email 'ปฏิเสธการจอง' ถึงผู้จองและผู้เข้าร่วมทุกคน (กฎ v2) | BR-mrr-007 · EX-mrr-118 |
| TCND-008-01 | เตือน 15 นาทีก่อนเริ่ม ขอบ 09:44/09:45 | BR-mrr-008 · EX-mrr-020, 023 |
| TCND-008-02 | จองเมื่อเหลือ < 15 นาที เตือนทันที | BR-mrr-008 · EX-mrr-024 |
| TCND-008-03 | PENDING_APPROVAL ไม่เตือน | BR-mrr-008 · EX-mrr-025 |
| TCND-009-01 | ก่อนเริ่ม/ที่เริ่มพอดี ผู้จองยกเลิกเอง | BR-mrr-009 · EX-mrr-026, 027 |
| TCND-009-02 | RA ยกเลิกแทน ต้องมีเหตุผล | BR-mrr-009 · EX-mrr-028, 029 |
| TCND-009-03 | System Administrator ไม่มีปุ่มแก้/ยกเลิกแทน | BR-mrr-009 · EX-mrr-088 |
| TCND-010-01 | ห้องแก้เป็นต้องอนุมัติ → การจองที่ยังไม่เริ่มกลับเป็นรออนุมัติ | BR-mrr-010@v2 · EX-mrr-078 |
| TCND-010-02 | ห้องแก้เป็นไม่ต้องอนุมัติ → ใช้ได้ทันที | BR-mrr-010@v2 · EX-mrr-079 |
| TCND-010-03 | เริ่มพอดีเวลาที่แก้ นับว่าเริ่มแล้ว | BR-mrr-010@v2 · EX-mrr-080 |
| TCND-010-04 | การจองหลังแก้ใช้ค่าตั้งใหม่ · นับเวลาที่กดยืนยัน | BR-mrr-010@v2 · EX-mrr-030, 033 |
| TCND-010-05 | ความจุไม่บังคับจำนวนผู้เข้าร่วม | BR-mrr-010@v2 · EX-mrr-034 |
| TCND-011-01 | เปลี่ยนผลอนุมัติ/ปฏิเสธ ต้องมีเหตุผล | BR-mrr-011 · EX-mrr-035, 036 |
| TCND-011-02 | ขอบเขต 1 นาทีก่อนเริ่ม / เริ่มแล้ว | BR-mrr-011 · EX-mrr-037, 038 |
| TCND-011-03 | System Administrator ไม่เห็นปุ่มเปลี่ยนผล | BR-mrr-011 · EX-mrr-089 |
| TCND-012-01 | ห้องปิดปรับปรุงรับจองใหม่ไม่ได้ การจองเดิมคงไว้ | BR-mrr-012 · EX-mrr-016, 081 |
| TCND-012-02 | แก้เวลาการจองนับเป็นจองใหม่ | BR-mrr-012 · EX-mrr-082 |
| TCND-012-03 | เปิดห้องกลับแล้วจองได้ | BR-mrr-012 · EX-mrr-083 |
| TCND-012-04 | ค้นหาห้องว่างไม่แสดงห้องปิดปรับปรุง | BR-mrr-012 · EX-mrr-106, 107, 108 |
| TCND-013-01 | ห้องกำหนดผู้อนุมัติ เฉพาะผู้นั้นอนุมัติได้ | BR-mrr-013 · EX-mrr-039, 040 |
| TCND-013-02 | ยังไม่กำหนด RA ทุกคนอนุมัติได้ | BR-mrr-013 · EX-mrr-041 |
| TCND-013-03 | กำหนดผู้อนุมัติทีหลังได้ | BR-mrr-013 · EX-mrr-042 |
| TCND-014-01 | หลังจบประชุม แก้ → สร้างคำขอแก้ ค่าเดิมคงไว้ | BR-mrr-014 · EX-mrr-043 |
| TCND-014-02 | ก่อนจบประชุม แก้มีผลทันที | BR-mrr-014 · EX-mrr-044 |
| TCND-014-03 | RA คนอื่นอนุมัติคำขอได้ · คนแก้อนุมัติเองไม่ได้ | BR-mrr-014 · EX-mrr-045, 046 |
| TCND-015-01 | ออกรายงานซ้ำ → ฉบับใหม่ ฉบับเดิมเก็บ | BR-mrr-015 · EX-mrr-047 |
| TCND-015-02 | แก้ฉบับที่ออกแล้วไม่ได้ | BR-mrr-015 · EX-mrr-048 |
| TCND-015-03 | ฉบับเดิมไม่เปลี่ยนตามข้อมูลที่แก้ภายหลัง | BR-mrr-015 · EX-mrr-049 |
| TCND-016-01 | PENDING_APPROVAL ที่ถึงเวลาเริ่ม → ยกเลิกอัตโนมัติ ขอบ 09:59/10:00 | BR-mrr-016 · EX-mrr-050, 051 |
| TCND-016-02 | ส่ง Email ไม่สำเร็จ → ยังไม่ยกเลิก รอรอบถัดไป | BR-mrr-016 · EX-mrr-052 |
| TCND-016-03 | RA อนุมัติได้ระหว่างค้าง | BR-mrr-016 · EX-mrr-053 |
| TCND-017-01 | การกระทำของ RA ถูกบันทึก ใคร·เมื่อไหร่·ทำอะไร·เหตุผล | BR-mrr-017 · EX-mrr-054, 055 |
| TCND-017-02 | การกระทำของผู้จองเอง/ที่ล้มเหลว ไม่บันทึก | BR-mrr-017 · EX-mrr-056, 057 |
| TCND-017-03 | ค่าช่อง 'การกระทำ' ปฏิเสธการจอง / ถอยผล / แก้แทนผู้จอง (กฎ v2) | BR-mrr-017 · EX-mrr-118, 120, 121, 122 |
| TCND-018-01 | RA และ System Administrator ดูร่องรอยได้ | BR-mrr-018 · EX-mrr-058, 059 |
| TCND-018-02 | ผู้จอง/ผู้ใช้อื่นดูไม่ได้ | BR-mrr-018 · EX-mrr-060, 061 |
| TCND-019-01 | ส่ง Email ไม่สำเร็จ → การกระทำล้มทันที ไม่สร้าง/ไม่เปลี่ยน | BR-mrr-019 · EX-mrr-062, 063, 064 |
| TCND-019-02 | การกระทำที่ไม่ส่ง Email ไม่ล้มตาม | BR-mrr-019 · EX-mrr-065 |
| TCND-019-03 | Email ปกติ → จองสำเร็จ ไม่มีข้อความล้ม | BR-mrr-019 · EX-mrr-113 |
| TCND-020-01 | งานเตือนส่งไม่สำเร็จ → บันทึกส่งไม่สำเร็จ ไม่ส่งซ้ำ | BR-mrr-020 · EX-mrr-066, 067 |
| TCND-020-02 | ส่งเตือนสำเร็จครบทุกคน → บันทึก 'ส่งสำเร็จ' | BR-mrr-020 · EX-mrr-111 |
| TCND-020-03 | ผู้รับบางคนล้ม → นับล้มทั้งการจอง ไม่แยกรายคน (กฎ v2) | BR-mrr-020 · EX-mrr-112 |
| TCND-021-01 | ผู้จอง/ผู้เข้าร่วมเห็นรายละเอียดในปฏิทิน | BR-mrr-021 · EX-mrr-068, 069 |
| TCND-021-02 | คนอื่นเห็นแค่ 'ไม่ว่าง' | BR-mrr-021 · EX-mrr-070, 071 |
| TCND-022-01 | RA ดูรายงานได้ | BR-mrr-022 · EX-mrr-072 |
| TCND-022-02 | System Administrator / General User ดูไม่ได้ | BR-mrr-022 · EX-mrr-073, 074 |
| TCND-023-01 | เตือนครั้งเดียวต่อการจอง | BR-mrr-023 · EX-mrr-075 |
| TCND-023-02 | งานรันซ้ำต้องข้าม | BR-mrr-023 · EX-mrr-076 |
| TCND-023-03 | Email ที่ส่งทันทีตอนจองนับเป็นครั้งเดียว | BR-mrr-023 · EX-mrr-077 |
| TCND-024-01 | ส่งรหัสไม่สำเร็จ → ล้มทันที ไม่มีคิวส่งซ้ำ | BR-mrr-024 · EX-mrr-092, 093 |
| TCND-024-02 | ขอใหม่หลังล้ม ไม่ถูกกันการขอซ้ำ | BR-mrr-024 · EX-mrr-094 |
| TCND-024-03 | ขอรหัสสำเร็จ ข้อความเป็นกลาง | BR-mrr-024 · EX-mrr-091 |
| TCND-025-01 | ขอซ้ำขณะรหัสยังใช้ได้ → error ไม่ออกรหัสใหม่ | BR-mrr-025 · EX-mrr-095 |
| TCND-025-02 | หมดอายุพอดี 10:00 ขอใหม่ได้ | BR-mrr-025 · EX-mrr-096 |
| TCND-025-03 | รหัสถูกใช้แล้วขอใหม่ได้ | BR-mrr-025 · EX-mrr-097 |
| TCND-026-01 | Email นอกรายชื่อ/บัญชีไม่ active ได้ข้อความเดียวกัน แต่ไม่ส่งรหัส | BR-mrr-026 · EX-mrr-098, 099 |
| TCND-026-02 | Email ในรายชื่อได้รหัส | BR-mrr-026 · EX-mrr-091 |
| TCND-027-01 | รหัส 6 หลักอายุ 10 นาที ขอบ 09:59/10:00 | BR-mrr-027 · EX-mrr-100, 101 |
| TCND-027-02 | รหัสกับ magic link ใช้ร่วมกันครั้งเดียว | BR-mrr-027 · EX-mrr-102, 103 |
| TCND-028-01 | รหัสผิด/หมดอายุ/ถูกใช้ ไม่สร้าง session | BR-mrr-028 · EX-mrr-101, 102, 104 |
| TCND-028-02 | กรอกผิดไม่ทำให้รหัสเสีย | BR-mrr-028 · EX-mrr-105 |

หมายเหตุ: BR-mrr-010@v1 ถูก @v2 แทน — ไม่แตก condition จาก v1 (ดู OQ-T1-06)

## B) Test Case

### B1. เคสที่มีสคริปต์แล้ว — ใช้ TC ID เดิม ไม่สร้างซ้ำ

| EX | TC เดิม | หมายเหตุ |
|---|---|---|
| EX-mrr-001 | TC-BKG-UI006-019 |  |
| EX-mrr-002 | TC-BKG-UI006-020 |  |
| EX-mrr-003 | TC-BKG-UI006-021 | ผู้จองคนเดียวกัน ยังไม่พิสูจน์ "ผู้ใช้อีกคน" |
| EX-mrr-005 | เคส #8, #10 (booking.spec.ts) |  |
| EX-mrr-006 | TC-BKG-UI006-023 |  |
| EX-mrr-007 | TC-BKG-UI006-024 |  |
| EX-mrr-012 | TC-BKG-UI006-210 | เดิมใช้ -025 · เปลี่ยนตาม H-Q2 (QA ตามที่ผู้ใช้แจ้ง 2026-11-30) |
| EX-mrr-062 | TC-BKG-UI006-027 (stub) · TC-BKG-UI006-109 (real · §B9) | พิสูจน์ที่ชั้น stub เท่านั้น ไม่พิสูจน์ว่า "ไม่เกิดการจอง" (DQ-mrr-005 open) |
| EX-mrr-119 | TC-BKG-UI006-104 (§B4 · ผูกเพิ่มตามคำตัดสิน QA 2026-11-18) |  |
| EX-mrr-019 | TC-BKG-UI006-026 · TC-BKG-UI006-108 (§B9 ส่วน U2/U3 ไม่ได้รับ) (บางส่วน) | เสนอเพิ่ม assertion ใน TC เดิมว่า U2/U3 ไม่ได้รับอีเมล — ต้องมีผู้ใช้ที่สอง/สาม |

### B2. เคสใหม่ (118 เคส)

คอลัมน์เต็มอยู่ใน CSV · ตารางนี้แสดงคอลัมน์สำคัญ · Pre-condition/Test Data/Steps/Expected เต็มดูใน CSV

| TC ID | Requirement ID | Type | Priority | Data Source | Automation | Script | Scenario (เมื่อ) | Expected Result (ต้องได้) |
|---|---|---|---|---|---|---|---|---|
| TC-BKG-UI006-022 | BR-mrr-001@v1 / EX-mrr-004 | Positive | Critical | real | Partial | t1-roles.spec.ts | [alternate] ผู้ใช้อีกคนจองห้อง A เวลา 09:00–10:00 | [Explicit EX-mrr-004] ระบบรับการจอง และแสดงข้อความ 'จองห้องสำเร็จ' — การจองที่ถูกยกเลิกไม่กันช่วงเวลา |
| TC-MYB-UI008-101 | BR-mrr-003@v1 / EX-mrr-008 | Positive | Critical | real | Yes | t1-yes.spec.ts | [happy] U1 แก้หัวข้อเป็น 'ประชุมวางแผน' แล้วกดบันทึก | [Explicit EX-mrr-008] ระบบบันทึกการแก้ไข และแสดงข้อความ 'บันทึกการแก้ไขสำเร็จ' |
| TC-MYB-UI007-101 | BR-mrr-003@v1 / EX-mrr-009 | Positive | Critical | real | Yes | t1-yes.spec.ts | [happy] U1 กดยกเลิกการจองนี้ | [Explicit EX-mrr-009] ระบบยกเลิกการจอง และแสดงข้อความ 'ยกเลิกการจองสำเร็จ' |
| TC-MYB-UI007-102 | BR-mrr-003@v1 / EX-mrr-010 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] U2 ส่งคำสั่งยกเลิกการจองนี้ (แม้หน้าจอจะซ่อนปุ่มไว้) | [Explicit EX-mrr-010] ระบบไม่ยกเลิก การจองคงเดิม และแสดงข้อความ 'เฉพาะผู้จองเท่านั้นที่แก้ไขหรือยกเลิกได้' |
| TC-MYB-UI007-103 | BR-mrr-003@v1 / EX-mrr-011 | Positive | Critical | real | Partial | t1-roles.spec.ts | [alternate] U1 เปิดหน้า My Bookings | [Explicit EX-mrr-011] รายการแสดงเฉพาะการจองห้อง A 10:00–11:00 ที่ U1 สร้างเอง ไม่แสดงการจองห้อง B ของ U2 |
| TC-APR-UI009-101 | BR-mrr-004@v1 / EX-mrr-013 | Positive | High | real | Partial | t1-roles.spec.ts | [happy] Room Administrator กดอนุมัติการจองนี้ | [Explicit EX-mrr-013] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' ใช้ห้องได้ และ Room Administrator เห็นข้อความ 'อนุมัติการจองสำเร็จ' |
| TC-APR-UI009-102 | BR-mrr-004@v1 / EX-mrr-014 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] U1 ส่งคำสั่งอนุมัติการจองของตัวเอง | [Explicit EX-mrr-014] สถานะยังเป็น 'รออนุมัติ' และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่อนุมัติได้' |
| TC-RMM-UI013-101 | BR-mrr-005@v1 / EX-mrr-015 | Positive | Critical | real | Partial | t1-rooms.spec.ts | [happy] Room Administrator เพิ่มห้อง C ความจุ 10 คน แล้วกดบันทึก | [Explicit EX-mrr-015] ระบบสร้างห้อง C และแสดงข้อความ 'บันทึกข้อมูลห้องสำเร็จ' |
| TC-RMM-UI012-101 | BR-mrr-005@v1 / BR-mrr-012@v1 / EX-mrr-016 | Positive | Critical | real | Partial | t1-roles.spec.ts | [happy] Room Administrator ตั้งห้อง A เป็นปิดปรับปรุง | [Explicit EX-mrr-016] ห้อง A เป็นสถานะปิดปรับปรุง การจองพรุ่งนี้ 10:00–11:00 คงเดิม และแสดงข้อความ 'ตั้งห้องเป็นปิดปรับปรุงแล้ว การจองที่มีอยู่คงเดิม' |
| TC-RMM-UI013-102 | BR-mrr-005@v1 / EX-mrr-017 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] General User ส่งคำสั่งแก้ความจุห้อง A เป็น 12 คน | [Explicit EX-mrr-017] ความจุห้อง A ยังเป็น 8 คน และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่จัดการข้อมูลห้องได้' |
| TC-RMM-UI013-103 | BR-mrr-005@v1 / EX-mrr-018 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] System Administrator ส่งคำสั่งแก้ความจุห้อง A เป็น 12 คน | [Explicit EX-mrr-018] ความจุห้อง A ยังเป็น 8 คน และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่จัดการข้อมูลห้องได้' |
| TC-NTF-JOB-101 | BR-mrr-007@v3 / BR-mrr-008@v1 / EX-mrr-020 | Positive | High | real | Yes | t1-jobs.spec.ts | [happy] ถึงเวลา 09:45 วันที่ 17/10 | [Explicit EX-mrr-020] U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' |
| TC-NTF-UI008-101 | BR-mrr-007@v3 / EX-mrr-021 | Positive | Medium | real | Partial | t1-clock.spec.ts | [happy] U1 เปลี่ยนเวลาเป็น 14:00–15:00 | [Explicit EX-mrr-021] U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] เปลี่ยนเวลา: ประชุมทีม · ห้อง A 17/10 14:00–15:00' |
| TC-NTF-UI008-102 | BR-mrr-007@v3 / EX-mrr-022 | Positive | Medium | real | Yes | t1-yes.spec.ts | [alternate] U1 แก้หัวข้อเป็น 'ประชุมวางแผน' โดยไม่เปลี่ยนเวลา | [Explicit EX-mrr-022] ระบบบันทึกการแก้ไข แสดงข้อความ 'บันทึกการแก้ไขสำเร็จ' และไม่มีใครได้รับ Email |
| TC-NTF-JOB-102 | BR-mrr-008@v1 / EX-mrr-023 | Boundary | High | real | Yes | t1-jobs.spec.ts | [boundary] ถึงเวลา 09:44 วันที่ 17/10 | [Explicit EX-mrr-023] ยังไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' |
| TC-NTF-UI006-101 | BR-mrr-008@v1 / EX-mrr-024 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] U1 จองห้อง A 17/10 10:00–11:00 หัวข้อ 'ประชุมด่วน' ผู้เข้าร่วม U2 | [Explicit EX-mrr-024] U1 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] จองสำเร็จ: ประชุมด่วน · ห้อง A 17/10 10:00–11:00' และ U1, U2 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมด่วน · ห้อง A 17/10 10:00–11:00' ทันที |
| TC-NTF-JOB-103 | BR-mrr-008@v1 / EX-mrr-025 | Negative | High | real | Yes | t1-jobs.spec.ts | [exception] ถึงเวลา 09:45 วันที่ 17/10 | [Explicit EX-mrr-025] ไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมลูกค้า · ห้อง B 17/10 10:00–11:00' |
| TC-MYB-UI007-104 | BR-mrr-009@v1 / EX-mrr-026 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] U1 กดยกเลิกการจองนี้ | [Explicit EX-mrr-026] ระบบยกเลิกการจอง และแสดงข้อความ 'ยกเลิกการจองสำเร็จ' |
| TC-MYB-UI007-105 | BR-mrr-009@v1 / EX-mrr-027 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] U1 กดยกเลิกการจองนี้ | [Explicit EX-mrr-027] การจองคงเดิม และแสดงข้อความ 'การประชุมเริ่มแล้ว กรุณาติดต่อผู้ดูแลห้องเพื่อแก้ไขหรือยกเลิก' |
| TC-APR-UI010-101 | BR-mrr-009@v1 / EX-mrr-028 | Positive | High | real | Partial | t1-roles.spec.ts | [happy] Room Administrator ยกเลิกการจองนี้แทน U1 พร้อมเหตุผล 'ห้องต้องใช้จัดงานด่วน' | [Explicit EX-mrr-028] ระบบยกเลิกการจอง และ Room Administrator เห็นข้อความ 'ยกเลิกการจองสำเร็จ' |
| TC-APR-UI010-102 | BR-mrr-009@v1 / EX-mrr-029 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] Room Administrator ยกเลิกการจองนี้แทน U1 โดยเว้นช่องเหตุผลว่าง | [Explicit EX-mrr-029] การจองคงเดิม และแสดงข้อความ 'กรุณาระบุเหตุผล' |
| TC-BKG-UI006-101 | BR-mrr-010@v2 / EX-mrr-030 | Positive | High | real | Partial | t1-clock.spec.ts | [happy] วันที่ 16/10 เวลา 11:00 U2 จองห้อง A 18/10 13:00–14:00 หัวข้อ 'ประชุมทีม' ผู้เข้าร่วม 2 คน | [Explicit EX-mrr-030] การจองมีสถานะ 'รออนุมัติ' ยังใช้ห้องไม่ได้ และแสดงข้อความ 'ส่งคำขอจองแล้ว รอการอนุมัติ' — การจองที่สร้างหลังการแก้ใช้ค่าตั้งใหม่ |
| TC-RMM-UI013-108 | BR-mrr-010@v2 / EX-mrr-031 | Negative | High | real | Yes | t1-clock.spec.ts | [exception] Room Administrator เปิดรายการการจองที่ 'รออนุมัติ' | [Explicit EX-mrr-031] การจองของ U1 วันที่ 18/10 10:00–11:00 เปลี่ยนเป็นสถานะ 'รออนุมัติ' ยังใช้ห้องไม่ได้ และอยู่ในรายการ 'รออนุมัติ' — การจองเดิมที่ยังไม่ถึงเวลาเริ่มกลับไปรออนุมัติ |
| TC-RMM-UI013-109 | BR-mrr-010@v2 / EX-mrr-032 | Negative | High | real | Yes | t1-clock.spec.ts | [exception] วันที่ 16/10 เวลา 11:00 Room Administrator เปิดรายการการจองที่ 'รออนุมัติ' | [Explicit EX-mrr-032] การจองของ U1 ไม่อยู่ในรายการ 'รออนุมัติ' และใช้ห้องได้ทันทีโดยไม่ขึ้นสถานะ 'อนุมัติแล้ว' (เหมือนจองห้องที่ไม่ต้องอนุมัติ) — ไม่ต้องรอ Room Administrator กดอนุมัติ |
| TC-BKG-UI006-102 | BR-mrr-010@v2 / EX-mrr-033 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] วันที่ 16/10 เวลา 10:01 U2 กดยืนยันการจองจากฟอร์มที่เปิดไว้ หัวข้อ 'ประชุมย่อย' ผู้เข้าร่วม 1 คน | [Explicit EX-mrr-033] การจองมีสถานะ 'รออนุมัติ' และแสดงข้อความ 'ส่งคำขอจองแล้ว รอการอนุมัติ' — นับเวลาสร้างที่กดยืนยัน ไม่ใช่เวลาที่เปิดฟอร์ม |
| TC-BKG-UI006-103 | BR-mrr-010@v2 / EX-mrr-034 | Positive | High | real | Partial | t1-clock.spec.ts | [alternate] วันที่ 16/10 เวลา 11:00 U2 จองห้อง A 18/10 13:00–14:00 หัวข้อ 'ประชุมใหญ่' ผู้เข้าร่วม 6 คน | [Explicit EX-mrr-034] ระบบรับการจองของ U2 และแสดงข้อความ 'จองห้องสำเร็จ' · การจองของ U1 (ผู้เข้าร่วม 8 คน) คงเดิมและยังใช้ห้องได้ — ความจุไม่บังคับจำนวนผู้เข้าร่วม ทั้งการจองเดิมและการจองที่สร้างหลังการแก้ |
| TC-APR-UI010-103 | BR-mrr-011@v1 / EX-mrr-035 | Positive | High | real | Partial | t1-roles.spec.ts | [happy] Room Administrator เปลี่ยนผลเป็นปฏิเสธ พร้อมเหตุผล 'อนุมัติผิดห้อง' | [Explicit EX-mrr-035] การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' และ Room Administrator เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ' |
| TC-APR-UI010-104 | BR-mrr-011@v1 / EX-mrr-036 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] Room Administrator เปลี่ยนผลเป็นปฏิเสธ โดยเว้นช่องเหตุผลว่าง | [Explicit EX-mrr-036] สถานะยังเป็น 'อนุมัติแล้ว' และแสดงข้อความ 'กรุณาระบุเหตุผล' |
| TC-APR-UI010-105 | BR-mrr-011@v1 / EX-mrr-037 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] Room Administrator เปลี่ยนผลเป็นอนุมัติ พร้อมเหตุผล 'ปฏิเสธผิดคน' | [Explicit EX-mrr-037] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' และ Room Administrator เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ' — 1 นาทีก่อนเริ่มยังเปลี่ยนได้ |
| TC-APR-UI010-106 | BR-mrr-011@v1 / EX-mrr-038 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] Room Administrator เปลี่ยนผลเป็นปฏิเสธ พร้อมเหตุผล 'อนุมัติผิดห้อง' | [Explicit EX-mrr-038] สถานะยังเป็น 'อนุมัติแล้ว' และแสดงข้อความ 'การประชุมเริ่มแล้ว ไม่สามารถเปลี่ยนผลการอนุมัติได้' |
| TC-APR-UI009-103 | BR-mrr-013@v1 / EX-mrr-039 | Positive | High | real | Partial | t1-roles.spec.ts | [happy] RA1 กดอนุมัติการจองนี้ | [Explicit EX-mrr-039] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' และ RA1 เห็นข้อความ 'อนุมัติการจองสำเร็จ' |
| TC-APR-UI009-104 | BR-mrr-013@v1 / EX-mrr-040 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] RA2 กดอนุมัติการจองนี้ | [Explicit EX-mrr-040] สถานะยังเป็น 'รออนุมัติ' และแสดงข้อความ 'เฉพาะผู้อนุมัติประจำห้องนี้เท่านั้นที่อนุมัติได้' |
| TC-APR-UI009-105 | BR-mrr-013@v1 / EX-mrr-041 | Positive | High | real | Partial | t1-roles.spec.ts | [alternate] RA2 กดอนุมัติการจองนี้ | [Explicit EX-mrr-041] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' และ RA2 เห็นข้อความ 'อนุมัติการจองสำเร็จ' — ห้องที่ยังไม่กำหนด Room Administrator ทุกคนอนุมัติได้ |
| TC-RMM-UI013-104 | BR-mrr-013@v1 / EX-mrr-042 | Positive | High | real | Partial | t1-roles.spec.ts | [happy] Room Administrator แก้ข้อมูลห้อง B กำหนดผู้อนุมัติประจำห้องเป็น RA1 แล้วกดบันทึก | [Explicit EX-mrr-042] ผู้อนุมัติประจำห้อง B เป็น RA1 และแสดงข้อความ 'บันทึกข้อมูลห้องสำเร็จ' — กำหนดทีหลังได้ |
| TC-APR-UI010-107 | BR-mrr-014@v1 / EX-mrr-043 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] RA1 แก้หัวข้อเป็น 'ประชุมวางแผน' พร้อมเหตุผล 'ผู้จองพิมพ์หัวข้อผิด' แล้วกดบันทึก | [Explicit EX-mrr-043] ระบบสร้างคำขอแก้ไข หัวข้อของการจองยังเป็น 'ประชุมทีม' และ RA1 เห็นข้อความ 'ส่งคำขอแก้ไขแล้ว รอผู้ดูแลห้องคนอื่นอนุมัติ' |
| TC-APR-UI010-108 | BR-mrr-014@v1 / EX-mrr-044 | Boundary | High | real | Partial | t1-clock.spec.ts | [boundary] RA1 แก้หัวข้อเป็น 'ประชุมวางแผน' พร้อมเหตุผล 'ผู้จองพิมพ์หัวข้อผิด' แล้วกดบันทึก | [Explicit EX-mrr-044] หัวข้อของการจองเปลี่ยนเป็น 'ประชุมวางแผน' ทันที ไม่มีคำขอแก้ไข และ RA1 เห็นข้อความ 'บันทึกการแก้ไขสำเร็จ' |
| TC-APR-UI011-101 | BR-mrr-014@v1 / EX-mrr-045 | Positive | High | real | Yes | t1-clock.spec.ts | [happy] RA2 กดอนุมัติคำขอแก้ไขนี้ | [Explicit EX-mrr-045] หัวข้อของการจองเปลี่ยนเป็น 'ประชุมวางแผน' และ RA2 เห็นข้อความ 'อนุมัติคำขอแก้ไขสำเร็จ' |
| TC-APR-UI011-102 | BR-mrr-014@v1 / EX-mrr-046 | Negative | High | real | Yes | t1-clock.spec.ts | [exception] RA1 กดอนุมัติคำขอแก้ไขของตัวเอง | [Explicit EX-mrr-046] หัวข้อของการจองยังเป็น 'ประชุมทีม' คำขอยังรออนุมัติ และแสดงข้อความ 'ผู้แก้ไขอนุมัติคำขอของตัวเองไม่ได้ ต้องให้ผู้ดูแลห้องคนอื่นอนุมัติ' |
| TC-RPT-RPT001-101 | BR-mrr-015@v1 / EX-mrr-047 | Positive | Medium | real | Partial | t1-reports.spec.ts | [happy] Room Administrator สั่งออกรายงานเดือน ต.ค. 2569 อีกครั้ง | [Explicit EX-mrr-047] ระบบสร้างรายงานฉบับที่ 2 ที่คิดจากข้อมูลการจองล่าสุด ฉบับที่ 1 ยังอยู่ในรายการรายงาน และแสดงข้อความ 'ออกรายงานฉบับใหม่แล้ว ฉบับเดิมยังเก็บไว้' |
| TC-RPT-RPT001-102 | BR-mrr-015@v1 / EX-mrr-048 | Negative | Medium | real | Partial | t1-reports.spec.ts | [exception] Room Administrator ส่งคำสั่งแก้ตัวเลขชั่วโมงที่ถูกจองของห้อง A ในรายงานฉบับที่ 1 | [Explicit EX-mrr-048] ตัวเลขในฉบับที่ 1 คงเดิม และแสดงข้อความ 'รายงานที่ออกแล้วแก้ไขไม่ได้ กรุณาออกฉบับใหม่' |
| TC-RPT-RPT001-103 | BR-mrr-015@v1 / EX-mrr-049 | Boundary | Medium | real | Partial | t1-reports.spec.ts | [boundary] Room Administrator เปิดดูรายงานเดือน ต.ค. 2569 ฉบับที่ 1 | [Explicit EX-mrr-049] ฉบับที่ 1 แสดงตัวเลขทุกค่าเท่ากับตอนออกเมื่อ 1/11 ไม่เปลี่ยนตามข้อมูลการจองที่แก้ทีหลัง — ตัวเลขที่เปลี่ยนแล้วอยู่ในฉบับที่ 2 เท่านั้น |
| TC-APR-JOB-101 | BR-mrr-016@v1 / EX-mrr-050 | Boundary | High | real | Yes | t1-jobs.spec.ts | [boundary] งานตามเวลารันตอน 18/10 09:59 | [Explicit EX-mrr-050] การจองยังเป็นสถานะ 'รออนุมัติ' ช่วงเวลายังถูกกันไว้ และ U1 ไม่ได้รับ Email — ยังไม่ถึงเวลาเริ่ม |
| TC-APR-JOB-102 | BR-mrr-016@v1 / EX-mrr-051 | Positive | High | real | Yes | t1-jobs.spec.ts | [happy] งานตามเวลารันตอน 18/10 10:00 และส่ง Email ถึง U1 สำเร็จ | [Explicit EX-mrr-051] การจองเปลี่ยนเป็นสถานะ 'ยกเลิกแล้ว' ช่วง 10:00–11:00 ของห้อง B ว่างให้จองได้ และ U1 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ยกเลิกอัตโนมัติ: ประชุมลูกค้า · ห้อง B 18/10 10:00–11:00' |
| TC-APR-JOB-103 | BR-mrr-016@v1 / EX-mrr-052 | Exception | High | real | Yes | t1-jobs.spec.ts | [exception] งานตามเวลารันตอน 18/10 10:00 แต่ส่ง Email ถึง U1 ไม่สำเร็จ | [Explicit EX-mrr-052] การจองยังเป็นสถานะ 'รออนุมัติ' ช่วงเวลายังถูกกันไว้ และรองานตามเวลารอบถัดไปลองยกเลิกและส่ง Email ใหม่ |
| TC-APR-UI009-106 | BR-mrr-016@v1 / EX-mrr-053 | Positive | High | real | Yes | t1-jobs.spec.ts | [alternate] Room Administrator กดอนุมัติการจองนี้ก่อนงานรอบถัดไปรัน | [Explicit EX-mrr-053] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' Room Administrator เห็นข้อความ 'อนุมัติการจองสำเร็จ' และงานรอบถัดไปไม่ยกเลิกการจองนี้ |
| TC-AUD-UI010-101 | BR-mrr-017@v3 / EX-mrr-054 | Positive | Medium | real | Partial | t1-roles.spec.ts | [happy] 16/10 14:05 RA1 กดอนุมัติการจองนี้ แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-054] RA1 เห็นข้อความ 'อนุมัติการจองสำเร็จ' และร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ RA1 · เวลา 16/10 14:05 · การกระทำ 'อนุมัติ' · เหตุผล '—' |
| TC-AUD-UI010-102 | BR-mrr-017@v3 / EX-mrr-055 | Positive | Medium | real | Partial | t1-clock.spec.ts | [happy] RA1 ยกเลิกการจองนี้แทน U1 พร้อมเหตุผล 'ห้องต้องใช้จัดงานด่วน' แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-055] RA1 เห็นข้อความ 'ยกเลิกการจองสำเร็จ' และร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ RA1 · เวลา 18/10 10:30 · การกระทำ 'ยกเลิกแทนผู้จอง' · เหตุผล 'ห้องต้องใช้จัดงานด่วน' |
| TC-AUD-UI010-103 | BR-mrr-017@v3 / EX-mrr-056 | Negative | Medium | real | Partial | t1-roles.spec.ts | [exception] U1 กดยกเลิกการจองของตัวเอง แล้ว Room Administrator เปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-056] U1 เห็นข้อความ 'ยกเลิกการจองสำเร็จ' และร่องรอยของการจองนี้ไม่มีรายการใหม่ — การกระทำของผู้จองเองไม่บันทึกร่องรอย |
| TC-AUD-UI010-104 | BR-mrr-017@v3 / EX-mrr-057 | Negative | Medium | real | Partial | t1-roles.spec.ts | [exception] RA1 ยกเลิกการจองนี้แทน U1 โดยเว้นช่องเหตุผลว่าง แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-057] การจองคงเดิม แสดงข้อความ 'กรุณาระบุเหตุผล' และร่องรอยของการจองนี้ไม่มีรายการใหม่ — การกระทำที่ไม่สำเร็จไม่บันทึกร่องรอย |
| TC-AUD-UI010-105 | BR-mrr-018@v1 / EX-mrr-058 | Positive | Critical | real | Partial | t1-roles.spec.ts | [happy] RA2 เปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-058] RA2 เห็นร่องรอย 1 รายการ: ผู้ทำ RA1 · เวลา 18/10 10:30 · การกระทำ 'ยกเลิกแทนผู้จอง' · เหตุผล 'ห้องต้องใช้จัดงานด่วน' |
| TC-AUD-UI010-106 | BR-mrr-018@v1 / EX-mrr-059 | Positive | Critical | real | Partial | t1-roles.spec.ts | [happy] System Administrator เปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-059] System Administrator เห็นร่องรอย 1 รายการ: ผู้ทำ RA1 · เวลา 18/10 10:30 · การกระทำ 'ยกเลิกแทนผู้จอง' · เหตุผล 'ห้องต้องใช้จัดงานด่วน' |
| TC-AUD-UI010-107 | BR-mrr-018@v1 / EX-mrr-060 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] U1 ส่งคำขอดูร่องรอยของการจองนี้ | [Explicit EX-mrr-060] U1 ไม่เห็นร่องรอย และแสดงข้อความ 'เฉพาะผู้ดูแลห้องและผู้ดูแลระบบเท่านั้นที่ดูร่องรอยได้' |
| TC-AUD-UI010-108 | BR-mrr-018@v1 / EX-mrr-061 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] U2 ส่งคำขอดูร่องรอยของการจองนี้ | [Explicit EX-mrr-061] U2 ไม่เห็นร่องรอย และแสดงข้อความ 'เฉพาะผู้ดูแลห้องและผู้ดูแลระบบเท่านั้นที่ดูร่องรอยได้' |
| TC-NTF-UI008-103 | BR-mrr-019@v1 / EX-mrr-063 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [exception] U1 เปลี่ยนเวลาเป็น 14:00–15:00 | [Explicit EX-mrr-063] การจองยังเป็น 10:00–11:00 ตามเดิม และแสดงข้อความ 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง' |
| TC-NTF-UI009-101 | BR-mrr-019@v1 / EX-mrr-064 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [exception] Room Administrator กดอนุมัติการจองนี้ | [Explicit EX-mrr-064] สถานะยังเป็น 'รออนุมัติ' และ Room Administrator เห็นข้อความ 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง' |
| TC-NTF-UI008-104 | BR-mrr-019@v1 / EX-mrr-065 | Positive | Medium | real | Yes | t1-jobs.spec.ts | [alternate] U1 แก้หัวข้อเป็น 'ประชุมวางแผน' โดยไม่เปลี่ยนเวลา | [Explicit EX-mrr-065] ระบบบันทึกการแก้ไข และแสดงข้อความ 'บันทึกการแก้ไขสำเร็จ' — การกระทำนี้ไม่ส่ง Email จึงไม่ล้มตาม |
| TC-NTF-JOB-104 | BR-mrr-020@v2 / EX-mrr-066 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [exception] งานตามเวลารันตอน 17/10 09:45 | [Explicit EX-mrr-066] U1, U2 และ U3 ไม่ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' · ระบบบันทึกการส่งเตือนของการจองนี้เป็น 'ส่งไม่สำเร็จ' และการจองยังใช้ได้ตามเดิม |
| TC-NTF-JOB-105 | BR-mrr-020@v2 / EX-mrr-067 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [exception] งานตามเวลารันรอบถัดไปตอน 17/10 09:50 | [Explicit EX-mrr-067] ยังไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' และบันทึกการส่งเตือนยังเป็น 'ส่งไม่สำเร็จ' — ไม่ส่งซ้ำ |
| TC-CAL-UI005-101 | BR-mrr-021@v1 / EX-mrr-068 | Positive | Critical | real | Partial | t1-roles.spec.ts | [happy] U1 เปิดปฏิทินห้อง A วันที่ 17/10 | [Explicit EX-mrr-068] ช่อง 10:00–11:00 ของห้อง A แสดงผู้จอง 'U1' · หัวข้อ 'ประชุมทีม' · ผู้เข้าร่วม 'U2, U3' |
| TC-CAL-UI005-102 | BR-mrr-021@v1 / EX-mrr-069 | Positive | Critical | real | Partial | t1-roles.spec.ts | [happy] U2 เปิดปฏิทินห้อง A วันที่ 17/10 | [Explicit EX-mrr-069] ช่อง 10:00–11:00 ของห้อง A แสดงผู้จอง 'U1' · หัวข้อ 'ประชุมทีม' · ผู้เข้าร่วม 'U2, U3' |
| TC-CAL-UI005-103 | BR-mrr-021@v1 / EX-mrr-070 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] U4 เปิดปฏิทินห้อง A วันที่ 17/10 | [Explicit EX-mrr-070] ช่อง 10:00–11:00 ของห้อง A แสดงแค่คำว่า 'ไม่ว่าง' ไม่แสดงผู้จอง หัวข้อ หรือผู้เข้าร่วม |
| TC-CAL-UI005-104 | BR-mrr-021@v1 / EX-mrr-071 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] U4 เปิดปฏิทินห้อง B วันที่ 17/10 | [Explicit EX-mrr-071] ช่อง 10:00–11:00 ของห้อง B แสดงแค่คำว่า 'ไม่ว่าง' ไม่แสดงผู้จอง หัวข้อ ผู้เข้าร่วม หรือสถานะ 'รออนุมัติ' |
| TC-RPT-RPT001-104 | BR-mrr-022@v1 / EX-mrr-072 | Positive | Critical | real | Partial | t1-reports.spec.ts | [happy] Room Administrator เปิดหน้ารายงานการใช้ห้อง เดือน ต.ค. 2569 | [Explicit EX-mrr-072] เห็นรายงานเดือน ต.ค. 2569 พร้อมอันดับห้องที่มีอัตราการใช้งานสูงสุด |
| TC-RPT-RPT001-105 | BR-mrr-022@v1 / EX-mrr-073 | Negative | Critical | real | Partial | t1-roles.spec.ts | [exception] System Administrator ส่งคำขอเปิดหน้ารายงานการใช้ห้อง เดือน ต.ค. 2569 | [Explicit EX-mrr-073] System Administrator ไม่เห็นรายงานและสถิติ และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่ดูรายงานได้' |
| TC-RPT-RPT001-106 | BR-mrr-022@v1 / EX-mrr-074 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] U1 ส่งคำขอเปิดหน้ารายงานการใช้ห้อง เดือน ต.ค. 2569 | [Explicit EX-mrr-074] U1 ไม่เห็นรายงานและสถิติ และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่ดูรายงานได้' |
| TC-NTF-JOB-106 | BR-mrr-023@v1 / EX-mrr-075 | Positive | High | real | Yes | t1-jobs.spec.ts | [happy] งานตามเวลารันตอน 17/10 09:45 | [Explicit EX-mrr-075] U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' คนละ 1 ฉบับ และระบบบันทึกว่าการจองนี้ส่งเตือนแล้ว |
| TC-NTF-JOB-107 | BR-mrr-023@v1 / EX-mrr-076 | Exception | High | real | Yes | t1-jobs.spec.ts | [exception] งานตามเวลารันซ้ำตอน 17/10 09:50 | [Explicit EX-mrr-076] ไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' เพิ่ม — U1, U2 และ U3 มี Email นี้คนละ 1 ฉบับเท่าเดิม |
| TC-NTF-JOB-108 | BR-mrr-023@v1 / EX-mrr-077 | Boundary | High | real | Yes | t1-jobs.spec.ts | [boundary] งานตามเวลารันตอน 17/10 09:55 | [Explicit EX-mrr-077] ไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมด่วน · ห้อง A 17/10 10:00–11:00' เพิ่ม — Email ที่ส่งทันทีตอนจองนับเป็นครั้งเดียวของการจองนี้แล้ว |
| TC-RMM-UI013-105 | BR-mrr-010@v2 / EX-mrr-078 | Positive | High | real | Yes | t1-clock.spec.ts | [happy] วันที่ 16/10 เวลา 10:00 Room Administrator แก้ห้อง A เป็นต้องอนุมัติ แล้วเปิดรายการการจองที่ 'รออนุมัติ' | [Explicit EX-mrr-078] Room Administrator เห็นข้อความ 'บันทึกข้อมูลห้องสำเร็จ' · การจองของ U1 วันที่ 18/10 10:00–11:00 เปลี่ยนเป็นสถานะ 'รออนุมัติ' ยังใช้ห้องไม่ได้ และอยู่ในรายการ 'รออนุมัติ' · U1 ไม่ได้รับ Email — การจองเดิมที่ยังไม่ถึงเวลาเริ่มกลับไปรออนุมัติ |
| TC-RMM-UI013-106 | BR-mrr-010@v2 / EX-mrr-079 | Positive | High | real | Yes | t1-clock.spec.ts | [alternate] วันที่ 16/10 เวลา 10:00 Room Administrator แก้ห้อง B เป็นไม่ต้องอนุมัติ แล้วเปิดรายการการจองที่ 'รออนุมัติ' | [Explicit EX-mrr-079] Room Administrator เห็นข้อความ 'บันทึกข้อมูลห้องสำเร็จ' · การจองของ U1 ไม่อยู่ในรายการ 'รออนุมัติ' และใช้ห้องได้ทันทีโดยไม่ขึ้นสถานะ 'อนุมัติแล้ว' (เหมือนจองห้องที่ไม่ต้องอนุมัติ) · U1 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] จองสำเร็จ: ประชุมทีม · ห้อง B 18/10 10:00–11:00' |
| TC-RMM-UI013-107 | BR-mrr-010@v2 / EX-mrr-080 | Boundary | High | real | Yes | t1-clock.spec.ts | [boundary] วันที่ 16/10 เวลา 10:00 พอดี Room Administrator แก้ห้อง A เป็นต้องอนุมัติ แล้วเปิดรายการการจองที่ 'รออนุมัติ' | [Explicit EX-mrr-080] การจองของ U1 (เริ่ม 10:00 = เวลาที่แก้) ไม่อยู่ในรายการ 'รออนุมัติ' และยังใช้ห้องได้ตามเดิม — เริ่มพอดีนับว่าถึงเวลาเริ่มแล้ว · การจองของ U2 (เริ่ม 11:00) เปลี่ยนเป็นสถานะ 'รออนุมัติ' และอยู่ในรายการ 'รออนุมัติ' |
| TC-BKG-UI006-028 | BR-mrr-012@v1 / EX-mrr-081 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] U2 จองห้อง A 18/10 13:00–14:00 หัวข้อ 'ประชุมทีม' ผู้เข้าร่วม 2 คน | [Explicit EX-mrr-081] ระบบไม่สร้างการจอง และแสดงข้อความ 'ห้องนี้ปิดปรับปรุง ไม่สามารถจองได้' |
| TC-BKG-UI008-101 | BR-mrr-012@v1 / EX-mrr-082 | Positive | High | real | Partial | t1-roles.spec.ts | [alternate] U1 แก้เวลาการจองของตนเป็น 18/10 14:00–15:00 แล้วกดบันทึก | [Explicit EX-mrr-082] ระบบไม่บันทึกการแก้ไข และแสดงข้อความ 'ห้องนี้ปิดปรับปรุง ไม่สามารถจองได้' · การจองของ U1 ยังเป็น 18/10 10:00–11:00 และใช้ห้องได้ตามเดิม — การเปลี่ยนเวลานับเป็นการจองใหม่ |
| TC-RMM-UI012-102 | BR-mrr-012@v1 / EX-mrr-083 | Boundary | High | real | Partial | t1-roles.spec.ts | [boundary] Room Administrator เปิดห้อง A กลับมาใช้งาน จากนั้น U2 จองห้อง A 18/10 13:00–14:00 หัวข้อ 'ประชุมทีม' ผู้เข้าร่วม 2 คน | [Explicit EX-mrr-083] Room Administrator เห็นข้อความ 'เปิดห้องใช้งานแล้ว' · การจองของ U2 สร้างสำเร็จทันที และแสดงข้อความ 'จองห้องสำเร็จ' — ออกจากปิดปรับปรุงแล้วรับการจองใหม่ได้ |
| TC-RPT-RPT001-107 | BR-mrr-006@v2 / EX-mrr-084 | Positive | Medium | real | Partial | t1-reports.spec.ts | [happy] จัดอันดับห้อง B (66.67%) เหนือห้อง A (33.33%) โดยการจองที่ยกเลิก/รออนุมัติ/ถูกปฏิเสธไม่นับ | [Explicit EX-mrr-084] อันดับ 1 ห้อง B '66.67%' · อันดับ 2 ห้อง A '33.33%' — การจองที่ยกเลิก / รออนุมัติ / ถูกปฏิเสธไม่นับ และ 66.666… ปัดแบบ round half up เป็น 66.67 |
| TC-RPT-RPT001-108 | BR-mrr-006@v2 / EX-mrr-085 | Boundary | Medium | real | Partial | t1-reports.spec.ts | [boundary] การจองเลยเวลาทำการ 17:00–19:00 วันศุกร์ + วันเสาร์ นับเฉพาะ 17:00–18:00 → 0.45% | [Explicit EX-mrr-085] ห้อง C แสดง '0.45%' — นับเฉพาะ 17:00–18:00 ของวันศุกร์ (60 นาที) ส่วนหลัง 18:00 และวันเสาร์ไม่นับ · 60 ÷ 13,200 × 100 = 0.4545… ปัดเป็น 0.45 |
| TC-RPT-RPT001-109 | BR-mrr-006@v2 / EX-mrr-086 | Positive | Medium | real | Partial | t1-reports.spec.ts | [alternate] ห้องปิดปรับปรุง 19–23 หักตัวหารเหลือ 10,200 นาที และการจองในช่วงปิดไม่นับ → 50.00% | [Explicit EX-mrr-086] ห้อง D แสดง '50.00%' — ตัวหารเหลือ 13,200 − 3,000 = 10,200 นาที และการจอง 21/10 ที่อยู่ในช่วงปิดปรับปรุงไม่นับในตัวตั้ง |
| TC-RPT-RPT001-110 | BR-mrr-006@v2 / EX-mrr-087 | Negative | Medium | real | Partial | t1-reports.spec.ts | [exception] ห้องปิดปรับปรุงทั้งเดือน ตัวหารเหลือ 0 → แสดง — ไม่มีอันดับ ไม่เข้าอันดับ | [Explicit EX-mrr-087] ห้อง E แสดง '—' ไม่มีเลขอันดับ และไม่อยู่ในอันดับห้องที่มีอัตราการใช้งานสูงสุด — ชั่วโมงทำการเหลือ 0 จึงไม่คำนวณ |
| TC-APR-UI010-109 | BR-mrr-009@v1 / EX-mrr-088 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] System Administrator เปิดหน้าจัดการการจองนี้ | [Explicit EX-mrr-088] System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล ไม่เห็นปุ่ม 'แก้แทนผู้จอง' และ 'ยกเลิกแทนผู้จอง' — การจองคงเดิม |
| TC-APR-UI010-110 | BR-mrr-011@v1 / EX-mrr-089 | Negative | High | real | Partial | t1-roles.spec.ts | [exception] System Administrator เปิดหน้าจัดการการจองนี้ | [Explicit EX-mrr-089] System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล และไม่เห็นปุ่ม 'เปลี่ยนผลการอนุมัติ' — สถานะยังเป็น 'อนุมัติแล้ว' |
| TC-RMM-UI014-101 | BR-mrr-005@v1 / EX-mrr-090 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] General User เปิดหน้าสิ่งอำนวยความสะดวก | [Explicit EX-mrr-090] แสดงข้อความ 'คุณไม่มีสิทธิ์เข้าหน้านี้' และไม่เห็นรายการสิ่งอำนวยความสะดวก |
| TC-AUTH-UI001-101 | BR-mrr-024@v1 / BR-mrr-026@v1 / EX-mrr-091 | Positive | Critical | real | Yes | t1-yes.spec.ts | [happy] U1 กรอก Email องค์กรของตนที่หน้าขอรหัสเข้าสู่ระบบ แล้วกด 'ขอรหัสเข้าสู่ระบบ' | [Explicit EX-mrr-091] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' และ U1 ได้รับ Email ที่มีรหัสเข้าสู่ระบบ |
| TC-AUTH-UI001-102 | BR-mrr-024@v1 / EX-mrr-092 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [exception] U1 กรอก Email องค์กรของตน แล้วกด 'ขอรหัสเข้าสู่ระบบ' ตอน 10:00 | [Explicit EX-mrr-092] แสดงข้อความ 'ส่งรหัสไม่สำเร็จ กรุณาลองใหม่อีกครั้ง' · U1 ไม่ได้รับ Email และยังเข้าสู่ระบบไม่ได้ |
| TC-AUTH-UI001-103 | BR-mrr-024@v1 / EX-mrr-093 | Exception | Medium | real | Yes | t1-jobs.spec.ts | [boundary] U1 ไม่ได้กดขอรหัสอีก จนถึง 10:30 | [Explicit EX-mrr-093] U1 ไม่ได้รับ Email รหัสเข้าสู่ระบบเลย — ระบบไม่ส่งซ้ำให้เอง เพราะไม่มีคิวส่งซ้ำ |
| TC-AUTH-UI001-104 | BR-mrr-024@v1 / EX-mrr-094 | Positive | Medium | real | Yes | t1-jobs.spec.ts | [alternate] U1 กด 'ขอรหัสเข้าสู่ระบบ' อีกครั้งตอน 10:06 | [Explicit EX-mrr-094] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' และ U1 ได้รับ Email ที่มีรหัสเข้าสู่ระบบ — การขอครั้งที่ล้มไม่นับเป็นรหัสที่ยังใช้ได้ จึงไม่ถูกกันการขอซ้ำ |
| TC-AUTH-UI001-105 | BR-mrr-025@v1 / EX-mrr-095 | Negative | Medium | real | Partial | t1-clock.spec.ts | [exception] U1 กด 'ขอรหัสเข้าสู่ระบบ' อีกครั้งตอน 10:09:59 | [Explicit EX-mrr-095] แสดงข้อความ 'ส่งรหัสไปแล้ว กรุณาใช้รหัสเดิมใน Email หรือรอให้รหัสหมดอายุก่อนขอใหม่' · ระบบไม่ออกรหัสใหม่ U1 ไม่ได้รับ Email ฉบับใหม่ และรหัสเดิมยังใช้เข้าสู่ระบบได้ |
| TC-AUTH-UI001-106 | BR-mrr-025@v1 / EX-mrr-096 | Boundary | Medium | real | Yes | t1-clock.spec.ts | [boundary] U1 กด 'ขอรหัสเข้าสู่ระบบ' อีกครั้งตอน 10:10:00 | [Explicit EX-mrr-096] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' และ U1 ได้รับ Email ฉบับใหม่ที่มีรหัสใหม่ — รหัสเดิมหมดอายุพอดีที่ 10:10:00 จึงไม่ถูกกันการขอซ้ำ |
| TC-AUTH-UI001-107 | BR-mrr-025@v1 / EX-mrr-097 | Positive | Medium | real | Yes | t1-yes.spec.ts | [happy] U1 กด 'ขอรหัสเข้าสู่ระบบ' ตอน 10:04 | [Explicit EX-mrr-097] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' และ U1 ได้รับ Email ฉบับใหม่ที่มีรหัสใหม่ — รหัสเดิมถูกใช้ไปแล้ว จึงขอใหม่ได้แม้ยังไม่ถึง 10:10:00 |
| TC-AUTH-UI001-108 | BR-mrr-026@v1 / EX-mrr-098 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] U9 กรอก Email องค์กรของตนที่หน้าขอรหัสเข้าสู่ระบบ แล้วกด 'ขอรหัสเข้าสู่ระบบ' | [Explicit EX-mrr-098] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' เหมือนกรณีปกติทุกตัวอักษร · แต่ระบบไม่ส่ง Email รหัสเข้าสู่ระบบ U9 จึงเข้าสู่ระบบไม่ได้ |
| TC-AUTH-UI001-109 | BR-mrr-026@v1 / EX-mrr-099 | Boundary | Critical | real | Partial | t1-roles.spec.ts | [boundary] U5 กรอก Email องค์กรของตนที่หน้าขอรหัสเข้าสู่ระบบ แล้วกด 'ขอรหัสเข้าสู่ระบบ' | [Explicit EX-mrr-099] แสดงข้อความ 'หากเป็น Email ในระบบ เราได้ส่งรหัสเข้าสู่ระบบไปแล้ว กรุณาตรวจสอบ Email' เหมือนกรณีปกติทุกตัวอักษร · แต่ระบบไม่ส่ง Email รหัสเข้าสู่ระบบ U5 จึงเข้าสู่ระบบไม่ได้ — อยู่ในรายชื่ออย่างเดียวไม่พอ ต้อง active ด้วย |
| TC-AUTH-UI002-101 | BR-mrr-027@v1 / EX-mrr-100 | Positive | Critical | real | Yes | t1-yes.spec.ts | [happy] U1 กรอกรหัส 482913 แล้วกดยืนยันตอน 10:09:59 | [Explicit EX-mrr-100] U1 เข้าสู่ระบบได้ และถูกพาไปหน้า 'ค้นหาห้องว่าง' ทันที โดยไม่มีข้อความแจ้ง |
| TC-AUTH-UI002-102 | BR-mrr-027@v1 / BR-mrr-028@v1 / EX-mrr-101 | Boundary | Critical | real | Yes | t1-clock.spec.ts | [boundary] U1 กรอกรหัส 482913 แล้วกดยืนยันตอน 10:10:00 | [Explicit EX-mrr-101] แสดงข้อความ 'รหัสหรือลิงก์เข้าสู่ระบบหมดอายุแล้ว กรุณาขอรหัสใหม่' · ระบบไม่สร้าง session และ U1 ยังอยู่หน้ากรอกรหัส |
| TC-AUTH-UI002-103 | BR-mrr-027@v1 / BR-mrr-028@v1 / EX-mrr-102 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] U1 กรอกรหัส 482913 บนอีกเครื่องหนึ่งตอน 10:03 | [Explicit EX-mrr-102] แสดงข้อความ 'รหัสหรือลิงก์นี้ถูกใช้เข้าสู่ระบบไปแล้ว กรุณาขอรหัสใหม่' · ระบบไม่สร้าง session บนเครื่องนั้น — รหัสกับลิงก์นับการใช้ร่วมกัน |
| TC-AUTH-UI002-104 | BR-mrr-027@v1 / EX-mrr-103 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] U1 กด magic link ใน Email ฉบับเดียวกันตอน 10:04 | [Explicit EX-mrr-103] แสดงข้อความ 'รหัสหรือลิงก์นี้ถูกใช้เข้าสู่ระบบไปแล้ว กรุณาขอรหัสใหม่' · ระบบไม่สร้าง session — ลิงก์ใช้ไม่ได้แม้ยังไม่ถึง 10:10:00 |
| TC-AUTH-UI002-105 | BR-mrr-028@v1 / EX-mrr-104 | Negative | Critical | real | Yes | t1-yes.spec.ts | [exception] U1 กรอกรหัส 482931 แล้วกดยืนยันตอน 10:03 | [Explicit EX-mrr-104] แสดงข้อความ 'รหัสไม่ถูกต้อง กรุณาตรวจสอบรหัสใน Email แล้วกรอกใหม่' · ระบบไม่สร้าง session และ U1 ยังอยู่หน้ากรอกรหัส |
| TC-AUTH-UI002-106 | BR-mrr-028@v1 / EX-mrr-105 | Positive | Critical | real | Yes | t1-yes.spec.ts | [happy] U1 กรอกรหัส 482913 แล้วกดยืนยันตอน 10:05 | [Explicit EX-mrr-105] U1 เข้าสู่ระบบได้ และถูกพาไปหน้า 'ค้นหาห้องว่าง' ทันที โดยไม่มีข้อความแจ้ง — กรอกผิดไม่ทำให้รหัสเสีย |
| TC-BKG-UI004-101 | BR-mrr-001@v1 / BR-mrr-012@v1 / EX-mrr-106 | Positive | Critical | real | Partial | t1-search-delete.spec.ts | [happy] ผู้ใช้ค้นหาห้องว่าง 18/10 13:00–14:00 ผู้เข้าร่วม 6 คน | [Explicit EX-mrr-106] ระบบแสดงห้อง A พร้อมชื่อ ความจุ และปุ่ม 'ไปหน้าจอง' · ไม่แสดงห้อง B เพราะความจุไม่พอ |
| TC-BKG-UI004-102 | BR-mrr-001@v1 / BR-mrr-012@v1 / EX-mrr-107 | Negative | Critical | real | Partial | t1-search-delete.spec.ts | [exception] ผู้ใช้ค้นหาห้องว่าง 18/10 13:00–14:00 | [Explicit EX-mrr-107] ระบบแสดง 'ไม่พบห้องว่าง' และ 'ลองเปลี่ยนเวลา จำนวนคน หรือตัวกรอง' |
| TC-BKG-UI004-103 | BR-mrr-001@v1 / BR-mrr-012@v1 / EX-mrr-108 | Boundary | Critical | real | Partial | t1-search-delete.spec.ts | [boundary] ผู้ใช้ค้นหาห้องว่าง 18/10 13:00–14:00 | [Explicit EX-mrr-108] ระบบไม่แสดงห้อง B เพราะไม่ว่าง (การจองที่รออนุมัติกันช่วงเวลาไว้) · ไม่แสดงห้อง C เพราะปิดปรับปรุง |
| TC-RMM-UI013-110 | BR-mrr-005@v1 / EX-mrr-109 | Positive | Critical | real | Partial | t1-search-delete.spec.ts | [happy] Room Administrator ลบห้อง A | [Explicit EX-mrr-109] ระบบแสดงข้อความ 'ลบห้องแล้ว' · ห้อง A เป็นสถานะ ARCHIVED ไม่แสดงในการค้นหาและการจอง |
| TC-RMM-UI013-111 | BR-mrr-005@v1 / EX-mrr-110 | Negative | Critical | real | Yes | t1-search-delete.spec.ts | [exception] ผู้ใช้พยายามลบห้อง A | [Explicit EX-mrr-110] ระบบไม่ลบห้อง และแสดงข้อความ 'เฉพาะผู้ดูแลห้องเท่านั้นที่จัดการข้อมูลห้องได้' · ห้อง A ไม่เปลี่ยน |
| TC-NTF-JOB-109 | BR-mrr-020@v2 / EX-mrr-111 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] งานตามเวลารันตอน 17/10 09:45 | [Explicit EX-mrr-111] U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' · ระบบบันทึกการส่งเตือนของการจองนี้เป็น 'ส่งสำเร็จ' |
| TC-NTF-JOB-110 | BR-mrr-020@v2 / EX-mrr-112 | Boundary | Medium | real | Partial | t1-round2.spec.ts | [boundary] งานตามเวลารันตอน 17/10 09:45 | [Explicit EX-mrr-112] ระบบบันทึกการส่งเตือนของการจองนี้เป็น 'ส่งไม่สำเร็จ' ทั้งการจอง (ไม่แยกรายคน) · งานรอบถัดไปตอน 09:50 ไม่ส่ง Email หัวเรื่อง '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: ประชุมทีม · ห้อง A 17/10 10:00–11:00' ซ้ำให้ใครอีก · การจองยังใช้ได้ตามเดิม |
| TC-BKG-UI006-107 | BR-mrr-019@v1 / EX-mrr-113 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] U1 จองห้อง A 17/10 13:00–14:00 หัวข้อ 'ประชุมทีม' ผู้เข้าร่วม U2 | [Explicit EX-mrr-113] ระบบสร้างการจอง ห้อง A ช่วง 13:00–14:00 เป็นของ U1 และแสดงข้อความ 'จองห้องสำเร็จ' · U1 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] จองสำเร็จ: ประชุมทีม · ห้อง A 17/10 13:00–14:00' — ไม่แสดงข้อความ 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง' |
| TC-NTF-UI006-102 | BR-mrr-007@v3 / EX-mrr-114 | Negative | Medium | real | Partial | t1-round2.spec.ts | [exception] U1 จองห้อง B 17/10 10:00–11:00 หัวข้อ 'ประชุมลูกค้า' ผู้เข้าร่วม U2 การจองมีสถานะ 'รออนุมัติ' | [Explicit EX-mrr-114] ไม่มีใครได้รับ Email หัวเรื่อง '[จองห้องประชุม] จองสำเร็จ: ประชุมลูกค้า · ห้อง B 17/10 10:00–11:00' — การจองที่ยังรออนุมัติยังไม่นับเป็นจองสำเร็จ |
| TC-NTF-UI009-102 | BR-mrr-007@v3 / EX-mrr-115 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] Room Administrator กดอนุมัติการจองนี้ | [Explicit EX-mrr-115] การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' และ Room Administrator เห็นข้อความ 'อนุมัติการจองสำเร็จ' · U1 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] อนุมัติแล้ว: ประชุมลูกค้า · ห้อง B 17/10 10:00–11:00' — U2 ไม่ได้รับ Email |
| TC-NTF-UI008-105 | BR-mrr-007@v3 / EX-mrr-116 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] U1 กดยกเลิกการจองนี้ | [Explicit EX-mrr-116] ระบบยกเลิกการจอง และแสดงข้อความ 'ยกเลิกการจองสำเร็จ' · U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ยกเลิกการจอง: ประชุมทีม · ห้อง A 17/10 10:00–11:00' |
| TC-NTF-UI010-101 | BR-mrr-007@v3 / EX-mrr-117 | Positive | Medium | real | Yes | t1-round2.spec.ts | [happy] Room Administrator ยกเลิกการจองนี้แทน U1 พร้อมเหตุผล 'ห้องต้องใช้จัดงานด่วน' | [Explicit EX-mrr-117] ระบบยกเลิกการจอง และ Room Administrator เห็นข้อความ 'ยกเลิกการจองสำเร็จ' · U1, U2 และ U3 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ยกเลิกการจอง: ประชุมทีม · ห้อง A 17/10 10:00–11:00' |
| TC-NTF-UI009-103 | BR-mrr-007@v3 / BR-mrr-017@v3 / EX-mrr-118 | Negative | Medium | real | Yes | t1-round2.spec.ts | [exception] 16/10 14:10 Room Administrator ปฏิเสธการจองนี้ พร้อมเหตุผล 'ห้องไม่เหมาะกับการประชุมนี้' แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-118] การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' · Room Administrator เห็นข้อความ 'ปฏิเสธการจองสำเร็จ' · U1 และ U2 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ปฏิเสธการจอง: ประชุมลูกค้า · ห้อง B 17/10 10:00–11:00' · ร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ Room Administrator · เวลา 16/10 14:10 · การกระทำ 'ปฏิเสธการจอง' · เหตุผล 'ห้องไม่เหมาะกับการประชุมนี้' |
| TC-AUD-UI010-109 | BR-mrr-017@v3 / EX-mrr-120 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] 16/10 14:10 RA1 ปฏิเสธการจองนี้ พร้อมเหตุผล 'ห้องไม่เหมาะกับการประชุมนี้' แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-120] การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' · RA1 เห็นข้อความ 'ปฏิเสธการจองสำเร็จ' และร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ RA1 · เวลา 16/10 14:10 · การกระทำ 'ปฏิเสธการจอง' · เหตุผล 'ห้องไม่เหมาะกับการประชุมนี้' |
| TC-AUD-UI010-110 | BR-mrr-017@v3 / EX-mrr-121 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] 16/10 15:00 RA1 เปลี่ยนผลเป็นปฏิเสธ พร้อมเหตุผล 'อนุมัติผิดห้อง' แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-121] การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' · RA1 เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ' และร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ RA1 · เวลา 16/10 15:00 · การกระทำ 'ถอยผล' · เหตุผล 'อนุมัติผิดห้อง' |
| TC-AUD-UI010-111 | BR-mrr-017@v3 / EX-mrr-122 | Positive | Medium | real | Partial | t1-round2.spec.ts | [happy] RA1 แก้หัวข้อเป็น 'ประชุมวางแผน' แทน U1 พร้อมเหตุผล 'ผู้จองพิมพ์หัวข้อผิด' แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-122] หัวข้อของการจองเปลี่ยนเป็น 'ประชุมวางแผน' · RA1 เห็นข้อความ 'บันทึกการแก้ไขสำเร็จ' และร่องรอยมีรายการใหม่ 1 รายการ: ผู้ทำ RA1 · เวลา 18/10 10:30 · การกระทำ 'แก้แทนผู้จอง' · เหตุผล 'ผู้จองพิมพ์หัวข้อผิด' |
| TC-AUD-UI010-112 | BR-mrr-017@v3 / EX-mrr-123 | Negative | Medium | real | Yes | t1-round2.spec.ts | [exception] 16/10 14:10 RA1 ปฏิเสธการจองนี้โดยเว้นช่องเหตุผลว่าง แล้วเปิดดูร่องรอยของการจองนี้ | [Explicit EX-mrr-123] การจองคงสถานะ 'รออนุมัติ' · RA1 เห็นข้อความ 'กรุณาระบุเหตุผล' · ไม่มีใครได้รับ Email ปฏิเสธการจอง และร่องรอยของการจองนี้ไม่มีรายการใหม่ — การกระทำที่ไม่สำเร็จไม่บันทึกร่องรอย |
| TC-NTF-UI010-102 | BR-mrr-007@v3 / EX-mrr-124 | Negative | Medium | real | Yes | t1-round2.spec.ts | [exception] Room Administrator เปลี่ยนผลการอนุมัติของการจองนี้เป็นปฏิเสธ พร้อมเหตุผล 'อนุมัติผิดห้อง' | [Explicit EX-mrr-124] การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' และ Room Administrator เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ' · U1 และ U2 ได้รับ Email หัวเรื่อง '[จองห้องประชุม] ปฏิเสธการจอง: ประชุมลูกค้า · ห้อง B 17/10 10:00–11:00' |
| TC-RPT-RPT001-111 | BR-mrr-006@v2 / EX-mrr-125 | Positive | Medium | real | Partial | t1-reports.spec.ts | [happy] ห้อง A และ B อัตราเท่ากัน (จอง 60 นาทีเท่ากัน) → อันดับ 1 ทั้งคู่ · ห้อง D (ไม่มีการจอง) อันดับ 3 ข้ามเลข 2 | [Explicit EX-mrr-125] ห้อง A แสดง '0.45%' และห้อง B แสดง '0.45%' ได้อันดับ 1 ทั้งคู่ · ห้อง D แสดง '0.00%' ได้อันดับ 3 (ไม่ใช่อันดับ 2 เพราะห้องถัดไปข้ามเลข) · 60 ÷ 13,200 × 100 = 0.4545… ปัดแบบ round half up เป็น 0.45 |
| TC-RPT-RPT001-112 | BR-mrr-006@v2 / EX-mrr-126 | Boundary | Medium | real | Partial | t1-reports.spec.ts | [boundary] จอง 60 นาทีกับ 59 นาทีเท่ากันหลังปัด (0.45%) → อันดับเท่ากัน · 58 นาที (0.44%) อันดับ 3 | [Explicit EX-mrr-126] ห้อง F แสดง '0.45%' และห้อง G แสดง '0.45%' ได้อันดับ 1 ทั้งคู่ แม้จำนวนนาทีต่างกัน เพราะเทียบกันหลังปัดเหลือทศนิยม 2 ตำแหน่ง (59 ÷ 13,200 × 100 = 0.4469… ปัดเป็น 0.45) · ห้อง H แสดง '0.44%' (58 ÷ 13,200 × 100 = 0.4393… ปัดเป็น 0.44) ได้อันดับ 3 |
| TC-RPT-RPT001-113 | BR-mrr-006@v2 / EX-mrr-127 | Negative | Medium | real | Partial | t1-reports.spec.ts | [exception] ห้องอัตราเท่ากัน + ห้องที่ปิดปรับปรุงทั้งเดือนแสดง — ไม่มีอันดับ และไม่ร่วมการข้ามเลข | [Explicit EX-mrr-127] ห้อง A และห้อง B ได้อันดับ 1 ทั้งคู่ · ห้อง C แสดง '0.00%' ได้อันดับ 3 · ห้อง E แสดง '—' ไม่มีเลขอันดับ และไม่ถูกนับเป็นอันดับถัดไป (ห้องที่ไม่ถูกจัดอันดับไม่ร่วมการข้ามเลข) |
| TC-RPT-RPT001-114 | BR-mrr-006@v2 / EX-mrr-128 | Boundary | Medium | real | Partial | t1-reports.spec.ts | [boundary] ห้องอัตราเท่ากันคร่อมรอยต่อหน้า 1/หน้า 2 (หน้าละ 50 ห้อง) → อันดับเท่ากันแม้คนละหน้า ห้องถัดไปข้ามเลข | [Explicit EX-mrr-128] ห้อง R50 แสดง '0.45%' อันดับ 50 อยู่แถวสุดท้ายของหน้า 1 · ห้อง R51 แสดง '0.45%' อันดับ 50 เช่นกัน อยู่แถวแรกของหน้า 2 (เลขเท่ากันแม้อยู่คนละหน้า) · ห้อง R52 แสดง '0.00%' อันดับ 52 (ข้ามเลข 51) |

**นิยาม Automation:** Yes = เขียนสคริปต์ได้ด้วย dev stack ตอนนี้ · Partial = ต้องเตรียมข้อมูล/ผู้ใช้ตาม §C · No = ต้องมีกลไกที่ยังไม่มีตาม §D
 · (ค่านี้บันทึกตอนออกแบบ — ปัจจุบันทุกเคสมีสคริปต์แล้ว ดูคอลัมน์ Script · **2026-11-25: 34 แถวที่เดิม No ปรับเป็น Yes ตามที่ผู้ใช้สั่ง** · `t1-generate.py` ยังให้ค่าเดิมถ้ารันซ้ำ ซึ่งจะเขียนทับค่านี้และทิ้งแถวที่เพิ่มด้วยมือ ห้ามรันซ้ำ)
**หมายเหตุ ID:** เคสใหม่ใช้เลขลำดับตั้งแต่ 101 ต่อท้ายของแต่ละ `TC-<Function>-<Screen>` เพื่อไม่ชนเลขที่ test/README ใช้ไปแล้ว (UI006: 019–027) · `TC-BKG-UI006-022` (EX-004) และ `TC-BKG-UI006-028` (EX-081 แบบ real) สงวนไว้ตาม README

### B3. [Recommended] ออกจากระบบ — ไม่มี BR/EX (AC ของ design เท่านั้น)

ไม่อยู่ใน CSV เพราะกฎข้อ 3 ต้องผูก BR · ข้อความ Expected คัดจาก AC-mrr-111–113 (.aeon/design/modules/mrr/functions.json) ตรงตัวอักษร · รอ PO ยืนยัน (OQ-T1-10)

| TC ID | Source | Type | Scenario | Expected Result | Data Source | Automation |
|---|---|---|---|---|---|---|
| TC-AUTH-UI003-101 | [Recommended] AC-mrr-111 | Positive | ผู้ใช้เข้าสู่ระบบอยู่ กดออกจากระบบ | ระบบยกเลิก session ของผู้ใช้ และแสดงหน้า 'ออกจากระบบแล้ว' พร้อมทางเข้าสู่ระบบอีกครั้ง · ตรวจเพิ่ม: ใช้ session เดิมเรียก `/auth/me` ได้ 401 (ทั้งจากเบราว์เซอร์และจากคุกกี้ที่คัดลอกไปเรียกใหม่) · กด 'เข้าสู่ระบบอีกครั้ง' ไปหน้า UI-mrr-001 | real | Yes · [สคริปต์แล้ว] t1-logout.spec.ts |
| TC-AUTH-UI003-102 | [Recommended] AC-mrr-112 | Exception | ผู้ใช้เข้าสู่ระบบอยู่ แต่ยกเลิก session ไม่สำเร็จ แล้วกดออกจากระบบ | แสดง 'ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง' และยังไม่แสดงว่าออกจากระบบแล้ว | stub (เบราว์เซอร์ตอบ 500 แทน API) | Partial · [สคริปต์แล้ว] t1-logout.spec.ts · ยังไม่พิสูจน์กับ API จริง เพราะไม่มีกลไกบังคับให้ logout ล้ม |
| TC-AUTH-UI003-103 | [Recommended] AC-mrr-113 | Positive (alternate) | ผู้ใช้ที่ยังไม่ได้เข้าสู่ระบบเปิดหน้าออกจากระบบ | แสดงหน้า 'ออกจากระบบแล้ว' พร้อมทางเข้าสู่ระบบอีกครั้ง เหมือนกับผู้ที่เพิ่งออกจากระบบ | real | Yes |

### B4. [Recommended] อุปกรณ์เสริม (BR-mrr-002) — ฝั่ง "เลือก" ที่ EX ไม่มี

ไม่อยู่ใน CSV เพราะไม่มี EX รองรับ (EX-005 คลุมฝั่ง "ไม่เลือก" แล้ว) · technique EP · สคริปต์ `t1-equipment.spec.ts` · ข้อมูล: E2E Projector / E2E Whiteboard (§C ข้อ 6)

| TC ID | Source | Type | Scenario | Expected Result | Data Source | Script |
|---|---|---|---|---|---|---|
| TC-BKG-UI006-104 | [Explicit EX-mrr-119] + [Recommended] BR-mrr-002@v1 | Positive | เลือกอุปกรณ์เสริม 1 รายการแล้วจองผ่านฟอร์ม | รับการจอง (CONFIRMED) · บันทึกอุปกรณ์ตรงที่เลือกใน booking_equipment_requests | real | t1-equipment.spec.ts |
| TC-BKG-UI006-105 | [Recommended] BR-mrr-002@v1 | Positive | เลือกอุปกรณ์เสริมทั้ง 2 รายการ | ตอบ 201 (สร้างการจอง) · บันทึกอุปกรณ์ E2E Projector และ E2E Whiteboard ครบทั้งสองใน booking_equipment_requests · [Inferred] สถานะ CONFIRMED เหมือนเคส 104 แต่สคริปต์ยังไม่ตรวจสถานะของเคสนี้ | real | t1-equipment.spec.ts |
| TC-BKG-UI006-106 | [Recommended] BR-mrr-002@v1 · [TBD] OQ-T1-13 | Negative | ส่งอุปกรณ์เสริมที่ไม่มีอยู่ (ยิงตรง) | 400 "ไม่พบอุปกรณ์เสริมบางรายการ" (ข้อความจากโค้ด) · ไม่เกิดการจอง | real | t1-equipment.spec.ts |

### B5. [Recommended] ร่าง EX A/B/C — ตรวจเวลาค้นหาและข้อความยืนยันลบห้อง (ยังไม่มี EX จาก req)

ประโยคมาจากคำตัดสินของ PO/BA 2026-11-18 (ตามโค้ด) · ร่าง EX อยู่ใน req-request-ex-validation-delete-2026-11-18.md · สคริปต์ `t1-draft-ex.spec.ts` · เมื่อ req ออก EX ให้ผูก TC เข้ากับ EX นั้นและเปลี่ยน Tag เป็น [Explicit] · ร่าง D (กดไม่ยืนยันตอนลบ) และ E (ลบห้องที่มีการจอง) **ไม่มีเคส** เพราะยังไม่มีคำตอบ (OQ-T1-12)

| TC ID | Source | Type | Scenario | Expected Result | Data Source | Script |
|---|---|---|---|---|---|---|
| TC-BKG-UI004-104 | [Recommended] ร่าง EX A · BR [TBD] OQ-T1-11 | Negative | ค้นหาโดยเวลาสิ้นสุดก่อนเวลาเริ่ม (14:00 → 13:00) | ไม่ค้นหา · ไม่มีคำขอไป API · แสดง 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม' · API ยิงตรงตอบ 400 ประโยคเดียวกัน | real | t1-draft-ex.spec.ts |
| TC-BKG-UI004-105 | [Recommended] ร่าง EX B · BR [TBD] OQ-T1-11 | Boundary | เวลาเริ่มเท่ากับเวลาสิ้นสุด (14:00 → 14:00) | ไม่ค้นหา (ไม่มีหัวข้อ 'ผลการค้นหา') · ไม่มีคำขอไป API · แสดง 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม' · API ยิงตรงตอบ 400 ประโยคเดียวกัน (ตอบแล้วว่าเท่ากันถูกปฏิเสธ) | real | t1-draft-ex.spec.ts |
| TC-BKG-UI004-106 | [Recommended] ขอบ BVA ฝั่งผ่านของ ร่าง EX B | Boundary | สิ้นสุดมากกว่าเริ่ม 1 นาที (14:00 → 14:01) | ค้นหาได้ ไม่มีข้อความตรวจเวลา · [Inferred] จาก 'ต้องมากกว่า' | real | t1-draft-ex.spec.ts |
| TC-RMM-UI013-112 | [Recommended] ร่าง EX C · OQ-T1-12 | Positive | RA กดลบห้อง | ถามด้วย 'ลบห้อง <ชื่อห้อง>' + 'การลบจะเลิกใช้ห้องถาวรและเปิดกลับไม่ได้ การจองเดิมคงไว้ ยืนยันลบหรือไม่' ตรงตัวอักษร · ตอนถามห้องยัง ACTIVE | real | t1-draft-ex.spec.ts |

### B5b. [Recommended] DEF-04 — ปฏิเสธโดยไม่ระบุเหตุผลผ่านหน้าจอจริง (EX-mrr-123 คลุมระดับ API ที่ TC-AUD-UI010-112 ใน §B2)

ไม่อยู่ใน CSV เพราะเป็นเคสระดับหน้าจอที่ EX-mrr-123 ไม่ได้ระบุ (EX ระบุผลลัพธ์ ไม่ระบุว่าผ่านปุ่มหรือ API) · ที่มา: BR-mrr-017@v2 + EX-mrr-123 · สคริปต์ `t1-round2.spec.ts` · Dev บังคับเหตุผลแล้ว (UI-mrr-009 ช่องเหตุผล + API 400) ด้วยถ้อยคำ 'กรุณาระบุเหตุผล' ที่เจ้าของยืนยัน 2026-11-18 และ design รับแล้ว (ADR-010, ADR-011) · ผ่านกับระบบจริง

| TC ID | Source | Type | Scenario | Expected Result | Data Source | Script |
|---|---|---|---|---|---|---|
| TC-AUD-UI009-101 | [Recommended] BR-mrr-017@v2 · EX-mrr-123 · DEF-04 (ถ้อยคำยืนยันแล้ว · รูปแบบช่องเหตุผลคือที่ design รับใน ADR-010) | Negative + Positive | RA กด 'ปฏิเสธ' บน UI-mrr-009 → กด 'ยืนยันปฏิเสธ' โดยไม่กรอกเหตุผล แล้วกรอกเหตุผลและกดอีกครั้ง | ครั้งแรกแจ้ง 'กรุณาระบุเหตุผล' และไม่ส่งคำขอ (สถานะยังรออนุมัติ ไม่มีร่องรอย) · ครั้งที่สองแจ้ง 'ปฏิเสธการจองสำเร็จ' · ร่องรอยมี 1 รายการ การกระทำ REJECT พร้อมเหตุผล | real | t1-round2.spec.ts |

### B6. ผลรันสคริปต์รอบ 2 (2026-11-18 · Chromium · ระบบจริง · รันเฉพาะ t1-round2.spec.ts + t1-equipment.spec.ts — ยังไม่ใช่ T3)

| TC ID | EX | ผล | สิ่งที่พบ (หลักฐานจากสคริปต์และโค้ด) | ประเภทเบื้องต้น |
|---|---|---|---|---|
| TC-NTF-JOB-109 | EX-mrr-111 | ผ่าน | — | — |
| TC-NTF-JOB-110 | EX-mrr-112 | ข้าม (test.fixme) | ยังไม่มี fixture ผู้รับล้มเฉพาะ U3 · OQ-T1-15 | Environment (ขาดกลไก) |
| TC-BKG-UI006-107 | EX-mrr-113 | ผ่าน | — | — |
| TC-NTF-UI006-102 | EX-mrr-114 | ผ่าน | — | — |
| TC-NTF-UI009-102 | EX-mrr-115 | ผ่านหลังแก้ | รอบแรกล้ม: Email ใช้คำ 'อนุมัติ' (v1) · แก้ booking-notifier.ts เป็น 'อนุมัติแล้ว' | Product Bug (แก้แล้ว) |
| TC-NTF-UI008-105 | EX-mrr-116 | ผ่านหลังแก้ | รอบแรกล้ม: ระบบใช้คำ 'ยกเลิก' · แก้เป็น 'ยกเลิกการจอง' | Product Bug (แก้แล้ว) |
| TC-NTF-UI010-101 | EX-mrr-117 | ผ่านหลังแก้ | root cause เดียวกับ EX-116 | Product Bug (แก้แล้ว) |
| TC-NTF-UI009-103 | EX-mrr-118 | ผ่านหลังแก้ | Email 'ปฏิเสธการจอง:' ถึง U1/U2 และร่องรอยผ่านหลังแก้ · เจ้าของตอบว่าข้อความที่ถูกคือ 'ปฏิเสธการจองสำเร็จ' (EX-118 แก้เป็น 'ปฏิเสธการจองสำเร็จ' แล้ว 2026-11-18 ตามเจ้าของ · OQ-T1-16) | No Defect ฝั่งระบบ · แก้ EX แล้ว |
| TC-BKG-UI006-104 | EX-mrr-119 | ผ่าน | เพิ่มตรวจข้อความ 'จองห้องสำเร็จ' · EX ระบุผู้เข้าร่วม 3 คน เคสนี้ใช้ 1 คน | — |
| TC-AUD-UI010-109 | EX-mrr-120 | ผ่านหลังแก้ | API /reject รับและบันทึกเหตุผล · ป้าย 'ปฏิเสธการจอง' ผ่าน · ข้อความ 'ปฏิเสธการจองสำเร็จ' ตามเจ้าของ (EX-120 แก้แล้ว · OQ-T1-16) · บังคับเหตุผลแล้ว (DEF-04 → TC-AUD-UI010-112, TC-AUD-UI009-101) | No Defect ฝั่งระบบ · แก้ EX แล้ว |
| TC-AUD-UI010-110 | EX-mrr-121 | ผ่านหลังแก้ | รอบแรกล้ม: ป้ายเป็น 'เปลี่ยนผลการอนุมัติ' · แก้ AuditTrail.tsx เป็น 'ถอยผล' | Product Bug (แก้แล้ว) |
| TC-AUD-UI010-111 | EX-mrr-122 | ผ่านหลังแก้ | เจ้าของตอบว่าข้อความที่ถูกคือ 'บันทึกการแก้ไขสำเร็จ' (EX-122 แก้เป็น 'บันทึกการแก้ไขสำเร็จ' แล้ว · OQ-T1-16) · ร่องรอยและป้าย 'แก้แทนผู้จอง' ผ่าน | No Defect ฝั่งระบบ · แก้ EX แล้ว |

เคสที่ล้มทั้งหมดเป็นการตรวจถ้อยคำตาม EX (แหล่งความจริง) — ไม่ได้ปรับ assertion ให้ผ่าน · ประเภทเบื้องต้นยังต้องยืนยันใน T3

### B7. Review เคสรอบ 4 (TC-RPT-RPT001-111–114 · EX-mrr-125–128)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-20 · ขอบเขต: TC-RPT-RPT001-111–114 (EX-mrr-125–128) และการแก้ข้อความของ 107–110 (R9)** — AI pre-review ทำก่อน (ตาราง R1–R9) แล้วเจ้าของงานอ่านและสั่งลงชื่อในเซสชัน QA · ข้อ R9 (เคสเดิม 107–110) ปิดแล้วและอยู่ในขอบเขตการลงชื่อนี้ (ดูแถว R9) · ผลรันไม่ใช่การ review

| # | สิ่งที่ตรวจ | ผล | สถานะ |
|---|---|---|---|
| R1 | Test Data ของ 111–114 บอกว่า "วันที่ใช้วันอนาคตแบบสุ่ม" แต่เคสใช้เดือนอดีตคงที่ (2007-03 · 2008-05 · 2010-07 · 2011-12) และสร้างการจองด้วย SQL | ผิดจริง | **แก้แล้ว 2026-11-20** — เขียน Test Data ใหม่ของ 4 เคสให้ตรงสคริปต์ (CSV) |
| R2 | EX เขียนว่า "ต.ค. 2569" และห้อง R50/R51/R52 แต่ fixture ใช้เดือน/ชื่ออื่น (เดือนที่เริ่มวันพฤหัส 31 วันให้ปฏิทินเท่า ต.ค. 2569 · P50/P51) | ช่องว่างของเอกสาร | **แก้แล้ว** — บันทึกการแมปไว้ใน Test Data ของแต่ละเคส |
| R3 | ช่อง Scenario ของ 107–114 ซ้ำกันทุกเคส ("Room Administrator เปิดรายงานการใช้ห้องเดือน ต.ค. 2569") เพราะคัดจากช่อง 'เมื่อ' ของ EX | ไล่แยกเคสด้วย Scenario ไม่ได้ (ต้องดูช่อง TC ID/EX) | **แก้แล้ว 2026-11-20** (ตามที่เจ้าของเลือก) — ตั้ง Scenario เฉพาะเคสให้ 111–114 · เคสเดิม 107–110 ยังซ้ำกัน (ยังไม่แก้) |
| R4 | Expected ของ 111–114 เทียบกับ `then` ของ EX-125–128 ใน spec.json | ตรงทุกตัวอักษร (ตรวจด้วยสคริปต์) | ผ่าน |
| R5 | ลิงก์ BR/EX | ทั้งสี่ผูก BR-mrr-006@v2 (is_current) และ EX ที่ validated และ `proves` ตรงกัน | ผ่าน |
| R6 | สคริปต์เทียบ Expected | 111 ตรวจ % และ rank ของ A/B/D + API · 112 ตรวจนาที (60/59/58) % และ rank · 113 ตรวจ A/B/C/E + API (E เป็น null) · 114 ตรวจแถวสุดท้ายหน้า 1 แถวแรกหน้า 2 อันดับ 52 และ API · ข้อที่ตรวจทางอ้อม: "ไม่ถูกนับเป็นอันดับถัดไป" ของ 113 (ตรวจผ่าน C = 3 และ E ไม่มีอันดับ) | ยอมรับได้ | ผ่าน (มีข้อสังเกต) |
| R7 | พิสูจน์ว่า assertion ล้มได้ (เปลี่ยน Expected เป็นค่าผิดแล้วต้องล้ม) | ทำครบทั้ง 4 เคส: 111 (D อันดับ 2 → ล้ม Received 3) · 112 (G อันดับ 2 → ล้ม Received 1) · 113 (C อันดับ 4 → ล้ม Received 3 · E อันดับ 4 → ล้ม Received "") · 114 (P51 อันดับ 51 → ล้ม Received 50) — รันสำเนาที่แก้ Expected แล้วลบทิ้ง 2026-11-20 | **ผ่าน** |
| R8 | ผลรัน: ผ่านทั้ง 4 (ทั้งชุด chromium 172 ผ่าน · 0 ล้ม) | ผลรันไม่ใช่การ review | บันทึกไว้ที่ t3-results-2026-11-19.md |
| R9 | เคสเดิม 107–110 (EX-084–087) มี Test Data "วันอนาคตแบบสุ่ม" ทั้งที่ใช้เดือนอดีต และ Scenario ซ้ำกัน | **ตรวจทีละเคสแล้ว 2026-11-20: ผิดจริงทั้ง 4** (Expected ตรงกับ EX และผูก BR-mrr-006@v2 ถูกต้อง) | **แก้แล้ว** — Test Data เฉพาะเคส (เดือน · ห้อง · นาที ตามสคริปต์) และ Scenario เฉพาะเคส · negative check ของ 107–110 ทำแล้ว 2026-11-20: 107 (A อันดับ 3 → ล้ม Received 2) · 108 (C 0.46% → ล้ม Received 0.45%) · 109 (ตัวหาร 10,300 → ล้ม Received 10,200) · 110 (E 0.00% → ล้ม Received —) · **QA review ของ 107–110 (ข้อความ Test Data/Scenario ที่แก้) completed โดย QA_Noppasorn 2026-11-20** — บันทึกตามที่เจ้าของงานสั่งในเซสชัน QA (ขอบเขต: เฉพาะการแก้ Test Data/Scenario และ negative check ข้างต้น ไม่รวมการเปลี่ยนสคริปต์เพราะไม่ได้แก้สคริปต์) · รอบ 1 เคยเป็น review ไว้ 2026-11-18

### B9. เคสที่เดิมใช้รหัสซ้ำในสคริปต์ — แยกรหัสใหม่ 2026-11-20

เดิมรหัสเดียวมีสคริปต์สองตัวที่ตรวจต่างกัน (ผลรันบอกไม่ได้ว่าตัวไหนล้ม) · สคริปต์ที่ตรงกับแถวใน CSV/EXISTING คงรหัสเดิม ตัวที่เหลือได้รหัสใหม่ตามด้านล่าง · **เปลี่ยนแค่ชื่อเคสในสคริปต์ ไม่แก้ตรรกะ** · ผลรันของ 4 เคสนี้ยังไม่ได้รันซ้ำหลังเปลี่ยนชื่อ (ตรวจแค่ว่าคอมไพล์และนับเคสได้ 174 เท่าเดิม) · ข้อความ Expected เขียนจากชื่อเคสและ assertion ในสคริปต์ ไม่ใช่คัดจาก EX · **QA review เสร็จ (completed) โดย QA_Noppasorn 2026-11-20** — บันทึกตามที่เจ้าของงานสั่งในเซสชัน QA ขอบเขต: รหัสใหม่ · ลิงก์ BR/EX (ตรวจกับ spec.json: EX-019/054/062/100 validated และ proves ตรงกัน) · Expected เทียบกับ assertion ของสคริปต์ (อ่านแล้ว) · **ไม่รวม negative check** ของสี่เคสนี้ (ไม่ได้ทำ เพราะไม่ได้แก้สคริปต์ แค่เปลี่ยนชื่อ) 

| TC ID ใหม่ | เดิม | Requirement | Type | Expected (ตามสคริปต์) | Data Source | Script |
|---|---|---|---|---|---|---|
| TC-BKG-UI006-108 | ส่วนที่ TC-BKG-UI006-026 ยังไม่คลุม | BR-mrr-007@v2 / EX-mrr-019 (ส่วนที่ 026 ไม่คลุม) | Positive | จองสำเร็จโดยมีผู้เข้าร่วม u2, u3 → Email หัวเรื่อง '[จองห้องประชุม] จองสำเร็จ: <หัวข้อ>' ถึง u1 คนเดียว ผู้เข้าร่วมไม่ได้รับ | real | t1-clock.spec.ts |
| TC-BKG-UI006-109 | TC-BKG-UI006-027 (real) | BR-mrr-019@v1 / EX-mrr-062 | Negative | ส่งอีเมลไม่สำเร็จตอนจอง (หยุด mailpit) → API ตอบ 503 ข้อความ 'ส่ง Email แจ้งเตือนไม่สำเร็จ กรุณากดใหม่อีกครั้ง' · ไม่สร้างการจอง · จองช่วงเดียวกันซ้ำหลังเมลกลับสำเร็จ (201) | real | t1-jobs.spec.ts |
| TC-AUD-UI010-113 | TC-AUD-UI010-102 (ตัวที่ใน t1-roles) | BR-mrr-017@v2 / EX-mrr-054 (ส่วนหน้าจอ) | Positive | RA อนุมัติการจอง → หน้า UI-mrr-010 แสดงการกระทำ 'อนุมัติ' และชื่อผู้ทำตรงกับร่องรอยจาก API | real | t1-roles.spec.ts |
| TC-AUTH-UI002-107 | TC-AUTH-UI002-101 (ตัวที่ใน t1-clock) | BR-mrr-027@v1 / EX-mrr-100 (ขอบ 1 วินาทีก่อนหมดอายุ) | Boundary | เลื่อนนาฬิกา api เป็น 1 วินาทีก่อนรหัสหมดอายุ แล้วกรอกรหัส → เข้าสู่ระบบได้ (/auth/me ตอบ 200) | real | t1-clock.spec.ts |

คงรหัสเดิมไว้ที่: TC-BKG-UI006-026 (booking.spec.ts) · TC-BKG-UI006-027 (booking.spec.ts · [stub]) · TC-AUD-UI010-102 (t1-clock.spec.ts · EX-mrr-055 ตรงกับแถวใน CSV) · TC-AUTH-UI002-101 (t1-yes.spec.ts · EX-mrr-100 ตรงกับแถวใน CSV)

### B8. ตรวจ Test Data ของเคสที่ใช้ข้อความเริ่มต้นเดียวกัน (2026-11-20 · R9 ขยายขอบเขต)

ข้อความเริ่มต้นเดิม "วันที่ใช้วันอนาคตแบบสุ่ม ไม่ใช้วันที่ใน EX" ถูกใส่ให้ทุกเคสตอนออกแบบ · ตรวจ **เฉพาะสัญญาณที่อยู่ในตัวเคสโดยตรง** (`nearSlot(` · `setClock(` · `MONTHS.`) ไม่ตามฟังก์ชันช่วยหรือขั้นเตรียมของไฟล์ — จึงยืนยันได้เท่าที่เห็น ส่วนที่ไม่เห็นสัญญาณไม่ได้ถือว่าถูก

| กลุ่มสัญญาณในตัวเคส | จำนวน | ผลต่อข้อความเดิม | สิ่งที่ทำ | เคส |
|---|---|---|---|---|
| nearSlot | 36 | ตรงกับสคริปต์ (เลือกช่องเวลาอนาคตเอง) | คงข้อความเดิม | TC-APR-UI009-101, TC-APR-UI009-102, TC-APR-UI009-103, TC-APR-UI009-104, TC-APR-UI009-105, TC-APR-UI010-102, TC-APR-UI010-109, TC-APR-UI010-110, TC-AUD-UI010-101, TC-AUD-UI010-103, TC-AUD-UI010-104, TC-BKG-UI004-101, TC-BKG-UI004-102, TC-BKG-UI004-103, TC-BKG-UI006-022, TC-BKG-UI006-028, TC-BKG-UI006-101, TC-BKG-UI006-102, TC-BKG-UI006-107, TC-BKG-UI008-101, TC-CAL-UI005-104, TC-MYB-UI007-102, TC-MYB-UI007-103, TC-NTF-UI006-102, TC-NTF-UI008-101, TC-NTF-UI008-103, TC-NTF-UI008-104, TC-NTF-UI008-105, TC-NTF-UI009-101, TC-NTF-UI009-102, TC-RMM-UI012-102, TC-RMM-UI013-105, TC-RMM-UI013-106, TC-RMM-UI013-108, TC-RMM-UI013-109, TC-RMM-UI013-110 |
| setClock,nearSlot | 20 | ไม่ครบ — ไม่บอกว่าเลื่อนนาฬิกา api | เพิ่มประโยคนาฬิกา | TC-APR-JOB-103, TC-APR-UI010-101, TC-APR-UI010-105, TC-APR-UI010-106, TC-APR-UI010-108, TC-AUD-UI010-102, TC-AUD-UI010-109, TC-AUD-UI010-110, TC-AUD-UI010-111, TC-AUD-UI010-112, TC-BKG-UI006-103, TC-MYB-UI007-104, TC-MYB-UI007-105, TC-NTF-JOB-108, TC-NTF-JOB-109, TC-NTF-UI006-101, TC-NTF-UI009-103, TC-NTF-UI010-101, TC-NTF-UI010-102, TC-RMM-UI013-107 |
| setClock | 15 | ไม่ครบ/อาจผิด — เคสเลื่อนนาฬิกา การจองหรือรหัสสร้างจากฟังก์ชันช่วย | เขียนใหม่ + ติดป้าย [ไม่ได้ตรวจเป็นรายเคส] | TC-APR-JOB-101, TC-APR-JOB-102, TC-APR-UI009-106, TC-APR-UI010-107, TC-APR-UI011-101, TC-APR-UI011-102, TC-AUTH-UI001-105, TC-AUTH-UI001-106, TC-AUTH-UI002-102, TC-NTF-JOB-101, TC-NTF-JOB-102, TC-NTF-JOB-103, TC-NTF-JOB-105, TC-NTF-JOB-106, TC-NTF-JOB-107 |
| MONTHS | 4 | **ผิด** — ใช้เดือนอดีตคงที่ของ fixture รายงาน | เขียนใหม่ตามสคริปต์ | TC-RPT-RPT001-101, TC-RPT-RPT001-102, TC-RPT-RPT001-103, TC-RPT-RPT001-104 |
| manual | 35 | **อ่านสคริปต์ทีละเคสแล้ว (2026-11-20)** — ผู้ใช้ ห้อง วันเวลา และสิ่งที่เตรียมต่างกันมากตามเคส เช่น หน้าจอผ่านฟังก์ชันช่วย · จัดห้อง · เข้าสู่ระบบ · ปฏิทิน | เขียน Test Data เฉพาะเคส | TC-APR-UI010-103, TC-APR-UI010-104, TC-AUD-UI010-105, TC-AUD-UI010-106, TC-AUD-UI010-107, TC-AUD-UI010-108, TC-AUTH-UI001-101, TC-AUTH-UI001-102, TC-AUTH-UI001-103, TC-AUTH-UI001-104, TC-AUTH-UI001-107, TC-AUTH-UI001-108, TC-AUTH-UI001-109, TC-AUTH-UI002-101, TC-AUTH-UI002-103, TC-AUTH-UI002-104, TC-AUTH-UI002-105, TC-AUTH-UI002-106, TC-CAL-UI005-101, TC-CAL-UI005-102, TC-CAL-UI005-103, TC-MYB-UI007-101, TC-MYB-UI008-101, TC-NTF-JOB-104, TC-NTF-JOB-110, TC-NTF-UI008-102, TC-RMM-UI012-101, TC-RMM-UI013-101, TC-RMM-UI013-102, TC-RMM-UI013-103, TC-RMM-UI013-104, TC-RMM-UI013-111, TC-RMM-UI014-101, TC-RPT-RPT001-105, TC-RPT-RPT001-106 |
| none | 0 | ยืนยันไม่ได้ — ไม่เห็นสัญญาณในตัวเคส | แทนด้วยข้อความกลาง + ป้าย [ยังไม่ได้ยืนยัน] | — |
| no-body | 0 | ยืนยันไม่ได้ — สคริปต์สร้างชื่อเคสจาก loop | แทนด้วยข้อความกลาง + ป้าย | — |

**ข้อจำกัดที่ต้องรู้:** กลุ่ม `nearSlot` 36 เคสและกลุ่มนาฬิกา 35 เคสจำแนกจากสัญญาณในตัวเคสเท่านั้น (ไม่ตามฟังก์ชันช่วย) · กลุ่มนาฬิกาเขียนประโยคกลางเรื่องนาฬิกา api ไม่ได้ระบุเวลาที่เลื่อนของแต่ละเคส · 35 เคสในกลุ่ม manual อ่านสคริปต์ทีละเคสแล้วแต่ **ไม่ได้รันเทียบ** — ข้อมูลที่เขียนมาจากการอ่านโค้ด

**ข้อค้นพบ (แก้แล้ว 2026-11-20 ดู §B9): รหัสเคสซ้ำในสคริปต์** — TC-BKG-UI006-026 (booking.spec.ts · t1-clock.spec.ts) · TC-BKG-UI006-027 (booking.spec.ts · t1-jobs.spec.ts) · TC-AUD-UI010-102 (t1-clock.spec.ts · t1-roles.spec.ts) · TC-AUTH-UI002-101 (t1-yes.spec.ts · t1-clock.spec.ts) — รหัสเดียวมีสคริปต์สองตัวที่ตรวจต่างกัน แต่ CSV มีแถวเดียว ผลรันจึงบอกไม่ได้ว่าตัวไหนล้ม · แยกรหัสแล้ว: 108 · 109 · AUD-113 · AUTH-UI002-107 (TC-BKG-UI006-026 ไม่ใช่รหัสซ้ำจริง — ชื่อเคสของ t1-clock อ้างถึง 026 ในข้อความ)

## C) Test Data Requirement (สิ่งที่ dev ต้องเตรียม)

| # | ต้องมี | ใช้กับ | หมายเหตุ |
|---|---|---|---|
| 1 | ผู้ใช้ทั่วไปเพิ่มอีก ≥ 3 คน (U2, U3, U4) ที่ล็อกอินได้ และมีกล่องจดหมายใน mailpit | EX-004, 010, 011, 021, 030, 033, 034, 056, 061, 068–071, 083, 080 | [พร้อมแล้ว] ACCOUNTS ใน test/e2e/support/accounts.ts: global-setup seed U2–U4 และล็อกอินให้ (ก่อนหน้านี้ dev มีผู้ใช้ล็อกอินเดียว `tester@mrr.local`) |
| 2 | Room Administrator ≥ 2 คน (RA1, RA2) ที่ล็อกอินได้ | EX-013, 028–029, 035–045, 054–061, 078–080, 015–016, 042 และอื่น ๆ | ต้อง 2 คน เพราะกฎ 'คนอื่นที่ไม่ใช่คนแก้อนุมัติ' (BR-014) และ 'ผู้อนุมัติประจำห้อง' (BR-013) · [พร้อมแล้ว] ra1, ra2 |
| 3 | System Administrator ≥ 1 คน | EX-018, 059, 073, 088, 089 | พิสูจน์ว่าบทบาทนี้ถูกปฏิเสธ (ห้ามแก้ห้อง/ดูรายงาน/เปลี่ยนผล) · [พร้อมแล้ว] sa |
| 4 | บัญชี HR ที่ไม่ active (U5) และอีเมลนอกรายชื่อ (U9) | EX-098, 099 | ข้อมูลสังเคราะห์เท่านั้น ห้ามใช้อีเมลพนักงานจริง · [พร้อมแล้ว] u5 = e2e.u5.inactive@mrr.local |
| 5 | ห้อง E2E เฉพาะ: ห้องไม่ต้องอนุมัติ, ห้องต้องอนุมัติ (ไม่กำหนดผู้อนุมัติ), ห้องต้องอนุมัติ + กำหนด RA1, ห้องปิดปรับปรุงที่มีการจองเดิม | EX-004, 013, 016, 039–042, 081–083 ฯลฯ | อย่าแก้ห้อง A/B ของ dev ตรง ๆ — ใช้ห้อง E2E เฉพาะเพื่อไม่กระทบ suite เดิม · วิธีลบห้อง (DQ-mrr-003 open) · [พร้อมแล้ว] ROOMS ใน accounts.ts + E2E-SRCH-* (support/search-fixture.ts) · ห้องที่ไม่มีการจองลบด้วย SQL ได้ ส่วนห้องที่เคยมีการจองหรือช่วงปิดปรับปรุงลบไม่ได้ (FK) จึงเก็บถาวร |
| 6 | สิ่งอำนวยความสะดวก ≥ 2 รายการใน dev | BR-002 (อุปกรณ์เสริม) | dev มี 0 รายการ จึงทดสอบกับ API จริงไม่ได้ (test/README) · [พร้อมแล้ว 2026-11-18] global-setup สร้าง E2E Projector / E2E Whiteboard ผ่าน API (FACILITIES ใน accounts.ts) · ลบไม่ได้ จึงค้างถาวร · ใช้ใน §B4 (TC-BKG-UI006-104–106) |
| 7 | fixture รายงานตาม GD-mrr-001 (ห้อง A–E เดือน ต.ค. 2569: ชั่วโมงทำการ 13,200 นาที, ห้อง D ปิดซ่อม 3,000 นาที, ห้อง E ชั่วโมงทำการ 0) | EX-084–087, 047–049 | [พร้อมแล้ว] test/e2e/support/report-fixture.ts seed ห้อง E2E Rpt A–E ด้วย SQL (การจองย้อนหลัง) · แต่ละเคสใช้เดือนอดีตของตัวเองที่ปฏิทินเหมือน ต.ค. 2569 (1 = พฤหัส · 31 วัน · จ.–ศ. 22 วัน = 13,200 นาที) เพราะรายงานจัดอันดับทุกห้อง · ตัวเลขตาม GD-mrr-001 |
| 8 | การจองที่ผ่านเวลาจบประชุมแล้ว | EX-043, 045, 046 | สร้างด้วยการย้อนเวลา หรือ seed ตรงใน DB ที่ test ใช้เท่านั้น [TBD] · [พร้อมแล้ว] ย้อนเวลาด้วย /__test/clock (t1-clock.spec.ts) |
| 9 | fixture รายงานอันดับเท่ากัน (รอบ 4): 3 เดือนแยกกัน เริ่มวันพฤหัส 31 วัน (ให้ 5/เดือน เป็นวันจันทร์ และมี 22 วัน จ.–ศ. = 13,200 นาที เหมือน fixture เดิม) ที่ยังไม่ถูกใช้ใน support/report-fixture.ts · ห้อง A/B/D (EX-125), F/G/H (EX-126), A/B/C/E (EX-127) ชื่อขึ้นต้น E2E Rpt | EX-125, 126, 127 | Dev เพิ่มใน support/report-fixture.ts · จองด้วย SQL (ย้อนหลัง) เหมือนเคสเดิม · ห้อง E ปิดปรับปรุงทั้งเดือน · ใช้นาที 60/60/0 · 60/59/58 · 60/60/0 ตาม EX |

กติกาข้อมูล: ใช้ข้อมูลสังเคราะห์ · หัวข้อขึ้นต้น `E2E` · วันที่ในอนาคตแบบสุ่มเพื่อไม่ชนกัน (วันที่ใน EX เช่น 17/10 เป็นตัวอย่างเชิงตรรกะ ไม่ใช่วันที่ต้องใช้จริง)

## D) Open Questions (TBD)

| ID | คำถาม | กระทบ | ผู้ตอบที่เสนอ |
|---|---|---|---|
| OQ-T1-01 | [ปิดแล้ว] ควบคุมเวลาฝั่งเซิร์ฟเวอร์: api มี `POST /__test/clock` (เปิดเฉพาะเมื่อ ENABLE_TEST_CONTROLS=true · dev compose เปิดไว้ ค่าเริ่มต้นปิด) · ใช้ผ่าน test/e2e/support/clock.ts | เคสที่ใช้เวลาเสร็จแล้ว (ดู t1-clock.spec.ts) | Dev lead |
| OQ-T1-02 | [ปิดแล้ว] พบว่า ReminderJob / AutoCancelJob ไม่ได้รันจริงใน api (ไม่มี store ต่อ Postgres ไม่ได้ลงทะเบียนใน AppModule) → ต่อแล้ว: PgReminderStore, PgAutoCancelStore และลงทะเบียนใน AppModule · เทสต์สั่งรันรอบหนึ่งผ่าน /__test/jobs/run (จำกัดตามหัวข้อ) | BR-008, 016, 020, 023 เป็นของจริงแล้ว | Dev lead |
| OQ-T1-03 | [ปิดแล้ว] จำลองอีเมลล่มแบบ real ด้วยการหยุด container mailpit (support/mail.ts) · ส่วน transaction boundary ยังเป็น DQ-mrr-005 / DQ-mrr-014 ที่ PO ยังไม่ตอบ (เคสพิสูจน์พฤติกรรมปัจจุบัน: ล้มทั้งการกระทำ ไม่สร้าง/ไม่เปลี่ยนข้อมูล) | BR-019, 024 | Dev lead + PO |
| OQ-T1-04 | ผู้ใช้ 'ปุ่มถูกซ่อน' (EX-010, 014, 017, 018, 048, 060, 061, 073, 074) — ยอมรับให้ทดสอบด้วยการยิงคำสั่งตรงผ่าน session ของ browser (Playwright `request`) เป็น E2E หรือควรจัดเป็นระดับ API | การจัดระดับเคสต่อ Test Level | QA Lead |
| OQ-T1-05 | [ตอบแล้ว · ตามที่ผู้ใช้ตอบในเซสชัน 2026-11-26: ยอมรับผู้จองคนเดียวกันได้] EX ที่อ้าง 'ผู้ใช้อีกคน' (EX-003, 004) ยอมรับผู้จองคนเดียวกันได้หรือไม่ เพราะ test/README ใช้ผู้จองคนเดียวมาก่อน | EX-003, 004 และความหมายของ 'พิสูจน์ข้ามผู้ใช้' | PO |
| OQ-T1-06 | [ปิดแล้ว] EX-031/032 (เดิมพิสูจน์ BR-mrr-010@v1 ที่ถูก v2 แทน): BA/PO เลือกเขียนใหม่ให้ตรง v2 (ทางเลือก B) → แก้ใน spec.json แล้ว (proves = BR-mrr-010@v2) · เคส TC-RMM-UI013-108/109 ยืนยันตาม then ใหม่ตรงตัวอักษร · หมายเหตุ: ซ้อนกับ EX-078/079 ที่ given/when เดียวกัน | EX-031, 032 | BA / PO |
| OQ-T1-07 | ตัวเลขรายงานในเคสรายงาน (EX-084–087) ผูกกับ GD-mrr-001 · DQ-mrr-010 (decimal ใน DB) ยัง open — หน้าจอแสดง 2 ตำแหน่งตาม EX แต่ไม่ได้ระบุว่าเก็บกี่ตำแหน่ง | EX-084–087 | PO |
| OQ-T1-08 | ปฏิทิน: DQ-mrr-011 (หัวหน้าเห็นรายละเอียดลูกน้องไหม) ยัง open — EX-068–071 ไม่คลุมกรณีนี้ จึงไม่เขียนเคส | BR-021 | PO |
| OQ-T1-10 | [ปิดแล้ว 2026-11-18 · PO/BA: รับเป็นเคสนอก BR ได้] ออกจากระบบ (UI-mrr-003 · AC-mrr-111–113) ไม่มี BR/EX — req ตอบว่าเป็นฟังก์ชันแพลตฟอร์ม (Q3.1) ทำให้ไม่มีเคสที่ผูก BR ได้ตามกฎข้อ 3 · QA เสนอเคส [Recommended] ใน §B3 แยกจาก CSV · ขอ PO ยืนยันว่ารับเป็นเคสนอก BR (Test Level E2E) | AC-111–113 (3 เคสเสนอ) | PO / BA |
| OQ-T1-11 | [ปิดแล้ว 2026-12-01 · คำตอบอยู่ใน EX-mrr-151, 155, 156 · ปิดโดย QA ตามที่ผู้ใช้แจ้ง (§B26)] ข้อความเดิม: [ตอบแล้ว 2026-11-18 · รอ req เขียน EX] (1) ตอบ: เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม — ตัดสินแล้วให้ใช้ข้อความตามโค้ด: 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม' · ยังไม่มี EX จึงยังไม่ออกแบบเคส (รอ req เขียน EX · ตอบแล้ว: เวลาเริ่มเท่ากับเวลาสิ้นสุดถูกปฏิเสธด้วย → ขอบ BVA: สิ้นสุด < เริ่ม / = เริ่ม ปฏิเสธ · เริ่ม+1 นาที ผ่าน) (2) ตอบ: 'ทุกห้อง' = ทุกห้องในระบบ → EX-107 ต้องล็อกทุกห้องใน dev ไม่ใช่เฉพาะห้อง fixture · ค้นหาห้องว่าง — (1) เวลาสิ้นสุดไม่หลังเวลาเริ่ม ข้อความ error คืออะไร (Q1.2 ใน req-questions-search-delete-logout.md · req ยังไม่มี EX) (2) 'ทุกห้อง' ใน EX-107 หมายถึงทุกห้องที่ active ทั้งระบบหรือเฉพาะห้องของ fixture | EX-107 · เคสเวลาไม่ถูกต้อง (ยังไม่ออกแบบ) | BA / PO |
| OQ-T1-12 | [ปิดแล้ว 2026-12-01 · คำตอบอยู่ใน EX-mrr-167, 168, 171 · ปิดโดย QA ตามที่ผู้ใช้แจ้ง (§B26)] ข้อความเดิม: [ตอบบางส่วน 2026-11-18 · รอ req เขียน EX] ตัดสินแล้วให้ใช้ข้อความตามโค้ด: 'การลบจะเลิกใช้ห้องถาวรและเปิดกลับไม่ได้ การจองเดิมคงไว้ ยืนยันลบหรือไม่' (ยังไม่มี EX · ผลเมื่อกดยกเลิกยังไม่ระบุ) · TBD - Require Business Confirmation: การจองเดิมของห้องที่ลบเป็นอย่างไร (Q2b) · ลบห้องที่มีการจองในอนาคต — ผู้ใช้เห็นอะไรก่อนยืนยัน และการจองเดิมเป็นอย่างไร (Q2b · req ยังไม่มี EX · STM-mrr-003 บอกแค่ 'การจองเดิมคงไว้') · และข้อความเมื่อลบสำเร็จของ EX-109 ยืนยันแล้ว ('ลบห้องแล้ว') | EX-109 · เคสลบห้องที่มีการจอง (ยังไม่ออกแบบ) | BA / PO |
| OQ-T1-13 | [ปิดแล้ว 2026-12-01 · คำตอบอยู่ใน EX-mrr-158..162 · ปิดโดย QA ตามที่ผู้ใช้แจ้ง (§B26)] ข้อความเดิม: TBD - Require Business Confirmation: อุปกรณ์เสริม — (1) อุปกรณ์ที่เลิกใช้แล้ว (active = false) ในการจอง: ปฏิเสธหรือรับ และข้อความคืออะไร (โค้ดปฏิเสธด้วย 'ไม่พบอุปกรณ์เสริมบางรายการ' แต่ไม่มี BR/EX) (2) จองไปแล้วจึงเลิกใช้อุปกรณ์: การจองเดิมคงไว้หรือไม่ | TC-BKG-UI006-106 · เคสอุปกรณ์เลิกใช้ (ยังไม่ออกแบบ) | BA / PO |
| OQ-T1-14 | [ปิดแล้ว 2026-11-18 · QA ตอบจาก BR-mrr-020@v2 · SRC-028 · .aeon/spec.json] 'บันทึกการส่งเตือน' คือสถานะการเตือนของการจอง (ส่งสำเร็จ / ส่งไม่สำเร็จ) ซึ่งระบบเก็บที่คอลัมน์ bookings.reminder_status (SENT / FAILED) — เคสตรวจค่านี้ผ่าน psql เหมือน TC-NTF-JOB-106 ไม่ต้องมีหน้าจอ | — |
| OQ-T1-15 | [ตอบบางส่วน 2026-11-18 · EX-mrr-112] นิยามตอบแล้ว: ผู้รับบางคนล้ม = บันทึก 'ส่งไม่สำเร็จ' ทั้งการจอง ไม่แยกรายคน การจองยังใช้ได้ งานรอบ 09:50 ไม่ส่งซ้ำ · ยังขาด fixture ที่ทำให้ SMTP ปฏิเสธเฉพาะผู้รับ U3 (mailpit v1.21.8 ในกอง dev ล้มได้ทั้งตัวเท่านั้น) → TC-NTF-JOB-110 เป็น test.fixme | Dev (fixture) |
| OQ-T1-16 | [เจ้าของตอบแล้ว 2026-11-18 · แก้ EX-118/120/122 ใน spec แล้ว · เขียน EX-mrr-124 แล้วและ validate แล้ว] ข้อความที่ถูกคือ 'ปฏิเสธการจองสำเร็จ' และ 'บันทึกการแก้ไขสำเร็จ' — (EX-mrr-118, 120, 122 แก้เติม 'สำเร็จ' แล้ว) · อีกข้อ: เปลี่ยนผลอนุมัติ→ปฏิเสธต้องส่ง Email ถึงผู้จองและผู้เข้าร่วมด้วย (ระบบทำแล้ว) · req เขียน EX-mrr-124 แล้ว (validated) · TC-NTF-UI010-102 ผ่านกับระบบจริง | req |
| OQ-T1-17 | [ตอบแล้ว 2026-11-18 · DEF-04 · BR-mrr-017@v2] ถ้อยคำ error เมื่อ RA ปฏิเสธโดยไม่ระบุเหตุผลคือ 'กรุณาระบุเหตุผล' (เจ้าของยืนยัน) · design รับแล้ว (ADR-010 ช่องเหตุผลบน UI-mrr-009 แบบเปิดใต้แถว · ADR-011 AC-mrr-126) · req เพิ่ม EX-mrr-123 (validated) · ผลต่อเคส: TC-AUD-UI010-112 ผูก EX-mrr-123 · TC-AUD-UI009-101 (หน้าจอจริง) | — |
| OQ-T1-18 | [ปิดแล้ว 2026-11-19 · ตรวจจากโค้ด+รันจริง] ระบบจัดอันดับเสมอกันตาม BR-mrr-006@v2 อยู่แล้ว: `utilization-report.service.ts` ฟังก์ชัน rank ('equal percentages share a rank and the next one skips past them (1, 1, 3)') · ตาราง utilization_report_lines มี unique เฉพาะ (report_id, room_id) ไม่มี unique บน rank · EX-125–127 ผ่านกับระบบจริง · สิ่งที่ไม่รู้: โค้ดนี้มีมาก่อน CHG-mrr-004 หรือเพิ่งแก้ (ไม่ได้ดูประวัติ git) | TC ของ EX-125–127 | Dev / QA (T3) |
| OQ-T1-19 | [ตอบแล้ว 2026-11-19 · ผู้ตอบ: ผู้ใช้ในเซสชัน QA (เจ้าของ) · **บันทึกใน req แล้ว: EX-mrr-128 (validated 2026-11-19)**] อันดับเท่ากันข้ามหน้าของตาราง (มากกว่า 50 ห้อง): เลขอันดับเท่ากันแม้ห้องที่เสมอกันอยู่คนละหน้า (ตามที่ design เขียนไว้ใน screens.json) · EX-mrr-128 เป็น boundary (R50/R51 อันดับ 50 คนละหน้า · R52 อันดับ 52) · เคส TC-RPT-RPT001-114 เขียนสคริปต์และรันผ่านแล้ว 2026-11-19 (fixture 51 ห้อง E2E Rpt P01–P51 เปิดใช้เฉพาะระหว่างเคส) · ขนาดหน้า 50 ห้องยืนยันกับโค้ดแล้ว (`UtilizationReportPage.tsx` PAGE_SIZE = 50 และรายงานนับทุกห้องที่ไม่ใช่ ARCHIVED) | BR-mrr-006@v2 · RPT-mrr-001 | req (บันทึก) / QA (เคส) |
| OQ-T1-09 | NFR-mrr-001–004 (โหลด 200 คน, HTTPS, uptime) ไม่ใช่ระดับ E2E — ไม่อยู่ในขอบเขต T1 รอบนี้ (ดู t2-coverage-report ช่องว่างข้อ 1 และ Q-mrr-004) | NFR | PO |
| OQ-T1-20 | [ตอบแล้ว · ตามที่ผู้ใช้ตอบในเซสชัน 2026-11-26: ส่งครั้งเดียว โดยงานเตือนรอบที่ 15 นาทีก่อนเริ่ม (ไม่ส่งทันทีตอนจอง) · ตามที่ผู้ใช้ตอบในเซสชัน 2026-11-27: ถ้ารอบของตัวจับเวลาผ่านไปก่อนบันทึกการจองเสร็จ ยอมรับให้รอบถัดไปเป็นผู้ส่ง (ช้าได้ราว 1 นาที)] TBD - Require Business Confirmation: BR-mrr-008@v1 กรณีจองตอนเหลือ 15 นาทีก่อนเริ่มพอดีและตรงกับรอบงานส่งเตือน ต้องได้อีเมลเตือนครั้งเดียวใช่ไหม และรอบไหนเป็นผู้ส่ง | TC-NTF-UI006-103 | BA / PO |
| OQ-T1-21 | [ปิดแล้ว 2026-11-26: EX-mrr-146 validated (ผู้ใช้ตรวจและตอบ "OK" ในเซสชัน)] ขอ EX สำหรับการแก้เฉพาะรายชื่อผู้เข้าร่วมตาม BR-mrr-007@v3 (ไม่ส่ง Email ถึงใคร รวมผู้ที่เพิ่มใหม่ใช่ไหม) | TC-NTF-UI008-110 | req |

## Next Actions

1. QA review เคสรอบ 2 (11 เคส) และตรวจว่า Expected ของเคสเดิมที่เปลี่ยนเป็น v2 ยังตรงกับ EX-019–022, 054–057, 066–067
2. Dev: ปรับระบบให้ตรง v2 (CHG-mrr-003) — หัวเรื่อง Email 'อนุมัติแล้ว' / 'ยกเลิกการจอง' · ส่ง Email ตอนปฏิเสธถึงผู้จองและผู้เข้าร่วม · ปฏิเสธต้องมีเหตุผลและบันทึกในร่องรอย · ป้ายร่องรอย 'ปฏิเสธการจอง' / 'ถอยผล' (ดู §B6) · req ยืนยันถ้อยคำ 'ปฏิเสธการจอง' และ 'บันทึกการแก้ไข' ของ EX ว่าตรงกับข้อความระบบหรือไม่
3. Dev: fixture ให้ SMTP ปฏิเสธเฉพาะผู้รับ U3 (OQ-T1-15) แล้วเปลี่ยน test.fixme ของ TC-NTF-JOB-110 เป็นเคสจริง
4. รัน T3 ตรวจผล + triage เมื่อรัน suite เต็ม (ผล §B6 เป็นการรันเฉพาะไฟล์ใหม่ ยังไม่ใช่ T3) · ร่าง defect ด้วย T4 หลัง QA ยืนยัน triage
5. ออกจากระบบ §B3 · เหลือพิสูจน์ AC-112 กับ API จริง · เคสอุปกรณ์เสริม §B4 รอ OQ-T1-13 (เคสอุปกรณ์ที่เลิกใช้)
6. รัน T2 ซ้ำเมื่อมีเคสเพิ่ม (ล่าสุด 2026-11-18 รอบ 2: t2-coverage-report.md)

## B10. สถานะ review เคสถาวรของ DEF-05 และเคส NFR (2026-11-24)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-24 · ขอบเขต: TC-NTF-UI007-101, TC-NTF-UI010-103, TC-NTF-UI009-104, TC-NTF-UI008-106, TC-NTF-UI008-107 (เคสถาวรของ DEF-05) และ TC-NFR-REQ001-103, 104, 105, 106** — ผู้ใช้แจ้งผล review ในเซสชัน QA (บันทึกโดย AI ตามคำแจ้ง) · ผลรันไม่ใช่การ review · ใช้เป็นหลักฐาน G1 ข้อ review ใน [t5-quality-gate-2026-11-24.md](t5-quality-gate-2026-11-24.md)

## B11. สถานะ review เคส BR-mrr-017@v3 (CHG-mrr-006) (2026-11-25)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: TC-AUD-UI010-114 (EX-mrr-129), TC-AUD-UI011-101 (EX-mrr-130), TC-AUD-UI011-102 (EX-mrr-131)** — ผู้ใช้แจ้งผล review ในเซสชัน QA (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม) · เคสเขียนใน `test/e2e/t1-round2.spec.ts` (commit `f913505`) ผลรัน chromium 2026-11-24 ผ่าน 3/3 และผ่านใน T7 Full 2026-11-25 (build `d73529c`) · ผลรันไม่ใช่การ review · เพิ่มแถวทั้ง 3 ลง `t1-test-cases.csv` แล้ว (127 → 130 เคส) · ใช้เป็นหลักฐาน G1 ข้อ review ใน [t5-quality-gate-2026-11-25.md](t5-quality-gate-2026-11-25.md)

## B12. เคส T5 F5 — ผู้จองที่ถูกปิดบังถูกตัดออกจากเมล (2026-11-25)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: TC-NTF-UI009-105, 106 · TC-NTF-UI010-104, 105, 106 · TC-NTF-JOB-111, 112, 113 (ผ่านทั้ง 8 เคส)** — ผู้ใช้แจ้งผลในเซสชัน QA หลังอ่าน §B12.1–B12.2 (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม · ข้อสังเกตที่ยังเปิดใน §B12.2 ไม่ได้ถูกปิดโดยการลงนาม) · ผลรันไม่ใช่การ review · แถว Tag ใน CSV ยังเป็น AI-generated (ที่มาของเคส) · ใช้เป็นหลักฐาน G1 ข้อ review ใน [t5-quality-gate-2026-11-25.md](t5-quality-gate-2026-11-25.md)

ที่มาและผลรันของเคส: เคสเขียนใน `test/e2e/t1-adr017-f5.spec.ts` (commit `a1f25b4`) · ผลรัน chromium บน `35bc4e0` ผ่าน 8/8 ในชุดเต็ม 205 ผ่าน 8 รอบ (flaky 0 · 2 รอบแรกใช้ชื่อชั่วคราว รอบที่ 3–8 ใช้รหัสทางการ · รอบที่ 4 หลังเพิ่ม assert เวลาสิ้นสุดใน TC-NTF-UI010-105 · รอบที่ 5–8 หลังเสริม assert ปฏิทินและรายการของฉัน) — ผลรันไม่ใช่การ review · รหัสทางการกำหนดวันเดียวกัน แทนชื่อชั่วคราวที่ใช้ใน 2 รอบแรก · `test/results.json` เป็นผลรอบที่ 8 และมีรหัสทางการ · เพิ่มแถวทั้ง 8 ลง `t1-test-cases.csv` แล้ว (130 → 138 เคส) · ที่มา: คำตอบของผู้ใช้ 2026-11-25 (ตัดผู้จองที่ปิดบังออกจากเมล · ไม่เหลือผู้รับ = ข้ามเมลแล้วสำเร็จต่อ) — ยังรอ design/req บันทึกทางการ จึงยังไม่มี EX/BR ให้อ้าง · red-before พิสูจน์ด้วย jest (22 เคสใน commit `35bc4e0`) และ E2E (§B12.2)

| TC ID | ชื่อชั่วคราวในรอบรัน | Requirement ID | Type | Priority | เส้นเมล |
|---|---|---|---|---|---|
| TC-NTF-UI009-105 | TC-APR-UI009-108 | BR-mrr-007@v2 / ADR-017 / T5-F5 | Exception | High | รออนุมัติ → ปฏิเสธ |
| TC-NTF-UI009-106 | TC-APR-UI009-109 | BR-mrr-007@v2 (1) / ADR-017 / T5-F5 | Exception | High | รออนุมัติ → อนุมัติ (ไม่เหลือผู้รับ) |
| TC-NTF-UI010-104 | TC-APR-UI011-104 | BR-mrr-007@v2 / ADR-017 / T5-F5 | Exception | High | เปลี่ยนผลอนุมัติ → ปฏิเสธ |
| TC-NTF-UI010-105 | TC-MYB-UI009-107 | BR-mrr-007@v2 / ADR-017 / T5-F5 | Exception | High | RA แก้เวลาแทน |
| TC-NTF-UI010-106 | TC-MYB-UI009-108 | BR-mrr-007@v2 / ADR-017 / T5-F5 | Exception | High | RA ยกเลิกแทน |
| TC-NTF-JOB-111 | TC-JOB-REM-101 | BR-mrr-007@v2 / BR-mrr-020@v2 / BR-mrr-023@v1 / ADR-017 / T5-F5 | Exception | High | เตือน 15 นาที (u2 ได้) |
| TC-NTF-JOB-112 | TC-JOB-REM-102 | BR-mrr-020@v2 / BR-mrr-023@v1 / ADR-017 / T5-F5 | Boundary | Medium | เตือน 15 นาที (ไม่เหลือผู้รับ · SENT) |
| TC-NTF-JOB-113 | TC-JOB-AUTO-101 | BR-mrr-016@v1 / ADR-017 / T5-F5 | Exception | Medium | ยกเลิกอัตโนมัติ (ไม่เหลือผู้รับ) |

เลขเลือกต่อจากรหัสที่ใช้อยู่แล้วในสคริปต์และเอกสาร (TC-NTF-UI009 ถึง -104 · TC-NTF-UI010 ถึง -103 · TC-NTF-JOB ถึง -110) · เคส "ไม่เหลือผู้รับ" ใช้ผู้เข้าร่วมที่ปิดบังด้วย เพราะระบบไม่ให้จองโดยไม่มีผู้เข้าร่วม

### B12.1 Pre-review (AI) ของเคส F5 ทั้ง 8 — 2026-11-25

**สถานะ ณ ตอนเขียน: AI pre-review เสร็จ · รอผู้ review (ต่อมา QA_Noppasorn review ผ่านทั้ง 8 เคส ดูหัวข้อ B12 ด้านบน)** · อ่าน `test/e2e/t1-adr017-f5.spec.ts` ทีละ assertion เทียบกับ Expected ใน CSV และคำตอบของผู้ใช้ 2026-11-25 · ไม่ใช่การลงนาม · ผลรัน (205 ผ่าน 3 รอบ) ไม่ใช่การ review

**ที่ตรวจแล้วดี:** (1) ผู้รับตรวจด้วย `toEqual([u2])` ไม่ใช่ "มี u2" จึงจับได้ทั้งเมลที่เกินและเมลที่ขาด (2) เคสที่ Expected ระบุสถานะ ตรวจสถานะการจองจริงผ่าน API (REJECTED / APPROVED / CANCELLED) และ reminder_status = SENT จาก DB (3) ผู้ใช้เป็นผู้ใช้สังเคราะห์ใหม่ทุกเคส ไม่แตะบัญชี seed ที่ใช้ร่วม (u2 และ ra1 ถูกใช้เป็นผู้เข้าร่วม/ผู้กระทำ ไม่ถูกปิดบัง) (4) เคส "ไม่มีเมล" มีเคสคู่ที่พิสูจน์ว่าเมลส่งได้ในสภาพเดียวกัน (ปฏิเสธและเตือนที่ถึง u2) (5) เคสไม่เหลือผู้รับใช้ผู้เข้าร่วมที่ปิดบังด้วย เพราะการจองต้องมีผู้เข้าร่วมอย่างน้อย 1 คน (ยืนยันจากการรันจริง)

| # | เคส | ข้อสังเกต | ระดับ | ข้อเสนอ |
|---|---|---|---|---|
| 1 | TC-NTF-UI010-105 | Expected เขียน "บันทึกสำเร็จ" แต่เคสตรวจแค่ HTTP 200 และผู้รับเมล **ไม่ได้ตรวจว่าเวลาสิ้นสุดถูกบันทึกจริง** | ต่ำ-กลาง | เพิ่ม assert เวลาสิ้นสุดใหม่ (อ่านจาก API หรือ DB) · หรือแก้ Expected ให้ตรงกับที่ตรวจ |
| 2 | TC-NTF-UI010-105/106 · TC-NTF-JOB-111/112 | เคสที่จองห้อง E2E Open Room ส่งเมล "จองสำเร็จ" ตอนสร้างการจองถึงผู้จองก่อนปิดบัง เคสล้างกล่อง mailpit ทันทีหลังจอง ถ้าเมลถึง mailpit ช้ากว่าการล้าง จะปนในผลและเคสล้ม (ไม่ใช่ผ่านเท็จ) | ต่ำ · ผ่านมา 3 รอบ ไม่เคยล้ม | รอให้เมล "จองสำเร็จ" ถึงก่อนล้าง (เหมือนที่ `t1-adr017` ทำกับเมลล็อกอิน) |
| 3 | TC-NTF-UI009-106 · TC-NTF-JOB-112 · TC-NTF-JOB-113 | เคสที่ยืนยัน "ไม่มีเมล" พึ่งการรอ 2.5 วินาที ถ้าเมลมาช้ากว่านั้นเคสจะผ่านเท็จ | ต่ำ · ยอมรับได้ | แบบเดียวกับเคส "ไม่มีเมล" เดิมของ `t1-adr017` · ไม่ต้องแก้ ถ้ายอมรับ |
| 4 | ทั้ง 8 เคส | **E2E ไม่เคยรันกับโค้ดก่อนแก้ (`f83de74`)** จึงยังไม่พิสูจน์ว่าเคสล้มเมื่อมี regression · red-before พิสูจน์ด้วย jest เท่านั้น | กลาง | รัน spec นี้กับ api ที่ build จาก `f83de74` แล้วดูว่าล้ม (ต้อง rebuild image สองครั้ง · ใช้เวลาประมาณ 10 นาที) |
| 5 | (ช่องว่างของ E2E) | E2E ไม่ครอบ (ก) การจองรออนุมัติที่กลายเป็นใช้ได้เมื่อห้องเลิกต้องอนุมัติ (เมล "จองสำเร็จ" และเตือนทันที ผู้จองถูกปิดบัง) (ข) ปฏิเสธ ยกเลิก และแก้เวลา ในกรณีไม่เหลือผู้รับเลย — สองกลุ่มนี้ครอบด้วย jest เท่านั้น | ต่ำ | ยอมรับว่า jest พอ หรือเพิ่มเคสใหม่ |
| 6 | ทั้ง 8 เคส | ยังไม่มี EX/BR ของ F5 ให้อ้าง (Q-ADR017-3 และ "ไม่เหลือผู้รับ = ข้ามเมล" ยังไม่ถูกบันทึกทางการ) Expected จึงอิงคำตอบของผู้ใช้ ซึ่งติดแท็ก [Explicit] ในแง่ผู้ตอบ แต่ยังไม่ใช่เอกสาร BR | ช่องว่างตามรอยทาง ไม่ใช่ defect | รอ design/req · เมื่อมี EX แล้วเพิ่มคอลัมน์ Requirement ID |
| 7 | ทั้ง 8 เคส | ค่า Priority (High/Medium) และ Type (Exception/Boundary) เป็นการเลือกของ AI [Recommended] | ข้อมูล | QA ปรับได้ |
| 8 | ทั้ง 8 เคส | ผู้ใช้และการจองสังเคราะห์ค้างใน dev DB (หัวข้อ `E2E ADR017 F5`) | ข้อมูล | อยู่ในเงื่อนไขล้างการจอง `E2E%` ของ T5 ข้อ 6 อยู่แล้ว |

ไม่พบข้อที่ทำให้เคสผ่านเท็จในเส้นทางที่ตรวจสถานะ/ผู้รับ · ข้อ 1 และข้อ 4 เป็นข้อที่ควรตัดสินก่อนลงนาม
### B12.2 ผลหลัง pre-review — ข้อ 1 และข้อ 4 (2026-11-25)

**สถานะ: pre-review เสร็จ · ข้อ 1 และข้อ 4 ดำเนินการแล้ว · ต่อมา QA_Noppasorn review ผ่านทั้ง 8 เคส (2026-11-25 ตามที่ผู้ใช้แจ้ง)** (ผู้ใช้เลือกให้ทำข้อ 1 และข้อ 4 ก่อนลงนาม)

| ข้อ | สิ่งที่ทำ | ผล |
|---|---|---|
| 1 | เพิ่ม assert ใน TC-NTF-UI010-105: เวลาสิ้นสุดในฐานข้อมูลเท่ากับค่าใหม่ที่ส่ง (อ่านด้วย psql) แล้วรันชุด chromium เต็มใหม่ | ผ่าน · **205 ผ่าน · 0 ล้ม · 1 ข้าม · flaky 0** (รอบที่ 4 บน `35bc4e0`) · `test/results.json` เป็นรอบนี้ |
| 4 | red-before ของ E2E: สร้าง worktree ที่ `f83de74` (ก่อนแก้ F5) build api image จากรุ่นนั้น (ยืนยันว่าโค้ดที่รันไม่มี `deliver()`) แล้วรัน `t1-adr017-f5.spec.ts` | **ล้มทั้ง 8 เคส** ด้วยเหตุผลที่ถูก: 5 เคสที่ควรเหลือแค่ u2 มี `masked-…@mrr.invalid` เป็นผู้รับเกินมา · 3 เคสที่ควรไม่มีเมล (TC-NTF-UI009-106, TC-NTF-JOB-112, TC-NTF-JOB-113) มีเมลหลุดออก 1 ฉบับ · จากนั้นคืน api เป็นรุ่นปัจจุบัน (มี `deliver()` 8 จุด) ลบ worktree แล้วรันชุดเต็มข้างบน |

**ข้อ 2, 3, 5, 6, 7, 8 — ผู้ใช้ตัดสิน 2026-11-26 (Q-5) ตามข้อเสนอ:** ยอมรับข้อ 2, 3, 5, 7 · ข้อ 6 แก้ Requirement ID ใน CSV จาก BR-mrr-007@v2 เป็น @v3 แล้ว (6 แถว · TC-NTF-JOB-112/113 ไม่ได้อ้าง BR-mrr-007) · ข้อ 8 อยู่ในงานล้าง `E2E%` ก่อนปล่อยจริง · ข้อความเดิม: ข้อ 2, 3, 5, 6, 7, 8 ไม่เปลี่ยน (ยอมรับได้หรือรอ design/req ตามที่ระบุใน §B12.1) · ข้อ 2 ยังเป็นความเสี่ยงต่ำที่ไม่ได้แก้ · red-before ของ E2E รันด้วย reporter แบบ list จึงไม่มีไฟล์ผลเก็บไว้ (หลักฐานคือบันทึกนี้)

## B13. เคสหน้าจอปฏิทิน (BR-mrr-021) — TC-CAL-UI005-109 และ 110 (2026-11-25)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: TC-CAL-UI005-109 และ 110 (เคสใหม่) กับการแก้ assert ของ TC-CAL-UI005-101, 102, 103, 104 (ผ่านทั้ง 6)** — ผู้ใช้แจ้งผลในเซสชัน QA หลังอ่านหลักฐานในไฟล์ผลสุ่มอ่านและหัวข้อนี้ (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม) · ผลรันไม่ใช่การ review · แถว Tag ใน CSV ยังเป็น AI-generated (ที่มาของเคส) · เพิ่มจากข้อสังเกต 3 ของ [t5-critical-assertion-sample-2026-11-25.md](t5-critical-assertion-sample-2026-11-25.md): เคส API ของ BR-021 (101–104) พิสูจน์ข้อมูล แต่ไม่ได้ตรวจคำว่า "ไม่ว่าง" บนหน้าจอ · เคสอยู่ใน `test/e2e/t1-roles.spec.ts` · ผ่านในชุดเต็ม chromium 207 ผ่านรอบที่ 7 บน `35bc4e0` (ผลรันไม่ใช่การ review) · เพิ่มแถวทั้ง 2 ลง `t1-test-cases.csv` แล้ว (138 → 140 เคส) · **พิสูจน์ด้วย mutation:** เปลี่ยนข้อความ "ไม่ว่าง" ใน `CalendarPage.tsx` ชั่วคราวเป็นข้อความอื่น (build web · คืนโค้ดแล้ว ไม่ได้ commit) → -109 ล้ม และ -110 ล้ม (รันคู่กับ -104 เพราะ -110 ใช้การจองของ -104) ขณะที่ -101 ถึง -104 ผ่านเหมือนเดิม

| TC ID | Requirement ID | Type | Priority | ตรวจอะไรบนหน้าจอ |
|---|---|---|---|---|
| TC-CAL-UI005-109 | BR-mrr-021@v1 / EX-mrr-070 | Negative | Critical | u4 เห็นช่องของ u1 (ห้องไม่ต้องอนุมัติ) เป็นช่องของผู้อื่น หัวข้อ "ไม่ว่าง" ไม่มีช่องผู้จอง/ผู้เข้าร่วม ข้อความในช่องไม่มีหัวข้อหรือชื่อ |
| TC-CAL-UI005-110 | BR-mrr-021@v1 / EX-mrr-071 | Negative | Critical | เหมือนกัน แต่การจองรออนุมัติ (ห้องที่ต้องอนุมัติ) ข้อความไม่มี "รออนุมัติ" หรือ PENDING |

ข้อจำกัด: ตรวจเฉพาะการ์ดของช่องนั้น (ตามช่วงเวลา) ในมุมมองวัน · มุมมองสัปดาห์/เดือนไม่ได้ตรวจ · Priority Critical เป็นการเลือกของ AI [Recommended] ตามระดับของ -101..104

## B14. BR-mrr-007@v3 (CHG-mrr-007) — ผูก EX-mrr-132..135 กับเคส และเคสเสริม 3 เคส (2026-11-25)

**การผูกเคสเดิม: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: EX-mrr-132 → TC-MYB-UI007-106 · EX-mrr-133 → TC-NTF-JOB-111 · EX-mrr-135 → TC-NTF-JOB-112** — ผู้ใช้แจ้งในเซสชัน (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม) · ผลรันไม่ใช่การ review · การผูกอยู่ใน `docs/qa/e2e-ex-map.json`

**เคสเสริม 3 เคส: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: TC-MYB-UI007-107 · TC-NTF-JOB-114 · TC-NTF-UI010-107** — ผู้ใช้แจ้งผลในเซสชัน QA (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม · ผลรันไม่ใช่การ review) · เพิ่มตามที่ผู้ใช้ตัดสิน 2026-11-25 (Open Questions ข้อ 1–2 ของการผูก): EX-132 และ EX-133 ตรงบางส่วน (ไม่ตรวจข้อความที่ผู้ใช้เห็นและหัวเรื่อง · ใช้บัญชีที่ถูกปิดบังทุกคน จึงแยกไม่ออกว่าระบบตัดเพราะ `active` หรือเพราะ email เปลี่ยน · EX-133 มีผู้เข้าร่วมสองคน) และ EX-134 ไม่มีเคส · เคสอยู่ใน `test/e2e/t1-inactive-recipients.spec.ts` · ผู้ใช้สังเคราะห์ถูกตั้ง `active=false` ด้วย psql **โดย email คงเดิม** · เพิ่มแถวลง `t1-test-cases.csv` แล้ว (140 → 143 เคส)

| TC ID | Requirement ID | Type | Priority | ตรวจอะไร |
|---|---|---|---|---|
| TC-MYB-UI007-107 | BR-mrr-007@v3 / EX-mrr-132 | Exception | High | ผู้จองยกเลิก · ผู้เข้าร่วมคนหนึ่งไม่ active · ข้อความ 'ยกเลิกการจองสำเร็จ' · CANCELLED · เมล 1 ฉบับ หัวเรื่องขึ้นต้น '[จองห้องประชุม] ยกเลิกการจอง: <หัวข้อ> · ' · ผู้รับ = u1, u2 เท่านั้น |
| TC-NTF-JOB-114 | BR-mrr-007@v3 / EX-mrr-133 | Exception | High | งานเตือน 15 นาที · ผู้จองไม่ active · ผู้เข้าร่วม u2, u3 · หัวเรื่องขึ้นต้น '[จองห้องประชุม] ใกล้ถึงเวลาประชุม: <หัวข้อ> · ' · ผู้รับ = u2, u3 เท่านั้น · SENT |
| TC-NTF-UI010-107 | BR-mrr-007@v3 / EX-mrr-134 | Boundary | Medium | RA ยกเลิกแทนหลังเริ่ม 30 นาที · ผู้จองและผู้เข้าร่วมไม่ active ทั้งคู่ · 'ยกเลิกการจองสำเร็จ' · CANCELLED · ไม่มีเมลยกเลิกถึงใคร |

ผลรัน: chromium ผ่าน 3/3 (2026-11-25 · api image จาก `35bc4e0` · Docker stack mrr) — รันเฉพาะไฟล์นี้ ไม่ได้รันชุดเต็ม · รอบแรกล้มทั้ง 3 เพราะเคสเขียนผิด (นับเมล 'จองสำเร็จ' ของเคสเดียวกัน · RA ยกเลิกแทนก่อนเริ่มได้ 409) แก้แล้ว ไม่ใช่ข้อบกพร่องของระบบ · **negative check:** กลับ expectation ในสำเนาชั่วคราว (ใส่ email ของบัญชีที่ไม่ active เป็นผู้รับที่คาด · คาดเมลยกเลิก 1 ฉบับ) → ล้มทั้ง 3 · สำเนาลบแล้ว · ไม่ได้ทำ mutation ที่โค้ดระบบ

**EX-mrr-134 ถูกแก้ระหว่างทำ (ADR-018):** given ฉบับแรกที่ AI ร่างขัดระบบสองจุด — 'ไม่มีผู้เข้าร่วม' ขัด BR-mrr-002@v1 / EX-mrr-007 และ 'ขณะนี้ 16/10 15:00' (ก่อนเริ่ม) ขัด BR-mrr-009@v1 / EX-mrr-028 (RA ยกเลิกแทนได้เมื่อเริ่มแล้ว · api ตอบ 409) · เจ้าของอนุมัติให้แก้เป็น 'ผู้เข้าร่วม U2 · บัญชีของ U1 และ U2 ไม่ active ทั้งคู่ · ขณะนี้ 17/10 10:30' (when และ then คงเดิม) · design แก้ given ของ AC-mrr-137 ตาม แล้วเซ็น `functions.json` ใหม่

ข้อจำกัด: ตรวจที่ระดับ API (ข้อความในคำตอบของ api) ไม่ได้เปิดหน้าจอ · หัวเรื่องตรวจส่วนต้นถึงหัวข้อ (แบบเดียวกับ t1-round2) ไม่ได้ตรวจห้อง วัน และเวลาท้ายหัวเรื่อง · Priority เป็นการเลือกของ AI [Recommended]

## B15. T1 รอบ BR-mrr-007@v3 — ช่องว่างเชิงลึกของ "ตัดผู้รับที่ไม่ active" (2026-11-25)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้review: QA_Noppasorn · 2026-11-25 · ขอบเขต: 7 เคสของ §B15 (UI009-107/108 · UI008-106 · JOB-115/116/117 · UI007-108)** — ผู้ใช้แจ้งในเซสชัน QA (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม) · เขียนสคริปต์แล้วใน `test/e2e/t1-inactive-recipients.spec.ts` · **ผลรัน 2026-11-25: ผ่านทั้ง 10 เคสของไฟล์ (เดิม 3 + ใหม่ 7) และผ่านในชุดเต็ม chromium (218 เคส · 217 ผ่าน · 1 ข้าม · flaky 0)** · negative check กับสำเนา (กลับ expectation 5 จุด) ล้ม 5 เคส: UI009-108 · UI008-106 · JOB-115 · JOB-117 · UI007-108 — **UI009-107 และ JOB-116 ยังไม่ได้ทำ negative check** (เป็นเคส 'ไม่มีเมล' ชนิดเดียวกับ F5)

**ขอบเขต (ผู้ใช้เลือก):** BR-mrr-007@v3 · EX-mrr-132..135 ผูกกับเคสครบแล้ว (§B14) เคสในรอบนี้เพิ่มเฉพาะที่ EX ยังไม่คลุม · ทุกเคส Tag = AI-generated · Data Source = real · **ยังไม่เขียนสคริปต์ ยังไม่รัน ยังไม่ผ่าน QA review** · เพิ่มแถวลง `t1-test-cases.csv` แล้ว (143 → 150 เคส: 5 เคสแรก + 2 เคสจากคำตอบ OQ ข้อ 2–3 ด้านล่าง)

**A) Test Condition** (BR-mrr-007@v3 ข้อความ: ผู้รับที่ไม่ active ถูกตัดทุกกรณี · ไม่เหลือผู้รับ = ไม่ส่งเมลและสำเร็จตามปกติ)

| Condition | เหตุการณ์ → ผู้รับตามกฎ | ที่ครอบแล้ว (inactive ไม่ปิดบัง) | ช่องว่าง |
|---|---|---|---|
| C1 | (1) อนุมัติ → ผู้จอง | — | ผู้จองไม่ active |
| C2 | (2) เตือน 15 นาที → ผู้จอง+ผู้เข้าร่วม | JOB-114 (ผู้จองไม่ active) | ผู้เข้าร่วมทั้งหมดไม่ active · ไม่เหลือผู้รับ |
| C3 | (3) เปลี่ยนเวลา → ผู้จอง+ผู้เข้าร่วม | — (UI010-105 ครอบเฉพาะผู้จองที่ปิดบัง) | ผู้เข้าร่วมคนหนึ่งไม่ active |
| C4 | (3) ยกเลิก → ผู้จอง+ผู้เข้าร่วม | UI007-107 · UI010-107 | — |
| C5 | (3) ปฏิเสธ → ผู้จอง+ผู้เข้าร่วม | — (UI010-104 ครอบเฉพาะผู้จองที่ปิดบัง) | ผู้จองไม่ active |

**B) Test Case ใหม่ 5 เคส** (รายละเอียดครบ 17 คอลัมน์ใน CSV)

| TC ID | Requirement ID | Type | Priority | ตรวจอะไร |
|---|---|---|---|---|
| TC-NTF-UI009-107 | BR-mrr-007@v3 / EX-mrr-115 | Boundary | High | RA อนุมัติ · ผู้จองไม่ active · ไม่มีเมลถึงใคร · CONFIRMED |
| TC-NTF-UI009-108 | BR-mrr-007@v3 ข้อ (3) | Exception | High | RA ปฏิเสธ · ผู้จองไม่ active · ผู้เข้าร่วม active · เมลถึงผู้เข้าร่วมคนเดียว · REJECTED |
| TC-NTF-UI008-106 | BR-mrr-007@v3 / EX-mrr-021 | Exception | High | ผู้จองเปลี่ยนเวลา · ผู้เข้าร่วมคนหนึ่งไม่ active · เมลถึง u1 และ u2 เท่านั้น |
| TC-NTF-JOB-115 | BR-mrr-007@v3 / EX-mrr-133 | Boundary | Medium | เตือน · ผู้จอง active · ผู้เข้าร่วมทั้งหมดไม่ active · เมลถึงผู้จองคนเดียว · SENT |
| TC-NTF-JOB-116 | BR-mrr-007@v3 / EX-mrr-135 | Boundary | Medium | เตือน · ทั้งสองฝ่ายไม่ active (ไม่ปิดบัง) · ไม่มีเมล · SENT · รันซ้ำไม่เตือนซ้ำ |
| TC-NTF-JOB-117 | BR-mrr-016@v1 / BR-mrr-007@v3 | Boundary | High | ยกเลิกอัตโนมัติ · ผู้จองไม่ active · ไม่มีเมล · CANCELLED · ไม่ลองซ้ำ (ใหม่จากคำตอบ OQ ข้อ 2) |
| TC-MYB-UI007-108 | BR-mrr-007@v3 / EX-mrr-132 | Positive | Medium | ผู้เข้าร่วมที่เปิด active กลับ ได้รับเมลยกเลิกตามปกติ (ใหม่จากคำตอบ OQ ข้อ 3) |

**C) Test Data Requirement:** ผู้ใช้สังเคราะห์ใหม่ต่อรอบ (`e2e.inact.*.<RUN>@mrr.local`) ตั้ง `active=false` ด้วย psql โดยคง email แบบเดียวกับ `t1-inactive-recipients.spec.ts` · ห้องที่ต้องอนุมัติ 1 ห้อง (UI009-107/108) · นาฬิกา api เลื่อนได้ (JOB-115/116) · ผลข้างเคียง: การจอง E2E inactive สะสมใน dev DB เพิ่มทุกรอบ

**D) Open Questions — ผู้ใช้ตอบแล้ว 2026-11-25** (บันทึกตามคำตอบ · ผู้ใช้ไม่ได้ระบุว่าตอบในบทบาท PO/BA)

| # | คำถาม | คำตอบ | ผลต่อเคส |
|---|---|---|---|
| 1 | ข้อ (1) อนุมัติ ผู้จองไม่ active ไม่เหลือผู้รับ — ข้อความ/สถานะเหมือน EX-mrr-134 หรือไม่ | **เหมือน** | Expected ของ UI009-107 ล็อกแล้ว (สำเร็จ ข้ามเมล) |
| 2 | งานยกเลิกอัตโนมัติ (BR-mrr-016) และเมลอื่นนอก (3) ต้องตัดผู้จองที่ไม่ active ด้วยหรือไม่ | **ตัดที่ไม่ active** | เพิ่ม TC-NTF-JOB-117 · เมล "จองสำเร็จ" ตอนสร้างไม่ออกแบบเคส (ผู้จองต้องล็อกอินอยู่ จึง active เสมอ [Inferred]) |
| 3 | บัญชีที่เปิด active กลับ ต้องได้รับเมลถัดไปตามปกติหรือไม่ | **ปกติ** | เพิ่ม TC-MYB-UI007-108 |

**ที่ยังต้องทำฝั่ง req:** BR-mrr-016@v1 ไม่มีข้อความเรื่องตัดผู้รับที่ไม่ active และไม่มี EX รองรับ (BR-mrr-007@v3 เขียนเฉพาะเหตุการณ์ข้อ 1–3) และกฎ "เปิด active กลับ" ยังไม่มีใน BR · เคส JOB-117 / UI007-108 จึงอ้างคำตอบของผู้ใช้เป็นแหล่ง [Explicit จากคำตอบ ไม่ใช่จาก BR/EX] จนกว่า req จะบันทึก (ถ้าต้องบังคับตามกระบวนการ ต้องผ่าน /req:change)

**Next Actions**
1. ~~QA review 7 เคส~~ เสร็จแล้ว (QA_Noppasorn ตามที่ผู้ใช้แจ้ง) · ~~เขียนสคริปต์~~ เสร็จแล้วใน `test/e2e/t1-inactive-recipients.spec.ts`
2. ส่งคำขอไป req ให้บันทึกคำตอบข้อ 2–3 (BR-mrr-016 / BR-mrr-007) และผูก EX ให้เคสเหล่านี้
3. รัน T2 ซ้ำหลังเขียนสคริปต์

### B15.1 ข้อสังเกตจากการเขียนสคริปต์ (2026-11-25)

| # | ข้อสังเกต | สถานะ |
|---|---|---|
| 1 | **สถานะหลังอนุมัติคือ `APPROVED` ไม่ใช่ `CONFIRMED`** — ช่อง Expected ของ TC-NTF-UI009-107 ใน CSV เขียน CONFIRMED (ที่ QA review แล้ว) สคริปต์ตรวจ `APPROVED` ตามที่ F5 (TC-NTF-UI009-106) ใช้ · ผมไม่ได้แก้ข้อความที่ review แล้ว | **ผู้ใช้ตอบ APPROVED (2026-11-25) — แก้ CSV แล้ว** |
| 2 | **แก้เวลาของการจองที่มีผู้เข้าร่วมไม่ active: ถ้าส่ง `attendeeIds` เดิมกลับมา api ตอบ 400 "ไม่พบผู้เข้าร่วมบางคนในรายชื่อผู้ใช้"** — เกิดตอนฟอร์มแก้ไขส่งรายชื่อเดิมซ้ำ (ผู้เข้าร่วมถูกตั้ง active=false หลังจอง) · สคริปต์ UI008-106 จึงไม่ส่ง `attendeeIds` (api ถือว่าคงเดิม) และทดสอบที่ระดับ API ไม่ใช่หน้าจอ · ไม่รู้ว่าเป็นพฤติกรรมที่ตั้งใจหรือไม่ — TBD - Require Business Confirmation: ผู้จองต้องแก้เวลาได้ไหมเมื่อมีผู้เข้าร่วมที่ไม่ active ในรายชื่อ (ยังไม่ได้เปิด Q-mrr/DQ-mrr) | **ผู้ใช้ตอบ: แก้ได้ (2026-11-25)** — ระบบปัจจุบันตอบ 400 จึงขัดกับคำตอบ · เป็นข้อบกพร่องที่ยังไม่มีเคสพิสูจน์ (UI008-106 ใช้วิธีไม่ส่ง `attendeeIds` เลี่ยงอยู่) · ยังไม่ได้ร่าง defect/เคสใหม่ รอผู้ใช้สั่ง |
| 3 | TC-NTF-UI009-108 ตรวจร่องรอย (action REJECT + เหตุผล) ผ่านฐานข้อมูล ไม่ได้ตรวจป้ายบน UI-mrr-010 | ข้อจำกัด |

### B15.2 เคสพิสูจน์ DEF-07 (2026-11-25)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-25 · ขอบเขต: TC-MYB-UI008-102 · TC-NTF-UI008-108** — ผู้ใช้แจ้งในเซสชัน QA (บันทึกโดย AI ตามคำแจ้ง · AI ไม่ได้เป็นผู้ลงนาม) · ผ่านในชุดเต็ม chromium รอบที่ 10 บน `25ebf26` (220 เคส · 219 ผ่าน · 1 ข้าม · flaky 0) โดย 2 เคสนี้ผ่านเพราะ `test.fail()`

| TC ID | Requirement ID | Type | Priority | ตรวจอะไร |
|---|---|---|---|---|
| TC-MYB-UI008-102 | DEF-07 / BR-mrr-003@v1 | Positive | High | ผู้จองแก้หัวข้อ ส่งรายชื่อเดิมที่มีผู้ไม่ active → 200 · หัวข้อเปลี่ยนใน DB |
| TC-NTF-UI008-108 | DEF-07 / BR-mrr-007@v3 | Positive | High | ผู้จองเปลี่ยนเวลา ส่งรายชื่อเดิม → 2xx · เมลถึง u1 และ u2 เท่านั้น |

- **เปลี่ยนเลขหลัง review:** เคสเปลี่ยนเวลาเดิมใช้ `TC-NTF-UI008-107` ซึ่งซ้ำกับเคสถาวรของ DEF-05 (§B10) ที่ AI ตั้งซ้ำ → เปลี่ยนเป็น `TC-NTF-UI008-108` ตามที่ผู้ใช้เลือกในเซสชัน (เนื้อหาเคสไม่เปลี่ยน · `test/results.json` รอบที่ 10 ใช้เลขเดิม · รอบที่ 11 ใช้ `-108` แล้ว)
- Expected มาจากคำตอบผู้ใช้ "แก้ได้" (2026-11-25) ไม่ใช่ BR/EX · ตรวจระดับ API ไม่ได้เปิดฟอร์มแก้ไขบนหน้าจอ
- **red ยืนยันแล้ว:** ไม่มี `test.fail()` เคสล้มทั้งคู่ด้วย 400 "ไม่พบผู้เข้าร่วมบางคนในรายชื่อผู้ใช้" (Expected 200 / < 300) ตรงกับ DEF-07
- ในสเปกใส่ `test.fail()` ไว้ → ชุดเต็มยังเขียวขณะ defect เปิด · **เมื่อ dev แก้แล้ว Playwright จะรายงานเคสนี้ล้ม ("คาดว่าล้มแต่ผ่าน") → ให้ลบ `test.fail()` ออกแล้วปิด DEF-07**
- **2026-11-26: แก้แล้ว `80a4e96`** — หลัง rebuild ทั้งสองเคสรายงาน "Expected to fail, but passed" · เอา `test.fail()` ออกแล้ว · ผ่านในชุดเต็ม chromium รอบที่ 11 (220 เคส · 219 ผ่าน · 1 ข้าม · flaky 0) · ตัวเคสไม่เปลี่ยน (ลบเฉพาะบรรทัด `test.fail`) · [T7](t7-regression-def07-2026-11-26.md)
- ข้อควรระวัง: ตัวเลข Playwright นับ 2 เคสนี้เป็น "ผ่าน" (expected) ทั้งที่พิสูจน์ defect ที่ยังเปิด — T5 ไม่ควรนับเป็นหลักฐานว่าระบบถูก

### B15.3 เคส E2E ของ BR-mrr-002@v2 หลังปิด DEF-07 (2026-11-26)

**สถานะ: QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI บันทึกตามคำแจ้ง ไม่ได้ลงนามแทน) · ขอบเขต: TC-MYB-UI008-102 (assert ที่เพิ่ม) · TC-MYB-UI008-103 · TC-MYB-UI008-104 · TC-APR-UI010-111** · ผู้ใช้เลือกให้เพิ่มเคส E2E แทนการยอมรับ unit test (2026-11-26) · ผล 2026-11-26: ผ่าน (t1-inactive-recipients.spec.ts 15/15 หลังแก้ 80a4e96) · ชุดเต็ม chromium รอบที่ 12: 223 เคส · 222 ผ่าน · 1 ข้าม · flaky 0

| TC ID | Requirement ID | Type | Priority | ตรวจอะไร |
|---|---|---|---|---|
| TC-MYB-UI008-102 (เพิ่ม assert) | EX-mrr-136 · AC-mrr-139 · BR-mrr-002@v2 | Positive | High | เดิม + ผู้เข้าร่วมที่ไม่ active ยังอยู่ใน `booking_attendees` หลังบันทึก |
| TC-MYB-UI008-103 | EX-mrr-137 · AC-mrr-140 · BR-mrr-002@v2 | Negative | High | เพิ่ม U4 (ไม่ active ไม่อยู่ในรายชื่อ) → 400 · รายชื่อคงเดิม |
| TC-APR-UI010-111 | EX-mrr-138 · AC-mrr-141 · BR-mrr-002@v2 | Positive | High | RA แก้แทนระหว่างประชุม เลื่อนเวลาสิ้นสุด รายชื่อเดิม → 200 · end_at ใหม่ · รายชื่อคงเดิม |
| TC-MYB-UI008-104 | EX-mrr-139 · AC-mrr-142 · BR-mrr-002@v2 | Boundary | High | เอา U3 ออกแล้วบันทึก จากนั้นเพิ่มกลับ → 400 · เหลือ u2 |

- TC-MYB-UI008-102 review แล้วเมื่อ 2026-11-25 · assert ที่เพิ่มรอบนี้ review แล้ว 2026-11-26
- **ไม่ได้แสดง red ของเคสใหม่:** 103 และ 104 เป็นเคสปฏิเสธที่ผ่านทั้งก่อนและหลังแก้ (พฤติกรรมเดิมถูกอยู่แล้ว · unit test คู่กันก็ผ่านก่อนแก้) · 111 และ assert ใหม่ของ 102 ไม่ได้รันกับโค้ดก่อนแก้ (unit test AC-mrr-141 ล้มก่อนแก้ด้วย 400)
- ตรวจที่ระดับ API ไม่ได้เปิดฟอร์มแก้ไขบนหน้าจอ · ไม่มีเคสของคำขอแก้ไขหลังจบประชุมใน E2E (มีใน unit test)

### B15.4 DEF-08 และเคสหน้าจอ Q-6 (2026-11-26)

**สถานะ: QA review เสร็จสมบูรณ์ (completed) · ผู้ review: QA_Noppasorn · 2026-11-26 · ขอบเขต: TC-APR-UI011-104 · TC-MYB-UI008-105** (ผู้ใช้แจ้งในเซสชัน · AI บันทึกตามคำแจ้ง ไม่ได้ลงนามแทน) · ผล 2026-11-26: ผ่าน (ชุดเต็ม chromium รอบที่ 13 · 5d3fbcb) (225 เคส · 224 ผ่าน · 1 ข้าม · flaky 0) · [T7](t7-regression-def08-2026-11-26.md)

| TC ID | Requirement ID | Type | Priority | ตรวจอะไร |
|---|---|---|---|---|
| TC-APR-UI011-104 | DEF-08 · EX-mrr-140 · AC-mrr-143 · BR-mrr-002@v2 | Negative | High | RA2 อนุมัติคำขอที่เพิ่ม U3 ซึ่งไม่ active แล้ว → 400 · ผู้เข้าร่วมคงเดิม · คำขอยัง PENDING (เคสปฏิเสธคำขอของตัวเองตอนจบ) |
| TC-MYB-UI008-105 | Q-6 · EX-mrr-136 · AC-mrr-139 · BR-mrr-002@v2 | Positive | High | **ผ่านหน้าจอ** UI-mrr-008: ผู้ไม่ active แสดงในรายชื่อ แก้หัวข้อ กดบันทึก → บันทึกการแก้ไขสำเร็จ · ผู้เข้าร่วมคงเดิม |

- TC-APR-UI011-104 ครั้งแรกได้ 500 แทน 400 — controller ไม่แปลง `BookingInvalid` (แก้ใน `5d3fbcb`) · TC-MYB-UI008-105 ไม่ได้แสดง red
- ข้อสังเกต: คำขอแก้ไขค้าง PENDING ใน dev DB สะสม (22 รายการหลังรอบที่ 13) · TC-APR-UI011-103 และ TC-AUD-UI011-101 หาคำขอจากหน้าแรกของ API-017 จึงเปราะ — **แก้แล้ว 2026-11-26:** `global-setup.ts` ล้างคำขอค้างของการจอง E2E ก่อนทุกรอบ (Q-8) · รอบที่ 14 ผ่านครบ

### B15.5 EX-mrr-141..145 (R-2 · R-5 · ADR-021) — ผูกเคสเดิมและเคสใหม่ (2026-11-26)

ที่มา: req เพิ่ม EX-mrr-141..145 (SRC-045) · design AC-mrr-144..148 (ADR-021) · dev re-cut `4382688`

| TC | EX / AC | ไฟล์ | สิ่งที่ทำ |
|---|---|---|---|
| TC-NTF-UI007-101 | EX-mrr-141 / AC-mrr-144 | t1-partial-reject.spec.ts | ผูก EX ในชื่อเคส · เพิ่มแถว CSV |
| TC-NTF-UI010-103 | EX-mrr-142 / AC-mrr-145 | t1-partial-reject.spec.ts | ผูก EX ในชื่อเคส · เพิ่มแถว CSV |
| TC-NTF-UI009-104 | EX-mrr-143 / AC-mrr-146 | t1-partial-reject.spec.ts | ผูก EX ในชื่อเคส · เพิ่มแถว CSV |
| TC-NTF-UI008-109 | EX-mrr-144 / AC-mrr-147 | t1-partial-reject.spec.ts | **เปลี่ยนรหัสจาก TC-NTF-UI008-106** (ซ้ำกับเคสใน t1-inactive-recipients · ผู้ใช้เลือก) · อ้าง BR-mrr-007@v3 แทน @v2 · เพิ่มแถว CSV |
| TC-NTF-UI008-107 | EX-mrr-065 | t1-partial-reject.spec.ts | เคสทางออกของ DEF-05 Q3 · เพิ่มแถว CSV (ยังไม่เคยมี) |
| TC-APR-UI011-105 | EX-mrr-145 / AC-mrr-148 | t1-inactive-recipients.spec.ts | **เคสใหม่** — อนุมัติคำขอแก้ไขที่เลื่อนเวลาสิ้นสุด → เวลาเปลี่ยน · ไม่มี Email ถึงผู้จองหรือผู้เข้าร่วม |

ผลรัน 2026-11-26: `t1-partial-reject` + `t1-inactive-recipients` บน chromium **23 passed** (stack rebuild `--build`) · ทุกเคสพิมพ์ `Error response from daemon: No such container: mrr-smtp-reject-u3` ตอนเก็บกวาด — มาจาก `stopPartialRejectMail()` ลบ container ที่หยุดไปแล้ว ไม่ทำให้เคสล้ม

**QA review: ผ่าน — QA_Noppasorn 2026-11-26** (ผู้ใช้แจ้งในเซสชัน · ครอบ 6 เคสและการผูกใน e2e-ex-map · AI บันทึกตามคำแจ้ง ไม่ได้ลงนามแทน)

## B16. ปรับป้ายรุ่นกฎใน Requirement ID (2026-11-26)

**สถานะ: AI แก้ป้ายตามที่ผู้ใช้เลือกในเซสชัน ("แก้ CSV + md") · QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน · ครอบเฉพาะการแก้ป้ายใน §B16)** · แก้เฉพาะช่อง Requirement ID ไม่แก้ Expected Result และไม่ได้รันเทสต์ · CSV 21 แถว · ตาราง §B2 ในไฟล์นี้ 17 แถว (อีก 4 แถวไม่มีในตารางนั้น)

| กลุ่ม | TC | ป้ายเดิม → ใหม่ | หลักฐาน |
|---|---|---|---|
| BR-mrr-007 มี EX (9) | TC-NTF-JOB-101 · TC-NTF-UI008-101, 102, 105 · TC-NTF-UI006-102 · TC-NTF-UI009-102, 103 · TC-NTF-UI010-101, 102 | @v2 → @v3 | CHG-mrr-007: เจ้าของยืนยันทีละข้อว่า EX-mrr-019..022 · 114..118 · 124 ยังพิสูจน์ @v3 |
| BR-mrr-017 มี EX (9 · TC-NTF-UI009-103 อยู่ทั้งสองกลุ่ม) | TC-AUD-UI010-101..104, 109..112 · TC-NTF-UI009-103 | @v2 → @v3 | CHG-mrr-006: เจ้าของยืนยันทีละข้อว่า EX-mrr-054..057 · 118 · 120..123 ยังพิสูจน์ @v3 |
| BR-mrr-007 ไม่มี EX (2) | TC-MYB-UI007-106 · TC-APR-UI011-103 | @v2 → @v3 | Expected ตรวจการไม่ส่ง Email ถึงผู้เข้าร่วมที่ถูกปิดบัง (`active = false`) ซึ่งเป็นข้อความที่เพิ่มใน v3 · ยังไม่ได้เพิ่มการผูก EX |
| ไม่เคยระบุรุ่น (2) | TC-RPT-RPT001-115 · TC-BKG-UI006-110 | BR-mrr-015 → @v1 · BR-mrr-002 → @v2 | รุ่นปัจจุบันของกฎ · [TBD] TC-BKG-UI006-110 ผูกกับ BR-mrr-002 แบบหลวม (เคสพิสูจน์การแสดงชื่อตาม rbac fieldRules ไม่ได้พิสูจน์ข้อความของกฎ) |

- รวมไม่ซ้ำ: 17 แถวมี EX + 2 แถว ADR-017 + 2 แถวที่ไม่เคยระบุรุ่น = 21 แถว
- แนวเดียวกับ Q-5 ข้อ 6 (§B12.2) และกติกาใน `t1-generate.py` ที่ผูก TC กับรุ่นสูงสุดของ EX
- ไม่ได้แก้บันทึกประวัติ (ตารางผลรัน/review ในส่วนอื่น) และชื่อ `describe`/คอมเมนต์ใน `t1-round2.spec.ts` ที่ยังเขียน @v2

## B17. ค่า Type นอกมาตรฐาน และการตรวจเทคนิคออกแบบเทสต์ราย BR (2026-11-26)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) · ครอบ §B17.1–B17.3** (§B17.4 เขียนหลัง review)

### B17.1 ค่า Type

TC-AUD-UI010-114 และ TC-AUD-UI011-101: `Happy path` → `Positive` ตาม playbook §3.1 (แก้ CSV เฉพาะช่อง Type · ตารางในไฟล์นี้ไม่มีค่าเดิม)

### B17.2 วิธีตรวจ

- แหล่งเทคนิค: `test_design` ในหน้ากฎรุ่นปัจจุบัน `docs/wiki/rules` (`docs/requirements/REQ-mrr-*.md` เป็นภาพเก่า ยังแสดงกฎบางข้อที่รุ่นเดิม · ค่าเทคนิคที่เทียบตรงกัน · ไม่ได้แก้)
- เทียบกับ Scenario ใน CSV และค้นชื่อเคสแบบเจาะจุดใน `apps/api/test` และ `test/e2e` เมื่อ CSV ไม่แสดงเคส
- ขีดจำกัด: ไม่ใช่การไล่ตาราง decision table หรือ state transition ครบทุกช่อง · ไม่ได้ค้นเทส web (vitest) · ไม่ได้อ่าน assertion ทุกเคส · ไม่ได้รันเทสต์
- ข้อแก้ไข: ที่เคยชี้ว่า BR-mrr-003 · 004 · 005 · 013 · 018 ไม่มีเคส Boundary ไม่ใช่ช่องว่าง เพราะกฎกลุ่มนี้ใช้ decision_table หรือ state_transition

### B17.3 ช่องว่างที่เสนอ (ณ เวลา review ยังไม่เพิ่มใน CSV และยังไม่เขียนสคริปต์ · ดู §B17.4)

ในขอบเขตการตรวจข้างต้น พบ 3 จุด ส่วน BR อื่นไม่พบช่องว่างเพิ่ม

| TC ID (เสนอ) | Requirement ID / เทคนิค | Scenario | Expected Result | Type | Priority | Level | หลักฐานว่ายังขาด |
|---|---|---|---|---|---|---|---|
| TC-NTF-UI006-103 | BR-mrr-008@v1 / BVA | [Recommended] จองตอน 09:45 การประชุมเริ่ม 10:00 (เหลือ 15 นาทีพอดี) | [Inferred] จาก "น้อยกว่า 15 นาที": ไม่ส่งเตือนทันทีตอนจอง และงานตามเวลาส่งเตือนครั้งเดียว · [TBD - Require Business Confirmation] กรณีเวลาจองกับรอบงานตรงกันพอดี | Boundary | Medium | Unit / API | `bookingCreated(` ในเทส notifier ใช้เวลา 08:00 · 09:50 · 09:55 · EX-mrr-024 คือเหลือ 10 นาที · โค้ดใช้ `>=` (`booking-notifier.ts:74`) |
| TC-NTF-UI008-110 | BR-mrr-007@v3 / EP | [Recommended] ผู้จองแก้เฉพาะรายชื่อผู้เข้าร่วม (เพิ่มคนใหม่) หัวข้อและเวลาเดิม | [Explicit BR-mrr-007@v3] ไม่ส่ง Email ถึงใคร รวมคนที่เพิ่มใหม่ · [TBD] ยังไม่มี EX ของกรณีนี้ (เสนอให้ req เพิ่ม) | Negative | Medium | API | AC-mrr-022 ใน `booking-notifier.spec.ts` เปลี่ยนหัวข้อและรายชื่อพร้อมกัน · เคส `replaces the attendees and the equipment` ใน `booking-edit.service.spec.ts` ไม่ตรวจ Email |
| TC-BKG-UI006-111 | BR-mrr-001@v1 / BVA | [Recommended] จองใหม่ที่จบ 09:00 ต่อหน้าการจองเดิม 09:00–10:00 | [Explicit BR-mrr-001@v1] ช่วง [เริ่ม, จบ) ไม่ทับ จองได้ | Boundary | Low | API | ตอนสร้าง AC-mrr-001/002 ตรวจด้านต่อท้าย · ด้านต่อหน้าพบในเทสค้นหา (`room-search.http.spec.ts:139`) |

### B17.4 เพิ่ม 3 เคสลง CSV (2026-11-26)

**สถานะ: ผู้ใช้สั่งเพิ่มตามที่เสนอ · รายละเอียดแถว CSV และการแก้ `req-handoff-links.py`: QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) · ณ เวลา review ยังไม่มีสคริปต์ ยังไม่เคยรัน (ดู §B17.5)**

- TC-NTF-UI006-103 · TC-NTF-UI008-110 · TC-BKG-UI006-111 · Test Level `API` · Automation `No` · ช่อง Script ว่าง · CSV 163 → 166 แถว
- ไม่ผูก EX (ยังไม่มี EX ของ 3 กรณีนี้) จึงไม่แก้ `e2e-ex-map.json`
- `req-handoff-test-links.md` **ไม่ได้สร้างใหม่หลังเพิ่ม 3 แถว**: สคริปต์นับทุกแถว CSV ที่อ้าง BR เข้าช่อง "เคส E2E [real]" ถ้าสร้างตอนนี้ 3 เคสที่ยังไม่มีสคริปต์จะถูกแสดงเป็นเคส E2E · ฉบับที่ commit คือฉบับที่ QA review (สร้างจาก CSV 163 แถว)
- หลังจากนั้น: เพิ่มคำถาม OQ-T1-20 และ OQ-T1-21 (§D) และแก้ `req-handoff-links.py` ให้นับเฉพาะแถว CSV ที่มีสคริปต์ · ผลสคริปต์จาก CSV 166 แถวตรงกับฉบับ `req-handoff-test-links.md` ที่ review แล้ว จึงไม่ต้องสร้างไฟล์ใหม่

### B17.5 สคริปต์ของ 3 เคส (2026-11-26)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)**

| TC | สคริปต์ | ระดับ / แหล่งข้อมูล | ผล | negative check |
|---|---|---|---|---|
| TC-NTF-UI006-103 | `apps/api/test/notification/booking-notifier.spec.ts` | Unit / stub | ผ่าน (ไฟล์นี้ 24/24) | เวลาจอง 09:46 → ล้ม |
| TC-NTF-UI008-110 | `test/e2e/t1-delta.spec.ts` | API / real | ผ่าน | การแก้ครั้งแรกเปลี่ยนเวลา → ล้ม (พบอีเมล 1 ฉบับ) |
| TC-BKG-UI006-111 | `test/e2e/t1-delta.spec.ts` | API / real | ผ่าน | การจองใหม่ล้ำการจองเดิม 1 นาที → ล้ม (409) |

- คุมเวลา: `/__test/clock` เก็บค่า offset แล้วนาฬิกาเดินต่อ (`apps/api/src/common/clock.ts` และ `test-controls.controller.ts`) จึงตรึงขอบ 15 นาทีพอดีในระบบจริงไม่ได้ (สรุปจากการอ่านโค้ด) · ขอบนี้พิสูจน์ที่ชั้น unit ซึ่งส่งค่า now เข้าไปเอง
- รันเฉพาะ: jest ไฟล์ `booking-notifier.spec.ts` และ Playwright chromium `t1-delta.spec.ts` (2 passed) · ใช้ `--reporter=list` จึงไม่เขียนทับ `test/results.json` · **ไม่ได้รันชุดเต็ม** · stack: `docker compose up -d` ไม่ build ใหม่ (`apps/` และ `docker/` ไม่ต่างจาก `6dc80cd`) แล้ว stop
- OQ-T1-20 และ OQ-T1-21 ยังเปิด · TC-NTF-UI008-110 ยังไม่มี EX
- `req-handoff-links.py`: นับเฉพาะแถวที่ไฟล์ในช่อง Script อยู่ใน `test/e2e` เพื่อไม่ให้ unit test ถูกแสดงเป็นเคส E2E

### B17.6 ปรับ TC-NTF-UI006-103 ให้เหลือขอบเขต unit และสร้างไฟล์หลักฐานใหม่ (2026-11-26)

**สถานะ: ผู้ใช้ตัดสินขอบเขตในเซสชัน · ข้อความแถว CSV ที่ AI เขียนใหม่ · `req-handoff-test-links.md` ที่สร้างใหม่ · และ [t3-results-2026-11-26.md](t3-results-2026-11-26.md): QA review ผ่าน — QA_Noppasorn 2026-11-26 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)**

- แก้ Scenario · Pre-condition · Test Data · Steps · Expected Result และ Note ให้ตรงกับสคริปต์ unit · ไม่แก้สคริปต์
- ตัดออกจากเคส: ส่วนงานเตือนตามเวลาส่งหนึ่งครั้งให้การจองเดียวกัน (ยังไม่มีเทสที่พิสูจน์ต่อเนื่อง) และกรณีเวลาตรงกัน (OQ-T1-20 ยังเปิด)
- ตาราง §B17.3 คงข้อความข้อเสนอเดิมไว้เป็นประวัติ
- `req-handoff-test-links.md` สร้างใหม่ตามที่ผู้ใช้สั่ง
- หลังจากนั้นรันชุดเต็ม: jest 556/556 · Playwright chromium 227 ผ่าน 1 ข้าม 0 ล้ม ([t3-results-2026-11-26.md](t3-results-2026-11-26.md))

## B18. การผูก TC-BKG-UI006-110 (2026-11-26)

- ตามที่ผู้ใช้ตอบในเซสชัน 2026-11-26: **ผูก** — คงการอ้าง BR-mrr-002@v2 ใน Requirement ID ของ TC-BKG-UI006-110 (ปิดข้อ [TBD] ใน §B16 · ไม่แก้ CSV)

## B19. ขอบ 15 นาทีของ BR-mrr-008: EX-mrr-147 และ TC-NTF-JOB-118 (2026-11-26)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) · EX-mrr-147 validated 2026-11-27 (ผู้ใช้อนุมัติในเซสชัน)**

- ที่มา: OQ-T1-20 (§D) · EX-mrr-147 เติมจุดขอบ 09:45 ของ BVA · อีกสองฝั่งใช้ EX เดิม (EX-mrr-023: งานตอน 09:44 · EX-mrr-024: จองตอน 09:50)
- TC-NTF-JOB-118 ใน `pg-reminder-store.spec.ts`: ผ่านเส้นทางจองจริง (`BookingService.create`) แล้วรันงานเตือนกับฐานข้อมูลจริง · ผ่าน 10/10 ของไฟล์ · negative check 2 แบบล้มตามคาด (จอง 09:45:01 · รีเซ็ต reminder_status ก่อนรอบ 09:50)
- โค้ดตรงกับคำตอบอยู่แล้ว ไม่มีงาน dev
- EX-mrr-147 พิสูจน์ได้ใน jest เท่านั้น จึงไม่เพิ่มใน `e2e-ex-map.json` (แผนที่ของ Playwright)
- ยอด jest คาดว่าเป็น 557 (T3 บันทึก 556 ก่อนเพิ่มเคสนี้ · ยังไม่ได้รันชุดเต็มซ้ำ)
- ข้อจำกัด: เทสรันงานเตือนด้วยเวลา 09:45 ที่กำหนดเอง · ตัวจับเวลาจริงรันทุก 60 วินาทีโดยไม่อิงต้นนาที (`interval-runner.ts`) ไม่ได้ทดสอบ · ตามที่ผู้ใช้ตอบในเซสชัน 2026-11-27: **ยอมรับ**ให้รอบถัดไปเป็นผู้ส่ง (ช้าได้ราว 1 นาที) ถ้ารอบช่วง 09:45 ผ่านไปก่อนบันทึกการจองเสร็จ

## B20. ผูกเคสกับ EX-mrr-146 / EX-mrr-147 หลัง ADR-022 (2026-11-27)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)**

- design รับ EX ทั้งสองด้วย ADR-022: AC-mrr-149 (EX-mrr-146) และ AC-mrr-150 (EX-mrr-147) · `functions.json` ลงนามใหม่โดย Noppasorn 2026-11-27 (ตามที่ผู้ใช้สั่งในเซสชัน) · `/dev:plan` ผูก AC ทั้งสองกับหน่วยเดิม ไม่มีงานแก้โค้ด
- TC-NTF-UI008-110: Requirement ID เติม `EX-mrr-146 (AC-mrr-149)` · Expected Result เปลี่ยน `[TBD] ยังไม่มี EX ของกรณีนี้` เป็น `[Explicit EX-mrr-146]` · Note เปลี่ยน `[TBD] OQ-T1-21` เป็นปิดแล้ว · สคริปต์ไม่เปลี่ยน — ตรวจแล้วว่าตรวจครบตามประโยค then ของ EX-mrr-146 (ข้อความ · รายชื่อ U2, U3 · ไม่มี Email รวม U3)
- `e2e-ex-map.json`: เพิ่ม EX-mrr-146 → TC-NTF-UI008-110 (real) · ผลผ่านอ้างจากรอบเต็ม 2026-11-26 ไม่ได้รันซ้ำ
- TC-NTF-JOB-118: Requirement ID เติม `(AC-mrr-150)` · EX-mrr-147 ยังพิสูจน์ใน jest เท่านั้น ไม่อยู่ใน `e2e-ex-map.json`
- `req-handoff-test-links.md` สร้างใหม่ตามที่ผู้ใช้สั่ง 2026-11-27 (เปลี่ยน 2 แถว: BR-mrr-007@v3 เพิ่ม EX 146 · BR-mrr-008@v1 เพิ่ม EX 147 · ไม่มี TC หาย) · การเติมรหัส AC ลงชื่อเคสในสคริปต์: ผู้ใช้ให้คงไว้ก่อน
- jest ชุดเต็มของ apps/api รัน 2026-11-27 บน f3d7d04 + งานที่ยังไม่ commit: **557/557 ผ่าน (40 suites)** — ยืนยันยอดที่ §B19 คาดไว้ · ไม่ได้รัน vitest และ Playwright รอบนี้
- หลัง review: คำตัดสินเรื่องรอบเตือนช้าได้ราว 1 นาทีบันทึกลง req แล้วเป็น SRC-046 (provenance ของ BR-mrr-008@v1 · ข้อความกฎไม่เปลี่ยน) และเติม EX ที่ขาดใน examples[] ของกฎปัจจุบัน 15 คู่ ตามที่ผู้ใช้สั่ง 2026-11-27

## B21. Review ตามคำถาม T2-Q1 และการเติม AC-mrr-150 (2026-11-27)

**สถานะ: QA review แล้ว — QA_Noppasorn (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-11-27 · AI ไม่ได้ลงนามแทน)**

- ขอบเขต: เคส E2E ที่ไม่มี TC ID ใน `booking.spec.ts` · `nfr-005-browsers.spec.ts` · `t1-adr007.spec.ts` และ §B5 TC-BKG-UI004-104–106 · TC-RMM-UI013-112 ([t2-coverage-2026-11-27.md](t2-coverage-2026-11-27.md) หัวข้อ D)
- TC-NTF-JOB-118: QA เห็นชอบให้เติม `AC-mrr-150` ในชื่อเทส (แก้เฉพาะชื่อ) · รัน jest ชุดเต็มหลังแก้ 557/557 · 40 suites

## B22. ผูกเคสออกจากระบบกับ BR-mrr-029@v1 / EX-mrr-148..150 หลัง ADR-023 (2026-11-27)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) · ครอบเนื้อหา ณ เวลา review · ส่วนที่เพิ่มหลังจากนั้นอยู่ใน §B22.1**

- ที่มา: T2-Q2 เจ้าของตอบว่าการออกจากระบบต้องมี BR (SRC-047) → req: BR-mrr-029@v1 · EX-mrr-148..150 (`8c275c8`) → design: ADR-023 ผูก AC-mrr-111..113 กับ EX (`f1f548a`) → mock (`5871c1a`) → dev (`910b48f`)
- เพิ่ม 3 แถวลง CSV (เดิมอยู่ใน §B3 นอก CSV เพราะไม่มี BR/EX) · ตาราง §B3 คงไว้เป็นประวัติ

| TC ID | ผูกกับ | Type | Data Source | สคริปต์ตรวจครบตาม EX ไหม |
|---|---|---|---|---|
| TC-AUTH-UI003-101 | BR-mrr-029@v1 / EX-mrr-148 / AC-mrr-111 | Positive | real | ครบ · [Inferred] "หน้าที่ต้องเข้าสู่ระบบ" ตรวจผ่าน `/auth/me` = 401 |
| TC-AUTH-UI003-102 | BR-mrr-029@v1 / EX-mrr-149 / AC-mrr-112 | Exception | **stub** | **ไม่ครบ** · ไม่ตรวจว่า "U1 ยังเข้าสู่ระบบอยู่" · stub ไม่พิสูจน์ API จริง |
| TC-AUTH-UI003-103 | BR-mrr-029@v1 / EX-mrr-150 / AC-mrr-113 | Boundary (เดิม Positive alternate) | real | **ไม่ครบ** · ไม่ตรวจว่า "ไม่แสดง error" |

- สคริปต์ `t1-logout.spec.ts`: แก้เฉพาะชื่อเคส (เติม BR / EX) และ comment หัวไฟล์ · ไม่แก้ตรรกะ
- `e2e-ex-map.json`: เพิ่ม EX-mrr-148 / 149 / 150 (149 ระบุว่าเป็น stub)
- ผลรัน 2026-11-27 · chromium · Docker stack เครื่องนี้ · เฉพาะไฟล์นี้: **3 ผ่าน** (real 2 · stub 1) · ไม่ได้รันชุดเต็ม
- [Recommended] เพิ่ม assertion ใน 102 (`/auth/me` = 200 หลังกด) และ 103 (ไม่มีข้อความ 'ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง') — ต้องให้ QA ตัดสินก่อนแก้สคริปต์

### B22.1 เพิ่ม assertion ใน 102 และ 103 ตามที่ QA สั่ง (2026-11-27)

**สถานะ: AI-generated · QA review ผ่าน — QA_Noppasorn 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)**

- TC-AUTH-UI003-102: ตอนเพิ่ม `/auth/me` = 200 หลังกด เคส **ล้ม** (Received 401) เพราะ project chromium ไม่มี session ตั้งต้น — เคสเดิม**ไม่เคยเข้าสู่ระบบ** given ของ EX-mrr-149 ("U1 เข้าสู่ระบบอยู่") จึงไม่เคยถูกตั้งจริง · เป็นช่องโหว่ของเทส ไม่ใช่บั๊กของระบบ
  - แก้: เปิด context ด้วย session ร่วม `.auth/tester.json` (ปลอดภัย เพราะ `/auth/logout` ถูก stub — session จริงไม่ถูกยกเลิก) · ตรวจ `/auth/me` = 200 ก่อนกด และหลังกด
- TC-AUTH-UI003-103: เพิ่มตรวจว่าไม่มีข้อความ 'ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง'
- ผลรัน 2026-11-27 · chromium · เฉพาะไฟล์นี้: **3 ผ่าน** (รัน 2 รอบ) · negative check บนสำเนาชั่วคราว: 102 คาด 401 → ล้ม (Received 200) · 103 คาดพบข้อความ 1 → ล้ม (Received 0) · ลบสำเนาแล้ว
- 102 ยังเป็น `[stub]` — ไม่พิสูจน์ว่า API จริงล้มแล้ว session คงอยู่

### B23. เพิ่มเคสที่อยู่นอก CSV เข้า CSV ตาม T3R2-Q3 (2026-11-27)

**สถานะ: ร่างโดย AI · แถวที่เพิ่ม QA_Noppasorn ตรวจแล้ว 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)** · ช่อง `TBD` ยังเปิด (T3R2-Q4) · ผู้ใช้ตอบ T3R2-Q3 ว่า "เพิ่ม"

| รายการ | จำนวน |
|---|---|
| แถวที่เพิ่ม | 54 (CSV 170 → 224) |
| – เคสที่มี TC ID อยู่แล้วในชื่อเคส | 23 |
| – เคสที่ชื่อไม่มี TC ID (ออก ID ใหม่ช่วง 201 ขึ้นไป) | 31 |
| Requirement ID ที่มี `TBD - Require Business Confirmation` | 21 |
| Priority = `TBD` | 40 |
| Data Source = `stub` | 8 |

- ID ที่เพิ่ม: TC-BKG-UI006-201, TC-BKG-UI006-202, TC-BKG-UI006-203, TC-BKG-UI006-204, TC-BKG-UI006-205, TC-BKG-UI006-206, TC-BKG-UI006-207, TC-BKG-UI006-208, TC-BKG-UI006-209, TC-BKG-UI006-210, TC-BKG-UI006-211, TC-BKG-UI006-212, TC-BKG-UI006-213, TC-BKG-UI006-214, TC-BKG-UI006-215, TC-BKG-UI006-216, TC-BKG-UI006-217, TC-BKG-UI006-218, TC-BKG-UI006-019, TC-BKG-UI006-020, TC-BKG-UI006-021, TC-BKG-UI006-023, TC-BKG-UI006-024, TC-BKG-UI006-026, TC-BKG-UI006-027, TC-BKG-UI006-108, TC-BKG-UI006-109, TC-BKG-UI006-104, TC-BKG-UI006-105, TC-BKG-UI006-106, TC-AUD-UI010-113, TC-AUD-UI009-101, TC-AUTH-UI002-107, TC-BKG-UI004-104, TC-BKG-UI004-105, TC-BKG-UI004-106, TC-RMM-UI013-112, TC-CAL-UI005-105, TC-CAL-UI005-107, TC-NFR-REQ001-101, TC-NFR-REQ001-103, TC-NFR-REQ001-201, TC-NFR-REQ001-202, TC-NFR-REQ001-203, TC-NFR-REQ001-204, TC-NFR-REQ001-205, TC-NFR-REQ001-206, TC-NFR-REQ001-207, TC-CAL-UI005-201, TC-CAL-UI005-202, TC-CAL-UI005-203, TC-RMM-UI013-201, TC-RMM-UI014-201, TC-RMM-UI014-202
- **ไม่เพิ่ม 3 รายการ เพราะไม่ใช่ test case:** `booking.spec.ts:184` (ขั้นเตรียมข้อมูล) · `t1-reports.spec.ts:65` (`[fixture]`) · `t1-yes.spec.ts:122` (precondition)
- **กลับการตัดสินใจเดิมตามคำสั่งผู้ใช้:** §B4, §B5, §B5b จงใจไม่ใส่ CSV เพราะไม่มี BR หรือ EX รองรับ (กติกาข้อ 3) · แถวที่ยังไม่มี BR ใส่ OQ / ADR / NFR id ที่บันทึกไว้ หรือ TBD ไม่ได้แต่ง BR ขึ้น · ตารางเดิมคงไว้เป็นประวัติ
- เคสผูก EX: Expected คัดจากช่อง "แล้ว (then)" ของ EX · ส่วนที่สคริปต์ตรวจเกินจาก EX หรือไม่มี EX ติด `[Inferred from script]` หรือป้ายตามเอกสารเดิม · **Expected ที่มาจากสคริปต์ใช้ยืนยันความถูกต้องของสคริปต์นั้นไม่ได้ ต้องให้ QA ตรวจ**
- ช่อง Pre-condition, Test Data, Steps ของแถวใหม่เขียนย่อ
- TC-BKG-UI006-205–207 (เคส README #5–7) ผูก BR-mrr-002 จากชื่อกลุ่มเคสในสคริปต์ ไม่ได้มาจาก EX
- TC-RMM-UI014-201 ยังไม่ผูก BR (ข้อสันนิษฐานเรื่อง BR-mrr-005 อยู่ในช่อง Note)
- `TBD` ไม่ใช่ค่า Priority ตาม §3.1 · ช่องเหล่านี้จะกรองตาม Priority จริงไม่ได้จนกว่า QA จะกำหนด (T3R2-Q4)
- การเพิ่มนี้เกี่ยวกับ GAP-03, 04, 05 ใน [t2-coverage-2026-11-27.md](t2-coverage-2026-11-27.md) (ไม่ได้แก้รายงานนั้น)
- Priority ใช้ค่าที่บันทึกไว้ในเอกสารเดิม หรือระดับ §3.3 ของ BR ที่ผูก ([Recommended]) ที่ไม่มีที่มาใส่ `TBD`
- ไม่ได้แก้ชื่อเคสในสคริปต์ จึงยังจับคู่ ID ใหม่กับผลรันด้วย ID ไม่ได้ · ช่อง Note เก็บไฟล์ บรรทัด และชื่อเคสไว้ (เลขบรรทัดตาม `test/results.json` ของรอบ 2026-11-27 ก่อนแก้ M1–M7)
- TC-NFR-REQ001-201–207 บันทึกเฉพาะผล chromium
- สร้าง `req-handoff-test-links.md` ใหม่แล้ว · BR 29 ข้อเท่าเดิม ไม่พบลิงก์ที่หายไป · BR-mrr-001, 002, 004, 012, 021 มีเคสเพิ่ม
- ไม่ได้รัน `t1-generate.py` (จะเขียนทับแถวที่เพิ่มด้วยมือ) · ไม่ได้รันเทสต์
- ~~แถวใหม่ยังไม่ผ่านการ review จึงทำให้ G1 "review test case แล้ว 100%" ยังไม่ครบจนกว่า QA จะตรวจ~~ แถวใหม่ QA_Noppasorn ตรวจแล้ว 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน) · เอกสารนี้ไม่ได้ประเมินสถานะ G1 ใหม่

### B24. คำตัดสิน T3R2-Q4 (2026-11-27)

**ผู้ใช้ตัดสินในเซสชัน 2026-11-27 (ตามที่ผู้ใช้แจ้งในเซสชัน · AI ไม่ได้ลงนามแทน)** · การบันทึกลง CSV ทำโดย AI

**บทบาท:** การยอมรับการอ้าง design โดยไม่มี BR (ข้อยกเว้นกติกาข้อ 3) และการผูก 205, 207 กับ BR-mrr-001 เป็น**คำตัดสินของ PO** (ตามที่ผู้ใช้แจ้งในเซสชัน) · ผู้ตัดสิน Priority ไม่ได้ระบุบทบาท

| เรื่อง | คำตัดสิน | ผลใน CSV |
|---|---|---|
| Priority | ตามที่เสนอ | 40 แถว: Critical 1 · High 9 · Medium 17 · Low 13 · ไม่เหลือ `TBD` |
| แถวที่ design ระบุไว้แต่ไม่มี BR | ยอมรับการอ้าง design | 10 แถว: TC-BKG-UI006-201, 203, 212, 215, 217 · TC-CAL-UI005-201–203 · TC-RMM-UI013-201 · TC-RMM-UI014-202 |
| TC-BKG-UI006-205, 207 | ผูก BR-mrr-001 | เปลี่ยนจาก BR-mrr-002@v2 เป็น BR-mrr-001@v1 |
| ร่างคำขอถึง req | ปรับตามข้อเสนอ | [req-request-ex-validation-delete-2026-11-18.md](req-request-ex-validation-delete-2026-11-18.md) · ยังไม่ได้ส่ง |

- **Requirement ที่ยังเป็น `TBD` 11 แถว:** รอ EX จาก req: TC-BKG-UI004-104–106, TC-RMM-UI013-112 · รอคำตอบ OQ-T1-13: TC-BKG-UI006-106 · คำตัดสินครั้งนี้ไม่ได้ครอบ: TC-BKG-UI006-105, 202, 218, TC-RMM-UI014-201 (มีกฎรองรับบางส่วน หรือเสนอให้ผูก) และ 211, 216 (ไม่พบอะไรรองรับ)
- ข้อความของ BR-mrr-001@v1 ไม่ได้กล่าวถึงเรื่องที่ 205 และ 207 ตรวจ การผูกอิงคำตัดสินและช่อง start / end ใน design · ได้ขอให้ req ทำให้กฎหรือ EX ครอบคลุม
- กติกาข้อ 3 ของ `test/CLAUDE.md` ให้ทุกเคสผูก BR อย่างน้อย 1 ข้อ · 10 แถวที่อ้าง design เป็นข้อยกเว้นที่ PO อนุมัติ
- `req-handoff-test-links.md` สร้างใหม่: BR-mrr-001@v1 เพิ่ม 205, 207 · BR-mrr-002@v2 เอาสองเคสนี้ออก (ตั้งใจ) · ลิงก์อื่นไม่เปลี่ยน
- §B23 บันทึกสภาพก่อนคำตัดสินนี้
- การลง CSV ตามคำตัดสินนี้: **QA_Noppasorn review แล้ว** (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-11-30 · ไม่ได้ระบุวันที่ review · AI ไม่ได้ลงนามแทน) · ช่อง `TBD` ของ Requirement 11 แถวยังเปิด


## B25. T1 สำหรับ EX-mrr-151..176 (CHG-mrr-009 / 010) · 2026-12-01

**สถานะ: AI-generated · QA_Noppasorn review แล้ว (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน) ดู §B26** · ที่มา: คำตอบ T2R-Q2 (EX-151..176 ต้องมี E2E · ตามที่ผู้ใช้แจ้งในเซสชัน) · ใช้ template T1 และ [test/CLAUDE.md](../../test/CLAUDE.md) · ผลรันอยู่ใน T3 ของวันเดียวกัน

### A) Test Condition

| Condition ID | Condition | Source | Tag |
|---|---|---|---|
| C25-01 | ลำดับและขอบของเวลาค้นหาและเวลาจองใหม่ | BR-mrr-001@v2 / EX-mrr-151..157 | [Explicit] |
| C25-02 | อุปกรณ์เสริมที่ปิดใช้ หรือไม่มีอยู่ ตอนจอง แก้ และคำขอแก้ไข | BR-mrr-002@v4 / EX-mrr-158..164 | [Explicit] |
| C25-03 | สิทธิ์และการแสดงรายการสิ่งอำนวยความสะดวก | BR-mrr-005@v3 / EX-mrr-165, 166, 169, 170 | [Explicit] |
| C25-04 | ยืนยันก่อนลบห้อง และผลต่อการจองเดิม | BR-mrr-005@v3 / EX-mrr-167, 168, 171 | [Explicit] |
| C25-05 | การตัดสินการจองของห้องที่ถูกลบ | BR-mrr-005@v3, 011@v2, 016@v2 / EX-mrr-172..176 | [Explicit] |

### B) Test Case

เคสใหม่ 20 เคส (`test/e2e/t1-chg009.spec.ts`) · แถวเดียวกันอยู่ใน `t1-test-cases.csv` (export)

| TC ID | Requirement ID | Function | Screen | Scenario | Type | Pre-condition | Test Data | Steps | Expected Result | Priority | Test Level | Data Source | Automation | Tag | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TC-BKG-UI006-219 | BR-mrr-001@v2 / EX-mrr-157 (AC-mrr-157) | BKG | UI006 | จองโดยเวลาเริ่มเท่ากับเวลาสิ้นสุด | Boundary | ห้องของเคส ไม่ต้องอนุมัติ | เวลาเริ่ม = เวลาสิ้นสุด | 1. เปิดฟอร์มจอง 2. กรอกครบ 3. กดยืนยัน | แสดง "เวลาสิ้นสุดต้องหลังเวลาเริ่ม" · ไม่เกิดการจอง | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-BKG-UI006-220 | BR-mrr-001@v2 / EX-mrr-153 (AC-mrr-153) | BKG | UI006 | คำขอจองถึงระบบเมื่อเวลาเริ่มถึงแล้ว | Boundary | ห้องของเคส · ตั้งนาฬิกาแอปที่เวลาเริ่ม | slot สังเคราะห์ | 1. ตั้งนาฬิกา 2. POST /bookings | 400 "เวลาเริ่มต้องเป็นเวลาในอนาคต" · ไม่เกิดการจอง | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · นาฬิกาเดินต่อ จึงพิสูจน์ "เริ่ม ≤ ตอนนี้" ไม่ใช่เท่ากันพอดี · ขอบเท่ากันพอดีให้ดูเทส jest ที่อ้าง AC-mrr-153 |
| TC-BKG-UI006-221 | BR-mrr-001@v2 / EX-mrr-154 (AC-mrr-154) | BKG | UI006 | เวลาเริ่มหลังเวลาปัจจุบัน 1 นาที | Boundary | ห้องของเคส · ตั้งนาฬิกาแอปก่อนเวลาเริ่ม 1 นาที | slot สังเคราะห์ | 1. ตั้งนาฬิกา 2. POST /bookings | 201 "จองห้องสำเร็จ" · เกิดการจอง 1 รายการ | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-BKG-UI006-222 | BR-mrr-002@v4 / EX-mrr-158 (AC-mrr-158) | BKG | UI006 | อุปกรณ์ที่เลือกไว้ถูกปิดใช้ก่อนกดจอง | Exception | อุปกรณ์ของเคสยังใช้งาน | E2E CHG facility | 1. เลือกอุปกรณ์ในฟอร์ม 2. ปิดใช้อุปกรณ์ 3. กดยืนยัน | แสดง "ไม่พบอุปกรณ์เสริมบางรายการ" · ไม่เกิดการจอง | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-BKG-UI006-223 | BR-mrr-005@v3 / EX-mrr-169 (AC-mrr-169) | BKG | UI006 | ฟอร์มจองไม่เสนออุปกรณ์ที่ปิดใช้ | Negative | อุปกรณ์หนึ่งปิดใช้ หนึ่งใช้งาน | E2E CHG facility | 1. เปิดฟอร์มจอง | แสดงเฉพาะอุปกรณ์ที่ใช้งาน | Medium | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-BKG-UI008-102 | BR-mrr-002@v4 / EX-mrr-159 (AC-mrr-159) | BKG | UI008 | แก้การจองโดยคงอุปกรณ์ที่ปิดใช้และเพิ่มอีกรายการ | Positive | การจองก่อนเริ่มมีอุปกรณ์ที่ปิดใช้ภายหลัง | E2E CHG facility | 1. เปิดหน้าแก้การจอง 2. เพิ่มอุปกรณ์ 3. บันทึก | "บันทึกการแก้ไขสำเร็จ" · อุปกรณ์ 2 รายการ | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-BKG-UI008-103 | BR-mrr-002@v4 / EX-mrr-160 (AC-mrr-160) | BKG | UI008 | เพิ่มอุปกรณ์ที่ปิดใช้กลับหลังเอาออกแล้ว | Boundary | เอาอุปกรณ์ที่ปิดใช้ออกและบันทึกแล้ว | E2E CHG facility | 1. เปิดหน้าแก้ ตรวจว่าไม่มีตัวเลือก 2. PATCH เพิ่มกลับ | 400 "ไม่พบอุปกรณ์เสริมบางรายการ" · การจองไม่มีอุปกรณ์ | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-APR-UI011-106 | BR-mrr-002@v4 / EX-mrr-161 (AC-mrr-161) | APR | UI011 | อุปกรณ์ในคำขอแก้ไขถูกปิดใช้ก่อนอนุมัติ | Exception | ประชุมจบ · มีคำขอแก้ไขเพิ่มอุปกรณ์ | E2E CHG facility · ra1, ra2 | 1. ra1 ส่งคำขอ 2. ปิดใช้อุปกรณ์ 3. ra2 อนุมัติ | ไม่อนุมัติ "ไม่พบอุปกรณ์เสริมบางรายการ" · การจองไม่มีอุปกรณ์ · คำขอยังรออนุมัติ | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง · UI-mrr-010 ไม่ประกาศช่องอุปกรณ์เสริม |
| TC-APR-UI010-112 | BR-mrr-002@v4 / EX-mrr-164 (AC-mrr-164) | APR | UI010 | หลังจบประชุมคงอุปกรณ์ที่ปิดใช้และเพิ่มอีกรายการ | Positive | ประชุมจบ · การจองมีอุปกรณ์ที่ปิดใช้ภายหลัง | เหตุผล "บันทึกอุปกรณ์ที่ใช้จริง" | 1. ra1 POST admin-edit | "ส่งคำขอแก้ไขแล้ว รอผู้ดูแลห้องคนอื่นอนุมัติ" · อุปกรณ์ของการจองยังเดิม · คำขอรออนุมัติ | Medium | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง เพราะ UI-mrr-010 ไม่ประกาศช่องอุปกรณ์เสริม ดู T1R-Q1 |
| TC-RMM-UI013-114 | BR-mrr-002@v4 / EX-mrr-163 (AC-mrr-163) | RMM | UI013 | เปิดห้องที่มีสิ่งอำนวยความสะดวกปิดใช้โดยไม่บันทึก | Positive | ห้องของเคสมีรายการที่ปิดใช้ภายหลัง | E2E CHG facility | 1. เปิด UI-mrr-013 ของห้อง | แสดง "สิ่งอำนวยความสะดวกที่ปิดใช้แล้ว 1 รายการจะไม่อยู่ในเวอร์ชันใหม่" · เวอร์ชันปัจจุบันยังเดิม | Medium | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-RMM-UI014-203 | BR-mrr-005@v3 / EX-mrr-165 (AC-mrr-165) | RMM | UI014 | หน้าสิ่งอำนวยความสะดวกแสดงรายการที่ปิดใช้และใช้งาน | Positive | รายการปิดใช้ 1 ใช้งาน 1 | E2E CHG facility | 1. Room Administrator เปิด UI-mrr-014 | แสดงทั้งสอง · ช่อง "ใช้งาน" ของรายการปิดใช้ไม่ถูกเลือก อีกรายการถูกเลือก | Medium | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · EX อยู่ใต้ BR-mrr-005 (ตรวจคู่กับ AC-mrr-165) |
| TC-RMM-UI014-204 | BR-mrr-005@v3 / EX-mrr-170 (AC-mrr-170) | RMM | UI014 | System Administrator ขอรายการทั้งหมดรวมที่ปิดใช้ | Negative | ล็อกอิน System Administrator | — | 1. GET /facilities?active=all | 403 "เฉพาะผู้ดูแลห้องเท่านั้นที่จัดการข้อมูลห้องได้" · ไม่ได้รายการ | Critical | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-RMM-UI012-103 | BR-mrr-005@v3 / EX-mrr-167 (AC-mrr-167) | RMM | UI012 | กดลบห้องแล้วยกเลิกในกล่องยืนยัน | Negative | ห้องของเคสเปิดใช้งาน | E2E CHG room | 1. กดลบ 2. กดยกเลิก | ถามด้วย "ลบห้อง <ชื่อ>" และข้อความยืนยัน · ไม่ส่งคำขอลบ · ห้องและข้อมูลไม่เปลี่ยน | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] |
| TC-RMM-UI012-104 | BR-mrr-005@v3 / EX-mrr-168 (AC-mrr-168) | RMM | UI012 | ลบห้องที่มีการจอง CONFIRMED | Boundary | การจองพรุ่งนี้ 10:00–11:00 CONFIRMED · mailpit ว่าง | ห้องของเคส · tester@mrr.local | 1. ลบแล้วยืนยัน 2. อ่านห้อง การจอง mailpit | "ลบห้องแล้ว" · ARCHIVED · การจองสถานะและเวลาเดิม · ไม่มี Email | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · มีตัวควบคุมว่าตัวกรองเห็น Email การจองก่อนล้างกล่อง |
| TC-RMM-UI012-105 | BR-mrr-005@v3 / EX-mrr-171 (AC-mrr-171) | RMM | UI012 | ลบห้องที่มีการจองรออนุมัติ | Boundary | การจองพรุ่งนี้ 10:00–11:00 PENDING_APPROVAL · mailpit ว่าง | ห้องของเคส · tester@mrr.local | 1. ลบแล้วยืนยัน 2. อ่านห้อง การจอง mailpit | "ลบห้องแล้ว" · ARCHIVED · การจองสถานะและเวลาเดิม · ไม่มี Email | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · การจองรออนุมัติไม่มี Email ตอนจอง จึงไม่มีตัวควบคุมของตัวกรองในเคสนี้ ใช้ตัวกรองเดียวกับ 104 |
| TC-APR-UI009-108 | BR-mrr-005@v3 / EX-mrr-172 (AC-mrr-172) | APR | UI009 | อนุมัติการจองรออนุมัติของห้องที่ถูกลบ | Exception | ห้องถูกลบ · การจอง PENDING_APPROVAL | ra1 | 1. POST approve | "ห้องนี้เลิกใช้งานแล้ว อนุมัติการจองไม่ได้" · สถานะเดิม · ไม่มี Email | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง |
| TC-APR-JOB-104 | BR-mrr-005@v3 / BR-mrr-016@v2 / EX-mrr-173 (AC-mrr-173) | APR | JOB | ยกเลิกอัตโนมัติส่ง Email ไม่สำเร็จ แล้วอนุมัติก่อนรอบถัดไป | Boundary | ห้องถูกลบ · mailpit หยุดตอนงานรอบแรก | นาฬิกาแอป: เวลาเริ่ม และ +3 นาที | 1. หยุด mailpit รันงาน 2. เปิด mailpit อนุมัติ 3. รันงานอีกรอบ | อนุมัติไม่ได้ "ห้องนี้เลิกใช้งานแล้ว อนุมัติการจองไม่ได้" · รอบถัดไป CANCELLED และส่ง Email | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง · หยุด container mailpit จริง |
| TC-APR-UI010-113 | BR-mrr-005@v3 / BR-mrr-011@v2 / EX-mrr-174 (AC-mrr-174) | APR | UI010 | เปลี่ยนผลจากปฏิเสธเป็นอนุมัติของห้องที่ถูกลบ | Exception | การจอง REJECTED · ห้องถูกลบ | เหตุผล "ปฏิเสธผิดคน" | 1. POST decision APPROVED | ไม่เปลี่ยนผล ข้อความเดียวกับ 108 · ยัง REJECTED · ไม่มี Email | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง |
| TC-APR-UI009-109 | BR-mrr-005@v3 / EX-mrr-175 (AC-mrr-175) | APR | UI009 | ปฏิเสธการจองรออนุมัติของห้องที่ถูกลบ | Positive | ห้องถูกลบ · การจอง PENDING_APPROVAL | เหตุผล "ห้องเลิกใช้งาน" | 1. POST reject | "ปฏิเสธการจองสำเร็จ" · REJECTED | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง |
| TC-APR-UI010-114 | BR-mrr-005@v3 / EX-mrr-176 (AC-mrr-176) | APR | UI010 | เปลี่ยนผลจากอนุมัติเป็นปฏิเสธของห้องที่ถูกลบ | Positive | ห้องถูกลบ · การจอง APPROVED | เหตุผล "ห้องเลิกใช้งาน" | 1. POST decision REJECTED | "เปลี่ยนผลการอนุมัติสำเร็จ" · REJECTED | High | E2E | real | Yes | AI-generated | AI-generated · ยังไม่ผ่าน QA review · Priority [Recommended] · สั่งผ่าน API จริง |

เคสเดิมที่ผูกกับ EX (ไม่สร้างซ้ำ)

| TC ID | Requirement ID เดิม | Requirement ID ใหม่ | แก้สคริปต์ | Tag |
|---|---|---|---|---|
| TC-BKG-UI006-205 | BR-mrr-001@v1 | BR-mrr-001@v2 / EX-mrr-152 (AC-mrr-152) | ใส่ TC ID และตรวจว่าไม่ส่งคำขอ | [Recommended] |
| TC-BKG-UI006-106 | BR-mrr-002@v2 ([Recommended]) · OQ-T1-13 · TBD - Require Business Confirmation | BR-mrr-002@v4 / EX-mrr-162 (AC-mrr-162) | ชื่อเคส | [Recommended] |
| TC-BKG-UI004-104 | OQ-T1-11 · TBD - Require Business Confirmation | BR-mrr-001@v2 / EX-mrr-155 (AC-mrr-155) | ชื่อเคส | [Recommended] |
| TC-BKG-UI004-105 | OQ-T1-11 · TBD - Require Business Confirmation | BR-mrr-001@v2 / EX-mrr-151 (AC-mrr-151) | ชื่อเคส | [Recommended] |
| TC-BKG-UI004-106 | OQ-T1-11 · TBD - Require Business Confirmation | BR-mrr-001@v2 / EX-mrr-156 (AC-mrr-156) | เพิ่มข้อมูลและ assertion ตาม AC-156 | [Recommended] |
| TC-RMM-UI013-112 | OQ-T1-12 · TBD - Require Business Confirmation | BR-mrr-005@v3 / EX-mrr-167 (เฉพาะข้อความถาม) | หัวไฟล์ (เนื้อเคสไม่เปลี่ยน) | [Recommended] |
| TC-RMM-UI014-201 | ADR-007 (4) / ACL-041 (ข้อยกเว้นชั่วคราว · รอกฎหรือ EX จาก req · ไม่มี BR) | BR-mrr-005@v3 / EX-mrr-166 (AC-mrr-166) | ใส่ TC ID ในชื่อเคส | [Recommended] |

negative check [Inferred จากผลรันในเครื่อง ไม่ได้เก็บใน repo]: ใส่ค่าคาดหวังผิดในสำเนาชั่วคราว เคสใหม่ล้ม 20/20 ที่ assertion ที่แก้ · TC-BKG-UI004-106 และ TC-BKG-UI006-205 ล้มตามคาด · เป็นการยืนยันว่า assertion อ่านค่าจริง ไม่ใช่การทำให้โค้ดแอปผิด · เคส 104/105 ใช้ assertion "ไม่มี Email" ร่วมกัน และตัวควบคุมของตัวกรองมีเฉพาะ 104

### C) Test Data Requirement

| ข้อมูล | วิธีเตรียม | Tag |
|---|---|---|
| ห้องและอุปกรณ์ของแต่ละเคส ขึ้นต้น `E2E CHG` | สร้างผ่าน API โดย Room Administrator | [Recommended] |
| การเก็บกวาด | การจองที่มีร่องรอยลบไม่ได้ (BR-mrr-018) จึงปฏิเสธรายการที่ค้าง ลบ (archive) ห้อง และปิดใช้อุปกรณ์ · แถวเหล่านี้ค้างใน DB dev | [Explicit] BR-mrr-018 |
| นาฬิกาแอปและ mailpit | `support/clock.ts`, `support/mail.ts` · คืนค่าหลังทุกเคส | [Inferred] |

### D) Open Questions (TBD)

| ID | คำถาม | ผู้ตอบที่เสนอ |
|---|---|---|
| T1R-Q1 | TBD - Require Business Confirmation: EX-mrr-164 ให้ Room Administrator เพิ่มอุปกรณ์หลังจบประชุม แต่ UI-mrr-010 ไม่ประกาศช่องอุปกรณ์เสริม และหน้าจอส่งเฉพาะหัวข้อกับเหตุผล ผู้ใช้ต้องทำผ่านหน้าจอได้หรือไม่ (เกี่ยวข้อง: EX-mrr-161 · GAP-mrr-027 เป็นเรื่องแก้แทนระหว่างประชุม) | design / BA |

OQ-T1-11 (EX-151, 155, 156 ตอบแล้ว) · OQ-T1-12 (EX-167, 168, 171 ตอบแล้ว) · OQ-T1-13 (ข้อความของอุปกรณ์ที่ไม่มีอยู่ ตอบโดย EX-162 · TC-BKG-UI006-106): [Recommended] เสนอให้ QA ปิด · AI ไม่ได้ปิดเอง

## B26. QA review ของ §B25 และคำตอบ T1R-Q1 / T3R-Q1 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่ขอ review: §B25, แถว CSV, `e2e-ex-map.json`, สคริปต์ และรายงาน T3 | [Explicit] คำแจ้งของผู้ใช้ |
| OQ-T1-11, 12, 13 | ปิด | ปรับสถานะในตารางคำถามแล้ว | [Explicit] คำแจ้งของผู้ใช้ |
| T3R-Q1 | ได้ | เคสที่สั่งผ่าน API นับเป็นหลักฐาน E2E ตาม T2R-Q2 | [Explicit] คำแจ้งของผู้ใช้ |
| T1R-Q1 | ผู้ใช้ต้องทำผ่านหน้าจอ | design ยังไม่ประกาศช่องอุปกรณ์เสริมบน UI-mrr-010 · เปิดการ์ด GAP-mrr-029 ถึง design · TC-APR-UI010-112 ผ่านที่ API **ไม่ได้พิสูจน์ว่าหน้าจอทำได้** | [Explicit] คำแจ้งของผู้ใช้ · EX-mrr-164 |

## B27. เคสค้นหากรองผลด้วยสิ่งอำนวยความสะดวกของ fixture · 2026-12-01

**QA ตัดสินในเซสชัน 2026-12-01 (ตามที่ผู้ใช้แจ้ง):** ข้อจำกัด 20 ห้องต่อหน้า ให้เคสค้นหากรองผลเหมือน TC-BKG-UI004-106 · สคริปต์ที่แก้ตามคำตัดสินร่างโดย AI และ **ยังไม่ผ่าน QA review**

| TC ID | สิ่งที่เปลี่ยน | Tag |
|---|---|---|
| TC-BKG-UI004-101, 103 | กรองด้วยสิ่งอำนวยความสะดวกถาวร `E2E Search Filter` · ห้อง fixture ทุกห้องมีรายการนี้ รวมห้องที่คาดว่าไม่แสดง เพื่อไม่ให้ตัวกรองเป็นเหตุที่ห้องหาย | [Inferred] EX ไม่ได้ระบุสิ่งอำนวยความสะดวก |
| TC-RMM-UI013-110 | ห้องที่จะลบมีรายการเดียวกัน กรองเมื่อค้นหา · เพิ่มตัวควบคุมว่าห้อง E2E Search A ยังแสดง | [Recommended] |
| TC-BKG-UI004-102 | ไม่กรอง: EX-mrr-107 หมายถึงทุกห้องในระบบ และคาดผลว่าง จึงไม่ติดการแบ่งหน้า | [Explicit] EX-mrr-107 · OQ-T1-11 (2) |
| `support/search-fixture.ts` | `ensureSearchFacility` สร้างหรือเปิดใช้รายการนี้ · `ensureRoom` บันทึกห้องเวอร์ชันใหม่ (API-023) ให้ห้อง fixture เดิมที่ยังไม่มี | [Inferred] |

ผลรันบน Docker stack เครื่องนี้ chromium [Inferred จากผลรันในเครื่อง ไม่ได้เก็บใน repo · ไม่ใช่การรันชุดเต็ม และไม่ทับ `test/results.json`]: `t1-search-delete` และ `t1-draft-ex` ผ่าน 9/9 · negative check ในสำเนาชั่วคราว (ลบแล้ว) ล้ม 3/3 ที่ assertion "ไม่แสดง" (Expected 0, Received 1): 101 ค้นด้วย 4 คน · 103 ไม่สร้างการจองรออนุมัติ · RMM-UI013-110 ค้นก่อนลบ · ไม่ได้ทำ negative check แยกของห้อง C (ปิดปรับปรุง)

ข้อจำกัดที่เหลือ: ถ้ามีห้องอื่นใช้ `E2E Search Filter` เกินหน้าแรก ปัญหาเดิมจะกลับมา

## B28. E2E หลัง ADR-027 (GAP-mrr-027, GAP-mrr-029) · 2026-12-01

**ร่างและรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| TC ID | EX | สิ่งที่เปลี่ยน | Type | Data Source |
|---|---|---|---|---|
| TC-APR-UI010-115 | EX-mrr-177 | ใหม่: ระหว่างประชุม คงอุปกรณ์ที่ปิดใช้และเพิ่มรายการ บนหน้าจอ · ตรวจฐานข้อมูล ร่องรอย และจำนวน Email ไม่เพิ่ม (มีตัวควบคุมว่าตัวกรองจับจดหมายตอนจองได้) | Positive | real |
| TC-APR-UI010-116 | EX-mrr-178 | ใหม่: เอาออกบนหน้าจอ ฟอร์มไม่เสนออีก · เพิ่มกลับที่ API-014 ถูกปฏิเสธ ไม่มีร่องรอยใหม่ | Negative | real |
| TC-APR-UI010-112 | EX-mrr-164 | จากสั่ง API เป็นกดผ่านหน้าจอ (T1R-Q1) | Positive | real |
| TC-APR-UI011-106 | EX-mrr-161 | จากสั่ง API เป็นกดอนุมัติบนหน้าจอ และตรวจชื่ออุปกรณ์ที่ขอ (ADR-027) | Negative | real |

ผลรันชุดเต็มบน Docker stack เครื่องนี้ (build image ใหม่จาก source ก่อน commit `cad27d5` ซึ่งเนื้อหาตรงกัน) chromium 250: **248 passed · 1 failed · 1 skipped** [Inferred จากผลรันในเครื่อง ไม่ได้เก็บใน repo · `test/results.json` ยังเป็นรอบ T3 เดิม] · สี่เคสในตารางผ่าน

| TC ที่ล้ม | Category | หลักฐาน | Tag |
|---|---|---|---|
| TC-NTF-UI008-109 (คาด 503 ได้ 409) | Test Data Issue | ช่วงที่เคสย้ายไป (14:50–15:50) ทับการจอง `E2E inactive …` 15:40–16:40 ของห้องเดียวกัน ซึ่งสร้างก่อนเคสนี้ประมาณ 3 นาทีในรอบเดียวกัน · รัน `t1-partial-reject` เดี่ยว 3 รอบ ผ่าน 5/5 ทุกรอบ | [Inferred] จากฐานข้อมูล dev · ไม่ได้เก็บ response body |

**ยังไม่ได้ทำ negative check ของ E2E สี่เคสในตาราง** (ต่างจาก §B25) · negative check ที่ทำคือของเทส jest AC-mrr-177, 178 ซึ่งล้มตรงข้อ

Test Data Issue ข้างบนยังเปิดอยู่: ยังไม่ได้แก้ต้นเหตุของข้อมูลชน · ยังไม่ได้สร้าง `t2-coverage-tables.md` และ `req-handoff-test-links.md` ใหม่

## B29. E2E หลัง ADR-028 (GAP-mrr-030) · 2026-12-01

**ร่างและรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| TC ID | AC | สิ่งที่ตรวจ | Type | Data Source |
|---|---|---|---|---|
| TC-APR-UI010-117 | AC-mrr-141 (ไม่ครอบเงื่อนไขผู้เข้าร่วมบัญชีไม่ active) | ระหว่างประชุม เลื่อนเวลาสิ้นสุดบนหน้าจอ · ตรวจเวลาในฐานข้อมูล ผู้เข้าร่วม ร่องรอย และ Email เพิ่ม 1 ฉบับ | Positive | real |

ยังไม่ได้ผูกกับ EX-mrr-138 ใน `e2e-ex-map.json` เพราะ EX กำหนดผู้เข้าร่วมบัญชีไม่ active ซึ่งเคสนี้ไม่มี · ยังไม่ได้ทำ negative check ของ E2E เคสนี้ (เทส web ใหม่ 10 เคส: ล้มก่อนแก้โค้ด 7 · อีก 3 เคส 'ไม่แสดงช่อง' ผ่านตั้งแต่ก่อนมีโค้ด จึงถอดเงื่อนไข underWay ชั่วคราว: 'ก่อนเวลาเริ่ม' และ 'หลังจบประชุม' ล้มตามคาด · 'System Administrator' ยังผ่านเพราะฟอร์มถูกซ่อนด้วยเงื่อนไขบทบาทชั้นนอก ซึ่งไม่ได้ถอดทดสอบ · คืนโค้ดแล้ว ผ่าน 27/27)

ผลรันชุดเต็มบน image ที่ build ใหม่จาก working tree ก่อน commit chromium 251: **249 passed · 1 failed · 1 skipped** [Inferred จากผลรันในเครื่อง ไม่ได้เก็บใน repo · `test/results.json` ยังเป็นรอบ T3]

| TC ที่ล้ม | Category | หลักฐาน | Tag |
|---|---|---|---|
| TC-NTF-UI008-109 (คาด 503 ได้ 409) · ล้มเป็นรอบที่สองของวันนี้ (ต่อจาก §B28) | Test Data Issue | ช่วงที่เคสย้ายไป 14:10–15:10 ทับการจอง `E2E ADR017 F5 edt` 13:20–14:50 ของห้องเดียวกัน ซึ่งสร้างก่อนเคสนี้ประมาณ 5 นาที · รันไฟล์ `t1-partial-reject` เดี่ยวผ่าน 5/5 | [Inferred] จากฐานข้อมูล dev หลังรอบรัน ก่อนเก็บกวาด |

[Recommended] แก้ที่ตัวเคส: เคสย้ายเวลาโดยเปลี่ยนเฉพาะชั่วโมง จึงชนได้เมื่อการจองของเคสอื่นอยู่ในช่วงปลายทาง · ยังไม่ได้แก้

## B30. QA review ของ §B27–B29 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `5b3b5bd`: §B27, §B28, §B29, แถว CSV 8 แถว, `e2e-ex-map.json` และสคริปต์ที่เกี่ยวข้อง · ข้อความ "ยังไม่ผ่าน QA review" ในสามหัวข้อนั้นเป็นสถานะก่อนข้อนี้ | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `5b3b5bd` (รวมการแก้ TC-NTF-UI008-109) · แถว CSV อื่นที่ยังเขียนว่ายังไม่ผ่าน review · คำตอบไม่ได้ระบุ Priority ของ TC-APR-UI010-115, 116, 117 จึงคงค่าเดิม

## B31. แก้ TC-NTF-UI008-109 (Test Data Issue จาก §B28, §B29) · 2026-12-01

**แก้และรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| ต้นเหตุ | เคสย้ายเวลาจองด้วยการบวก 4 ชั่วโมงในวันเดิมโดยไม่ตรวจว่าปลายทางว่าง · `nearSlot` รู้เฉพาะช่องที่มีตอนโหลดไฟล์กับช่องที่แจกเอง | [Inferred] จากโค้ดของเคสและฐานข้อมูล dev |
| จำลอง | ใส่การจองขวางช่วงปลายทางในสำเนาชั่วคราว: เคสเดิมได้ 409 (คาด 503) · เคสที่แก้ผ่าน · สำเนาลบแล้ว | [Inferred] ผลรันในเครื่อง |
| วิธีแก้ | `freeFourHoursLater` ถามฐานข้อมูลตอนใช้ หาวันแรก (วันเดิมหรือถัดไป ไม่เกิน 60 วัน) ที่ห้องเดียวกันว่างในช่วง +4 ชั่วโมง · Expected Result ของเคสไม่เปลี่ยน | [Recommended] |
| ผล | `t1-partial-reject` 5/5 สามรอบ · ชุดเต็ม chromium 251: 249 passed · 1 failed · 1 skipped · TC-NTF-UI008-109 ผ่าน | [Inferred] ผลรันในเครื่อง ไม่ได้เก็บใน repo |

รูปแบบ "บวกชั่วโมงในวันเดิม" ยังมีในเคสอื่น (ค้นด้วยข้อความ `replace('T1`): `t1-clock.spec.ts`, `t1-delta.spec.ts`, `t1-inactive-recipients.spec.ts`, `t1-jobs.spec.ts` · ยังไม่ได้แก้ และไม่ได้ประเมินรายจุดว่าชนได้เพียงใด

| TC ที่ล้มในชุดเต็มรอบนี้ | Category | หลักฐาน | Tag |
|---|---|---|---|
| TC-RMM-UI014-203 (EX-mrr-165) | Test Data Issue | ฐานข้อมูล dev มีสิ่งอำนวยความสะดวก 73 รายการ (ใช้งาน 3) · UI-mrr-014 แบ่งหน้าละ 50 และเคสอ่านเฉพาะหน้าแรก · สิ่งอำนวยความสะดวกลบไม่ได้ จึงสะสมทุกรอบ รวมรอบรันและเคสใหม่ของวันนี้ · รันเดี่ยว 3 รอบล้ม 3 รอบ | [Inferred] · **ยังไม่ได้แก้** |

## B32. แก้ TC-RMM-UI014-203 · 2026-12-01

**แก้และรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| วิธีแก้ | `turnToRow` เปิดจากหน้าแรกแล้วกด "หน้าถัดไป" จนเจอแถวของรายการที่เคสสร้าง · assertion ติ๊ก / ไม่ติ๊กเหมือนเดิม · ไม่แตะข้อมูลเดิมในฐานข้อมูล | [Recommended] |
| ผล | รันเดี่ยว 3 รอบผ่าน (ก่อนแก้ล้ม 3 รอบ §B31) · ชุดเต็ม chromium 251: 249 passed · 1 failed · 1 skipped · TC-RMM-UI014-203 ผ่าน · ไม่ได้ทำ negative check แยก | [Inferred] ผลรันในเครื่อง ไม่ได้เก็บใน repo |

| TC ที่ล้มในชุดเต็มรอบนี้ | Category | หลักฐาน | Tag |
|---|---|---|---|
| TC-APR-UI010-111 (EX-mrr-138) คาด 200 ได้ 409 'ห้องนี้ไม่ว่างในช่วงเวลาที่เลือก กรุณาเลือกเวลาอื่น' | Test Data Issue | เคสกันเวลาด้วย `nearSlot()` 1 ชั่วโมง แล้วขยายเวลาสิ้นสุดเลยช่วงที่กันไว้ 30 นาที · ฐานข้อมูลมีการจอง 16:00–17:00 ของเคสกลุ่มนี้และการจองอื่น 17:05–18:05 ในห้องเดียวกัน (จับคู่จากเวลา ไม่ได้ยืนยันด้วยรหัสการจองของเคส) · รันไฟล์เดี่ยว 3 รอบผ่าน 18/18 | [Inferred] · **ยังไม่ได้แก้** |

[Recommended] ให้เคสกันเวลา 2 ชั่วโมง (`nearSlot(undefined, 2)`)

## B33. QA review ของ §B31–B32 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `1662109`: §B31, §B32 และสคริปต์ที่แก้ (`t1-partial-reject.spec.ts`, `t1-chg009.spec.ts`) · ข้อความ "ยังไม่ผ่าน QA review" ในสองหัวข้อนั้นเป็นสถานะก่อนข้อนี้ | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `1662109`

## B34. แก้ต้นเหตุร่วมของการชนเวลา (ตัวเลือก ข ของ TC-APR-UI010-111) · 2026-12-01

**ตรวจ แก้ และรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| ต้นเหตุร่วม | `nearSlot` เมื่อสุ่ม 300 ครั้งแล้วยังชน คืนช่องที่ชนโดยไม่แจ้ง · สุ่มวันจาก 28 วัน และนับการจองทุกห้อง · วัดด้วย log ชั่วคราวในชุดเต็ม: 141 ครั้ง ได้ช่องชน 14 ครั้ง (กันทั้ง 6 และ 1 ชั่วโมง) | [Inferred] ผลรันในเครื่อง |
| แก้ 1 · `support/world.ts` | หลังพลาด 100 ครั้ง ขยายช่วงวันทีละสัปดาห์ · อ่านการจองที่มีอยู่ล่วงหน้า 240 วัน · หาไม่ได้ให้ error แทนการคืนช่องชน | [Recommended] |
| แก้ 2 · เคสที่ย้ายหรือขยายเวลาเกินช่วงที่กันไว้ | `t1-delta` TC-NTF-UI008-110 และ `t1-inactive-recipients` TC-APR-UI010-111, TC-APR-UI011-105 กัน 2 ชั่วโมง | [Recommended] |
| ขอบเขตการตรวจ | ค้นด้วยข้อความ (การแทนชั่วโมง, บวกเวลา, `admin-edit` และ PATCH ที่ส่งเวลา) แล้วอ่านจุดที่พบ · จุดอื่นที่พบกันเวลาไว้พอหรือคาดว่าถูกปฏิเสธ · ไม่ได้อ่านทุกเคสทั้งชุด | [TBD] |
| ที่ยังเหลือ | `book()` เมื่อได้ 409 จะสุ่มวันใหม่โดยไม่เช็กกับ `nearSlot` และไม่กันชั่วโมงเผื่อ · ยังไม่ได้แก้ | [Inferred] |
| ผล | รอบมี log: คืนช่องชน 0 จาก 141 ครั้ง · 12 ครั้งอยู่เกิน 30 วัน ไกลสุด 43 วัน · 250 passed 1 skipped · รอบสะอาดบน image ที่ build ใหม่: 250 passed 1 skipped 0 failed · สองรอบติดกันไม่พิสูจน์ว่าจะไม่มีการล้มแบบสุ่มอีก | [Inferred] ไม่ได้เก็บใน repo |

ผลข้างเคียงที่ตรวจ: ช่องที่ขยายเกิน 30 วันปนกับการจองของ `booking.spec.ts` (30–730 วัน) ในรายการ "การจองของฉัน" · ค้นข้อความแล้วพบว่าเคสที่ต้องหาแถวของตัวเองใช้ `support/my-bookings.ts` ซึ่งไล่ทุกหน้า · ไม่ได้อ่านทุกเคส [TBD] · แก้คอมเมนต์ใน `world.ts` ให้ตรง

เทส web ที่เพิ่มในรอบเดียวกัน (FE-mrr-009): AC-mrr-137 ใหม่ และเติมรหัส AC-mrr-145 ในเคสเดิม · negative check ล้มตรงข้อทั้งสอง

## B35. ผลตรวจ UI-mrr-010 และ 011 ด้วย skill frontend-design และการแก้ F1, F2 · 2026-12-01

**ตรวจ แก้ และรันโดย AI ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review** · ภาพและการวัดเป็น `[stub]` (browser ตอบ API เอง) ใช้ดูการจัดวางเท่านั้น และภาพไม่ได้เก็บใน repo

| ID | หน้า | สิ่งที่พบ | สถานะ | Tag |
|---|---|---|---|---|
| F1 | UI-mrr-010 | ข้อความเรื่อง Email ของช่องเวลาสิ้นสุดอยู่ห่างช่อง 26px แต่ห่างหัวข้ออุปกรณ์เสริม 2px | แก้แล้ว: อยู่ในช่อง เว้นจากช่องอุปกรณ์ 24px | [Inferred] วัดจากหน้าจอ |
| F2 | UI-mrr-010 | ข้อความเดียวกันไม่อยู่ใน `aria-describedby` ของช่อง | แก้แล้ว พร้อมเทส web ที่ล้มก่อนแก้ | [Inferred] |
| F3 | UI-mrr-010 | มี error ที่ช่องแล้ว focus ยังอยู่ที่ปุ่ม (วัดเฉพาะช่องเวลาสิ้นสุด) | ยังเปิด | [Inferred] |
| F4 | UI-mrr-010 | 'ไม่พบอุปกรณ์เสริมบางรายการ' ขึ้นเป็นแถบเหนือฟอร์ม ไม่อยู่ที่ช่องอุปกรณ์ | ยังเปิด | [Inferred] จากการอ่านโค้ด ไม่ได้จำลองในภาพ |
| F5 | UI-mrr-011 กว้าง 375 | คอลัมน์ 'ค่าที่ขอเปลี่ยน' อยู่นอกจอ ขณะที่ปุ่ม 'อนุมัติคำขอ' มองเห็น ต้องเลื่อนตารางด้านข้าง | ยังเปิด · เป็นของ FE-mrr-011 ให้บันทึกตอน review หน่วยนั้น | [Inferred] จากภาพ · [TBD] ต้องให้ design ตัดสินวิธีแสดงบนมือถือหรือไม่ |

ผลหลังแก้: web 365/365 · ชุดเต็ม chromium บน image ที่ build ใหม่ 250 passed 1 skipped 0 failed [Inferred ผลรันในเครื่อง ไม่ได้เก็บใน repo]

## B36. QA review ของ §B34–B35 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบ §B34 และ §B35 ณ commit `603bb2e` · ข้อความ "ยังไม่ผ่าน QA review" ในสองหัวข้อนั้นเป็นสถานะก่อนข้อนี้ · F3, F4, F5 ยังเปิดตาม §B35 (การ review ไม่ได้ปิดข้อใด) | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `603bb2e`

## B37. QA review ของ T3 รอบ 2 และงาน build วันนี้ · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `ffab653`: [T3 รอบ 2](t3-results-2026-12-01-r2.md) · เทสที่เพิ่มใน FE-mrr-010, 032, 011 · การแก้ `1ade9fc` | [Explicit] คำแจ้งของผู้ใช้ |
| ต้องเพิ่ม E2E กดอนุมัติสำเร็จบน UI-mrr-011 และเคสบั๊กหน้าว่างไหม | คำแจ้งไม่ได้ระบุ | ยังเปิด | [TBD] |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `ffab653` · การ review ไม่ได้ปิด finding ใดของ FE-mrr-009 หรือ FE-mrr-011

## B38. QA review ของ FE-mrr-007, 043, 044 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง: commit `335a99f` (hook `useLeaveEmptyPage`, UI-mrr-009, เทส AC-mrr-146, 172, 173, 175) · `aea7776` (jest AC-mrr-168, 171) · `1347d32` (UI-mrr-012, AC-mrr-167) | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `6a456dd` · การ review ไม่ได้ปิด finding หรือคำถาม [TBD] ข้อใด

## B39. แก้ locator ของ TC-BKG-UI004-106 หลังเปลี่ยน row key ของหน้าค้นหา · 2026-12-01

**AI แก้ตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| สาเหตุ | design ประกาศ key ของ ENT-003 เป็น `room` + `versionNo` · `/dev:build --write` ของ FE-mrr-042 ปฏิเสธ `row_key` เดิมที่เป็น `name` (gate 129) | [Explicit] ข้อความปฏิเสธของสคริปต์ |
| แก้ในแอป | `RoomSearchPage.tsx`: `data-row-key` เปลี่ยนจากชื่อห้องเป็น id ของห้อง | [Explicit] commit `d0f8343` |
| แก้สคริปต์ | `t1-draft-ex.spec.ts`: TC-BKG-UI004-106 หาแถวด้วย `roomId` ที่เคสได้จากการสร้างห้อง · assertion และ Expected ไม่เปลี่ยน | [Explicit] commit `d0f8343` |
| ผล | เฉพาะเคสที่ชื่อมี `UI004` บน stack ที่ build ใหม่: 6/6 ผ่าน · ใช้ reporter list จึงไม่ได้แก้ `test/results.json` · ยังไม่ได้รันชุดเต็ม | [Inferred] ผลรันในเครื่อง ไม่ได้เก็บใน repo |

## B40. QA review ของงาน build 5 หน่วย และการตัดสินเรื่อง E2E · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `71b0e76`: `c8b8ac6` · `cc132b8` · `739ee70` · `a43e92c` · `d0f8343` · ระเบียน `/dev:review` ใน `4f10dd3` · §B39 · [T3 รอบ 3](t3-results-2026-12-01-r3.md) | [Explicit] คำแจ้งของผู้ใช้ |
| ต้องเพิ่ม E2E ที่กดบนหน้าจอและเคสบั๊กหน้าว่างไหม | เพิ่ม | ปิดคำถามที่ค้างใน §B37 · เคสอยู่ใน §B41 | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `71b0e76`

## B41. E2E ที่กดบนหน้าจอและเคสหน้าสุดท้ายที่ว่าง · 2026-12-01

**ออกแบบ เขียน และรันโดย AI ตามที่ผู้ใช้สั่ง (§B40) · ยังไม่ผ่าน QA review** · สคริปต์ใหม่ `test/e2e/t1-screen-clicks.spec.ts` ไม่ได้แก้ spec เดิม · แถวใน CSV 5 แถว

| TC ID | สิ่งที่กดบนหน้าจอ | Requirement | Tag |
|---|---|---|---|
| TC-APR-UI009-110 | "อนุมัติ" บน UI-mrr-009 | BR-mrr-004@v1 / EX-mrr-013 | [Explicit] ข้อความและสถานะตาม EX · [Inferred] แถวหายจากคิว |
| TC-APR-UI011-107 | "อนุมัติคำขอ" บน UI-mrr-011 | BR-mrr-014@v1 / EX-mrr-045 | เช่นเดียวกัน |
| TC-RMM-UI012-106 | "ปิดปรับปรุง" และ "เปิดใช้งาน" บน UI-mrr-012 | BR-mrr-012@v1 / EX-mrr-016 | [Explicit] ครึ่งปิดปรับปรุง · [Inferred] ครึ่งเปิดกลับ |
| TC-RMM-UI012-107 | "ลบห้อง" แล้วตอบตกลง | BR-mrr-005@v3 / EX-mrr-168 | [Explicit] ไม่ตรวจ Email ซ้ำกับ TC-RMM-UI012-104 |
| TC-RMM-UI012-108 | ลบห้องเดียวของหน้า 2 ของผลค้นหา | BR-mrr-005@v3 เฉพาะคำสั่งลบ | [Inferred] พฤติกรรมกลับหน้า 1 ไม่มี BR หรือ EX กำหนด [TBD] |

| ตรวจ | ผล | Tag |
|---|---|---|
| รันกับโค้ดจริง บน image ที่ build ใหม่ | 5/5 ผ่าน | [Inferred] ผลรันในเครื่อง |
| negative check รอบ A (แก้แอปชั่วคราว: ปุ่มอนุมัติ UI-mrr-009 ไม่ทำงาน · ปุ่มอนุมัติ UI-mrr-011 ส่ง reject · UI-mrr-012 ไม่อ่านรายการใหม่หลังปิดปรับปรุง · ถอด `useLeaveEmptyPage` ของ UI-mrr-012) | ล้ม 4: UI009-110 · UI011-107 · UI012-106 · UI012-108 · UI012-107 ผ่าน (รอบนี้ไม่ได้ทำให้การลบเสีย) | [Inferred] |
| negative check รอบ B (ปุ่มลบห้องไม่ส่งคำสั่ง) | UI012-107 ล้ม | [Inferred] |
| หลังคืนโค้ดและ build ใหม่ | 5/5 ผ่าน | [Inferred] |

ช่องว่างที่เหลือ
- บั๊กหน้าว่าง: TC-RMM-UI012-108 รัน hook `useLeaveEmptyPage` ซึ่ง UI-mrr-009 ใช้ตัวเดียวกัน **แต่ไม่มี E2E ที่หน้า UI-mrr-009 เอง** · UI-mrr-011 ใช้โค้ดของตัวเอง มีแค่ vitest · เหตุผล: สองหน้านี้เป็นคิวรวมที่กรองไม่ได้ การเติมให้เกิน 20 จะทิ้งการจองและร่องรอยที่ลบไม่ได้ [Recommended] ถ้าย้าย UI-mrr-011 มาใช้ hook จะอยู่ใต้ E2E นี้ทางอ้อม
- ปุ่ม "ปฏิเสธคำขอ" บน UI-mrr-011 แบบสำเร็จ ยังไม่มีเคสกดบนหน้าจอ
- ข้อมูลของ TC-RMM-UI012-108 ถ้ารอบรันหยุดกลางทาง (เพิ่มหลังบันทึก §B42): ห้องปิดปรับปรุง 21 ห้องไม่โผล่ในหน้าค้นหาห้องว่าง แต่จะยังอยู่ในรายการ UI-mrr-012 และในรายงานการใช้ห้องที่ออกหลังจากนั้น · `global-setup.ts` เก็บกวาดเฉพาะรหัส `E2E-PGR-%` ซึ่งไม่ตรงกับ `E2E-PG-` [Recommended] เพิ่มรหัสนี้ใน setup (เป็นสคริปต์ที่ใช้ร่วมกัน ยังไม่ได้แก้)
- ทุกรอบที่เคสนี้รันจะทิ้งช่วงปิดปรับปรุง 21 ช่วงที่ไม่ถูกปิดไว้กับห้อง ARCHIVED (ตรงกับ minor ในระเบียน review ของ FE-mrr-043) [Inferred] จากการอ่านโค้ด

## B42. ปิด phase 3 (Build) โดย QA_Noppasorn · 2026-12-01

**ตามที่ผู้ใช้แจ้งและยืนยันในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน** · plugin `dev` ไม่มีคำสั่งบันทึกการปิด phase จึงบันทึกที่นี่ · ไม่ได้แก้ `features.json` ด้วยมือ

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| การตัดสิน | ปิด phase 3 โดย QA_Noppasorn · ผู้ใช้ยืนยันอีกครั้งหลังเห็นผล T3 รอบ 4 และรายการที่ยังค้างด้านล่าง | [Explicit] คำตอบของผู้ใช้ |
| ณ build | branch `dev/remaining-units-2026-12-01` · `a9227e1` (โค้ดและเทสที่รัน) · รายงานอยู่ใน `768f250` | [Explicit] git |
| `/dev:check --cp4` | clear ครบ 5/5 (รันซ้ำหลัง T3 รอบ 4) · หน่วยงาน 42/42 validated · สคริปต์ระบุว่าขั้นสุดท้ายเป็นของคน | [Explicit] ผลคำสั่ง |
| [T3 รอบ 4](t3-results-2026-12-01-r4.md) | Playwright chromium 255 ผ่าน · 1 ข้ามโดยออกแบบ · 0 ล้ม · jest 596/596 · vitest 398/398 | [Inferred] ผลรันในเครื่อง |

ที่ยังค้าง ณ ตอนปิด (การปิดไม่ได้ปิดรายการเหล่านี้)

| รายการ | สถานะ | Tag |
|---|---|---|
| รายงาน T3 รอบ 4 · §B41 · `t1-screen-clicks.spec.ts` และแถว CSV 5 แถว | ยังไม่ผ่าน QA review | [Explicit] |
| `/dev:review` | มีระเบียน 5 จาก 42 หน่วย | [Explicit] `features.json` |
| finding ที่ยังเปิด | F5 (important · FE-mrr-011 รอ design) และ minor ในระเบียน review | [Explicit] `features.json` |
| G3 เงื่อนไข Critical/High เปิดอยู่ = 0 | ไม่ได้ตรวจ defect list | [TBD] |
| คำถาม F5 · รายชื่อผู้เข้าร่วมในคำขอแก้ไข · พฤติกรรมหน้าสุดท้ายที่ว่าง | TBD - Require Business Confirmation | [TBD] |
| PR #1 และงานบน branch นี้ | ยังไม่เข้า `main` ณ ตอนบันทึก | [Explicit] |

การปิด phase 3 ไม่ใช่การตัดสิน Go/No-Go ซึ่งเป็นของ PO

## B43. QA review ของ §B41 และ T3 รอบ 4 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `fe6c329`: §B41 (รวมหมายเหตุที่เติมใน `fe6c329`) · `test/e2e/t1-screen-clicks.spec.ts` · แถว CSV 5 แถว · การผูก EX 4 รายการใน `e2e-ex-map.json` · [T3 รอบ 4](t3-results-2026-12-01-r4.md) · ข้อความ "ยังไม่ผ่าน QA review" ใน §B41 และ §B42 เป็นสถานะก่อนข้อนี้ | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `fe6c329` · การ review ไม่ได้ปิด finding หรือคำถาม [TBD] ข้อใด

## B44. global-setup เก็บกวาดห้อง `E2E-PG-%` · 2026-12-01

**AI แก้และรันตามที่ผู้ใช้สั่ง · ยังไม่ผ่าน QA review**

| เรื่อง | รายละเอียด | Tag |
|---|---|---|
| แก้ | `test/e2e/global-setup.ts` เพิ่ม 1 คำสั่ง: ตั้งห้องรหัส `E2E-PG-%` เป็น ARCHIVED ก่อนการรันทุกครั้ง (แบบเดียวกับ `E2E-PGR-%`) · ตอบข้อ [Recommended] เรื่อง setup ใน §B41 ซึ่งเขียนไว้ว่ายังไม่ได้แก้ | [Explicit] คำสั่งของผู้ใช้ |
| ตรวจ | ตั้งห้อง `E2E-PG-` 1 ห้องกลับเป็นปิดปรับปรุงด้วย SQL แล้วรัน TC-BKG-UI004-104 (เรียก global-setup) · ก่อนแก้: ห้องยังปิดปรับปรุง · หลังแก้: ห้องเป็น ARCHIVED · เคสผ่านทั้งสองครั้ง | [Inferred] ผลรันในเครื่อง ไม่ได้เก็บใน repo |
| ขอบเขต | ไม่ได้รันชุดเต็มหลังแก้ · `test/results.json` ไม่เปลี่ยน (ใช้ reporter list) | [Explicit] |
| ยังเหลือ | คำสั่งนี้เปลี่ยนเฉพาะสถานะห้อง **ไม่ได้ปิด** ช่วงใน `room_maintenance_periods` ที่ `end_at` ยังว่าง (ดู §B41 และ minor ของ FE-mrr-043) | [Inferred] จาก SQL ที่เพิ่ม |

## B45. QA review ของเอกสารที่สร้างใหม่และการแก้ global-setup · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน**

| เรื่อง | คำตอบ | ผล | Tag |
|---|---|---|---|
| QA review | QA_Noppasorn review แล้ว | ครอบรายการที่แจ้งว่าค้าง ณ commit `b448aa2`: `d23c966` (`t2-coverage-tables.md`, `req-handoff-test-links.md`) · `b448aa2` (`global-setup.ts`, §B44) · ข้อความ "ยังไม่ผ่าน QA review" ใน §B44 เป็นสถานะก่อนข้อนี้ | [Explicit] คำแจ้งของผู้ใช้ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `b448aa2`

## B46. QA review ของ T2 รอบ 2, T5 และ 14 แถว · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn: review T2 , T5 และเรื่อง 14 แถว แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T2 รอบ 2](t2-coverage-2026-12-01-r2.md) และ [matrix](t2-matrix-2026-12-01-r2.md) | QA review แล้ว ณ commit `b1847a8` | [Explicit] คำแจ้งของผู้ใช้ |
| [T5 2026-12-01](t5-quality-gate-2026-12-01.md) | QA review แล้ว ณ commit `b1847a8` · การ review ไม่ใช่คำตัดสินของ PO | [Explicit] |
| 14 แถวใน T2 §C.2.1 (กลุ่ม ก. สคริปต์ 4 · ข. Requirement ID 3 · ค. Note 7) | QA review แล้ว · คำแจ้งไม่ได้แยกกลุ่ม AI บันทึกว่าครอบทั้ง 14 แถว (T2R2-Q1 · T5 F-1) | [Explicit] คำแจ้ง · การอ่านว่าครอบทุกกลุ่มเป็นของ AI |
| G1 (c) | เหตุที่ยืนยันไม่ได้ (14 แถว) ปิดแล้วตามคำแจ้ง · สถานะใหม่อยู่ใน T5 | [Inferred] |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `b1847a8` · ไม่ได้ปิด finding, ไม่ได้จัด Severity และไม่ได้ตอบคำถาม [TBD] ข้ออื่น

## B47. QA review ของ T3 รอบ 5 และหัวข้ออัปเดตของ T5 · 2026-12-01

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-01 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA: review รายงาน T3 รอบ 5 และหัวข้ออัปเดตของ T5 >> QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T3 รอบ 5](t3-results-2026-12-01-r5.md) | QA review แล้ว ณ commit `7d733f4` | [Explicit] คำแจ้งของผู้ใช้ · เลข commit เป็นการระบุของ AI (ฉบับล่าสุดตอนที่แจ้ง) |
| หัวข้อ "อัปเดตหลัง review" ของ [T5 2026-12-01](t5-quality-gate-2026-12-01.md) | QA review แล้ว ณ commit `7d733f4` · การ review ไม่ใช่คำตัดสินของ PO | [Explicit] คำแจ้ง |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `7d733f4` · ไม่ได้จัด Severity ของ finding 22 ข้อ · ไม่ได้ตัดสิน F5 · ไม่ได้ตอบ Open Questions ของ T3 และ T5 F-2 ถึง F-6 · [TBD] ใน T3 รอบ 5 ยังเปิด (ชุดเต็มไม่ได้เทียบ Expected รายเคส, ที่มาของ `bookings_no_overlap` และ `login_codes_one_issued_per_user`) · ยังไม่ได้กำหนด build ที่จะปล่อย · PO ยังไม่ได้ตัดสิน

## B48. QA ยืนยัน review 14 แถวของ G2R2-01 ซ้ำ · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว · วันที่ 2026-12-02 และครอบทุกแถว`

| เรื่อง | ผล | Tag |
|---|---|---|
| 14 แถวใน [T2 รอบ 2 §C.2.1](t2-coverage-2026-12-01-r2.md) (G2R2-01) | QA review แล้ว ครอบทั้ง 14 แถว · ลงวันที่ 2026-12-02 ตามคำแจ้ง | [Explicit] คำแจ้งของผู้ใช้ |
| ความสัมพันธ์กับ §B46 | §B46 (2026-12-01) บันทึกเรื่องเดียวกันไว้แล้ว · §B48 เป็นการยืนยันซ้ำ ไม่ใช่ review ใหม่ และไม่แทนที่ §B46 | [Inferred] |

ไม่ครอบ: การแก้ใด ๆ ของ 14 แถวหลัง commit `3095457` · ไม่ได้ตอบ [TBD] ข้ออื่น

## B49. QA review ของ T2 รอบ 3, T3 รอบ 6 และ T5 2026-12-02 · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA review T2, T3, T5 และ PO ตัดสิน Conditional Go , T6 ตามกติกา test/CLAUDE.md`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T2 รอบ 3](t2-coverage-2026-12-02.md) | QA review แล้ว ณ commit `7c1f5b9` | [Explicit] คำแจ้งของผู้ใช้ · เลข commit เป็นการระบุของ AI (ฉบับล่าสุดตอนที่แจ้ง) |
| [T3 รอบ 6](t3-results-2026-12-02.md) | QA review แล้ว ณ commit `7c1f5b9` | [Explicit] |
| [T5 2026-12-02](t5-quality-gate-2026-12-02.md) | QA review แล้ว ณ commit `7c1f5b9` · การ review ไม่ใช่คำตัดสินของ PO | [Explicit] |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `7c1f5b9` · ไม่ได้จัด Severity ของ finding 22 ข้อและรายการ UI-mrr-007 (F-7) · ไม่ได้ตอบ T2R3-Q1, Q2 และ Open Questions ของ T3 · คำแจ้งไม่ได้ระบุว่า review แล้วพบอะไรแก้หรือไม่

## B50. QA review ของ T6, Severity ของ finding และคำตอบ T6-Q1..Q3 · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว . จัด Severity ของ finding: Medium` · `T6-Q1 >> ไม่ต้อง . T6-Q2: 2026-12-20 และ User ที่เกี่ยวข้องเข้ามา feedback UAT . T6-Q3: ตาม G0-G3`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T6 SIT summary](t6-sit-summary-2026-12-02.md) | QA review แล้ว ณ commit `be5263b` | [Explicit] คำแจ้ง · เลข commit เป็นการระบุของ AI |
| Severity ของ finding | **Medium** · คำแจ้งไม่ได้ระบุขอบเขต · AI อ่านว่าครอบ finding 22 ข้อใน [T5 §D](t5-quality-gate-2026-12-02.md) · **[TBD]** รวมรายการ UI-mrr-007 (F-7) ด้วยหรือไม่ และถือว่าแทน Severity ที่ AI เสนอรายกลุ่ม (Medium / Low) ทุกกลุ่มหรือไม่ | [Explicit] คำแจ้ง · [Inferred] ขอบเขต |
| T6-Q1 (Exit Criteria ของ SIT นอก G0–G3) | ไม่ต้อง | [Explicit] คำแจ้ง · ไม่ได้ระบุผู้ตอบ |
| T6-Q2 (UAT) | 2026-12-20 · ผู้ใช้ที่เกี่ยวข้องเข้ามาให้ feedback | [Explicit] คำแจ้ง · ไม่ได้ระบุผู้ตอบ |
| T6-Q3 (เงื่อนไขของ Conditional Go) | ตาม G0–G3 | [Explicit] คำแจ้ง · ไม่ได้ระบุผู้ตอบ |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `be5263b` · Severity Medium ไม่ใช่ Critical/High จึงไม่เปลี่ยนผล G3 (3) ตามเกณฑ์ที่เขียนไว้ [Inferred] · ไม่ได้ตอบ T2R3-Q1, Q2 และ T5 F-2, F-3, F-5, F-6 · ไม่ได้กรอกช่อง Sign-off ของ T6

**ผู้ใช้ตอบเพิ่มในเซสชันเดียวกัน (2026-12-02):** (1) Severity Medium ครอบ finding 22 ข้อใน T5 §D **และรวมรายการ UI-mrr-007** · (2) ข้อปลายทางจริงและ uptime **นับเป็นเงื่อนไขด้วย** · (3) ผู้ใช้ที่จะให้ feedback UAT: **Thanicha** · ผู้ยืนยันผล UAT: **Udom** · ทั้งหมด [Explicit] คำแจ้ง · ไม่ได้ระบุผู้ตอบ · AI ไม่ได้ลงนามแทน

## B51. คำตอบ T7-Q1..Q3 · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `T7-Q1: ใช่ . T7-Q2: เพิ่ม EX . T7-Q3: ไม่ต้อง`

| เรื่อง | ผล | Tag |
|---|---|---|
| T7-Q1 | change ที่เลือก regression คือการแก้ UI-mrr-007 ตาม ADR-030 ที่ยังไม่ทำ | [Explicit] คำแจ้ง |
| T7-Q2 | ให้เพิ่ม EX ของพฤติกรรม ADR-030 · EX เป็นของ req · ใน `docs/wiki` ไม่มี BR ที่พูดเรื่องการแบ่งหน้า จึง **ยังไม่รู้ว่า EX พิสูจน์ BR ข้อไหน** · AI ร่างใบขอถึง req ([req-request-ex-empty-last-page-2026-12-02.md](req-request-ex-empty-last-page-2026-12-02.md)) ไม่ได้เพิ่ม EX เอง | [Explicit] คำแจ้ง · [TBD] BR |
| T7-Q3 | ไม่ต้องรัน jest และ NFR-005 ใน Core ของรอบนี้ | [Explicit] คำแจ้ง |

ไม่ครอบ: การเพิ่ม EX ใน wiki (ยังไม่ทำ) · ไม่ได้เขียนเคสใหม่

## B52. QA review ของ 4 แถวที่เพิ่ม/แก้หลัง §B50 (G1 (c)) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว 4 แถว G1 (c)`

| เรื่อง | ผล | Tag |
|---|---|---|
| TC-MYB-UI007-109 · TC-APR-UI009-111 · TC-APR-UI011-109 (เพิ่มใหม่ AC-mrr-179..181) และ TC-RMM-UI012-108 (เพิ่ม EX-mrr-182 ใน Requirement ID) | QA review แล้ว ณ commit `f282584` · คำแจ้งไม่ได้ระบุชื่อแถวเอง AI ระบุตาม [T2 รอบ 4 G2R4-01](t2-coverage-2026-12-02-r2.md) | [Explicit] คำแจ้ง · [Inferred] รายชื่อแถวและเลข commit |
| G1 (c) | เหตุที่ยืนยันไม่ได้ (4 แถว) ปิดแล้วตามคำแจ้ง | [Inferred] |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `f282584` · ไม่ได้ปิด G2R4-02 (AC ไม่มีเทสอ้าง), G2R4-03 (โค้ด UI-mrr-007), G2R4-04 (ข้อมูล 41 รายการ) · ไม่ได้ตอบ T2R4-Q1, Q2 · Note ของ 4 แถวมีบรรทัดต่อท้ายแล้วว่า review แล้ว §B52

## B53. QA review ของ T5 รอบใหม่ (2026-12-02 รอบที่สอง) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T5 รอบใหม่](t5-quality-gate-2026-12-02-r2.md) | QA review แล้ว ณ commit `342a46e` · การ review ไม่ใช่คำตัดสินของ PO | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: [T2 รอบ 4](t2-coverage-2026-12-02-r2.md) ส่วนที่นอกเหนือจาก 4 แถวของ §B52 (คำแจ้งไม่ได้ระบุ · ถ้าหมายถึงด้วย ให้แจ้ง) · การแก้ใด ๆ หลัง commit `342a46e` · ไม่ได้ตอบ F-8, T2R4-Q1, Q2 และ F-2, F-3, F-5, F-6 · ไม่ได้เป็นคำตัดสิน Go/No-Go

## B54. QA review ของ T7 รอบใหม่ (2026-12-02 รอบที่สอง) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T7 รอบใหม่](t7-regression-2026-12-02-r2.md) | QA review แล้ว ณ commit `5d71089` | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `5d71089` · ไม่ได้ตอบ T7R2-Q1, Q2 · ไม่ได้รันชุด Core (T7 เป็นการเลือก) · [T2 รอบ 4](t2-coverage-2026-12-02-r2.md) ส่วนนอก 4 แถวของ §B52 (คำแจ้งไม่ได้ระบุ)

## B55. QA review ของ T6 รอบใหม่ (2026-12-02 รอบที่สอง) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T6 รอบใหม่](t6-sit-summary-2026-12-02-r2.md) | QA review แล้ว ณ commit `4822b3b` · การ review ไม่ใช่การกรอก Sign-off ของ T6 (ช่องยังว่าง) | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `4822b3b` · ไม่ได้ตอบ F-8, T2R4-Q1, Q2, T7R2-Q1, Q2 · ไม่ได้กรอก Sign-off ของ QA, PO, Dev lead · ไม่ใช่คำตัดสิน Go/No-Go

## B56. ถอน UI-mrr-007 ออกจาก ADR-030 (ADR-032) · 2026-12-02

**ตามที่ผู้ใช้สั่งและแจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `ข้อ 1 ถอน UI-007 ออกจาก ADR-030` · เลือก "ลบออกจากไฟล์" · `อ่านแล้ว — ลงนาม Noppasorn` (ลงนาม `functions.json` และ `screens.json` 2026-12-02T04:53:32Z)

| เรื่อง | ผล | Tag |
|---|---|---|
| เหตุ | API-006 ส่งการจองทุกสถานะ (`my-bookings.service.ts`) · การจองที่ยกเลิกยังอยู่ในรายการ สถานะ "ยกเลิกแล้ว" (ตรงกับ AC-mrr-009 ใน `cancel-booking.test.tsx`) · หน้าสุดท้ายของ "การจองของฉัน" ไม่ว่างหลังยกเลิก · EX-mrr-179 ที่ AI ร่างตามคำตอบข้อ 4 ของ design โดยไม่ได้ตรวจกับ API จึงเกิดไม่ได้ | [Explicit] โค้ดและเทส |
| design | ADR-032 (revised, absorbed) · ข้อความ overflow ของ UI-mrr-007 กลับเป็นก่อน ADR-030 · AC-mrr-179 ลบออกจาก `functions.json` · เส้น 2 เส้นของ AC-179 ค้างใน `trace.design.json` ([plugin-gap-report G11](../plugin-gap-report-2026-11-23.md)) | [Explicit] |
| req | EX-mrr-179 ลบออกจาก `spec.json` และ BR-mrr-009@v1 · หน้า wiki `EX-mrr-179.md` ลบด้วย `git rm` · `verify-rules --cp1` 0 error | [Explicit] |
| CSV | ลบแถว TC-MYB-UI007-109 (ประวัติอยู่ใน git) · 254 แถว | [Explicit] |
| mock | wireframe และ prompt ของ UI-mrr-007 re-render แล้ว · `mock:check` ผ่าน | [Explicit] |
| ยังเป็นไปตาม ADR-030 | UI-mrr-009, 011, 012 (EX-180..182 · AC-180..182) | [Explicit] |

**รายงานที่ระบุ UI-mrr-007 หรือ EX/AC-179 ตอนร่างและถูกแทนที่ด้วยบันทึกนี้ (ไม่ได้แก้ตัวรายงาน):** [T2 รอบ 4](t2-coverage-2026-12-02-r2.md) (G2R4-03, EX/AC 182, CSV 255) · [T5 รอบใหม่](t5-quality-gate-2026-12-02-r2.md) · [T6 รอบใหม่](t6-sit-summary-2026-12-02-r2.md) · [T7 รอบใหม่](t7-regression-2026-12-02-r2.md) (ชุด Core 88 แถวรวม TC-MYB-UI007-109 ที่ถูกลบ) · [ใบขอ design](design-request-empty-last-page-2026-12-02.md) · [ใบขอ req](req-request-ex-empty-last-page-2026-12-02.md) · ตัวเลขปัจจุบัน: EX/AC 181 · CSV 254 · AC ที่ไม่มีเทสอ้าง 3 (AC-180..182) · ไม่มีงาน dev เรื่อง UI-mrr-007 ค้างอีก

ไม่ครอบ: การแก้รายงานข้างบน · การตัดสินของ PO ว่าคำตัดสิน Conditional Go ยังครอบหลังการเปลี่ยนนี้หรือไม่

## B57. QA review ของ T2 รอบ 5 (2026-12-02 รอบที่สาม) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T2 รอบ 5](t2-coverage-2026-12-02-r3.md) | QA review แล้ว ณ commit `3bbb8cb` | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `3bbb8cb` · ไม่ได้ตอบ T2R4-Q1, Q2, T2R5-Q1 (PO) และ T2R3-Q1, Q2 · ไม่ได้ปิด G2R5-01 (รายงาน T5/T6/T7 ที่ตัวเลขเก่า) · ไม่ใช่คำตัดสิน Go/No-Go

## B58. QA review ของ T5 รอบที่สามของวัน (2026-12-02) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T5 รอบที่สาม](t5-quality-gate-2026-12-02-r3.md) | QA review แล้ว ณ commit `25e2191` · การ review ไม่ใช่คำตัดสินของ PO | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `25e2191` · ไม่ได้ตอบ T2R5-Q1, F-8, T2R4-Q1, Q2, F-2, F-3, F-5, F-6 · ไม่ได้กรอกช่องคำตัดสินของ PO · ไม่ใช่คำตัดสิน Go/No-Go

## B59. QA review ของ T6 รอบที่สามของวัน (2026-12-02) · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน** · ข้อความที่แจ้ง: `QA_Noppasorn review แล้ว`

| เรื่อง | ผล | Tag |
|---|---|---|
| [T6 รอบที่สาม](t6-sit-summary-2026-12-02-r3.md) | QA review แล้ว ณ commit `6d974e7` · การ review ไม่ใช่การกรอก Sign-off ของ T6 (ช่องยังว่าง) | [Explicit] คำแจ้ง · [Inferred] AI อ่านว่าหมายถึงรายงานล่าสุดที่เพิ่ง commit |

ไม่ครอบ: การแก้ใด ๆ หลัง commit `6d974e7` · ไม่ได้ตอบ T2R5-Q1, F-8, T2R4-Q1, Q2, F-2, F-3, F-5, F-6 · ไม่ได้กรอก Sign-off ของ QA, PO, Dev lead · ไม่ใช่คำตัดสิน Go/No-Go

## B60. คำตอบ Open Questions ของ T6 รอบที่สาม ในนาม QA, PO, Dev lead · 2026-12-02

**ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน · AI ไม่ได้กรอก Sign-off ของ T6 (ช่องยังว่าง)** · ที่มา: [T6 รอบที่สาม](t6-sit-summary-2026-12-02-r3.md) Open Questions · เช็กลิสต์ [QA](t6-checklist-qa-2026-12-02-r3.md) · [PO](t6-checklist-po-2026-12-02-r3.md) · [Dev lead](t6-checklist-dev-lead-2026-12-02-r3.md)

| # | คำถาม | คำตอบที่แจ้ง | ผู้ตอบ (ตามคำแจ้ง) | Tag |
|---|---|---|---|---|
| T2R4-Q1 | TC-RMM-UI012-108 พิสูจน์ EX-182 ได้ไหม | พิสูจน์ได้ | QA | [Explicit] คำแจ้ง |
| T2R4-Q2 | เมื่อไรเขียนสคริปต์ 2 แถว | เขียนตอนนี้ (วิธีแยกข้อมูลสังเคราะห์ 41 รายการ ยังไม่ได้ตอบ) | QA / Dev lead | [Explicit] คำแจ้ง · [TBD] ส่วนข้อมูลสังเคราะห์ |
| F-8 | G3 (1) นับ 2 แถวที่ยังไม่มีสคริปต์เป็นเคสที่ต้องรันหรือไม่ | ต้องรัน | QA / PO | [Explicit] คำแจ้ง |
| F-5 | ลงทะเบียน finding 22 ข้อจาก `/dev:review` เป็น defect ไหม | เป็น defect | QA / PO | [Explicit] คำแจ้ง |
| F-6 | finding นับใน G3 (3) ไหม | นับ | QA / PO | [Explicit] คำแจ้ง |
| T2R5-Q1 | Conditional Go ครอบสภาพปัจจุบันไหม | ครอบสภาพปัจจุบัน | PO | [Explicit] คำแจ้ง |
| F-2 | F5 แสดง "ค่าที่ขอเปลี่ยน" พร้อมปุ่มอนุมัติที่จอ 375 ไหม · NFR-mrr-005 ใช้กับ UI-mrr-011 ไหม | แสดง · ใช้ | PO (ร่วมกับ design) | [Explicit] คำแจ้ง |
| F-3 | คำขอที่เปลี่ยนผู้เข้าร่วมต้องแสดงรายชื่อไหม | แสดงรายชื่อ | PO (design เป็นผู้ตอบที่เสนอ) | [Explicit] คำแจ้ง |
| คำตัดสิน PO | Go / Conditional Go / No-Go | **Conditional Go** (แก้จากที่บันทึกก่อนหน้าว่า Go ตามที่ผู้ใช้แก้ในเซสชันเดียวกัน) | PO | [Explicit] คำแจ้ง |
| งาน Dev | สคริปต์ 2 แถว · ข้อมูลสังเคราะห์ 41 รายการ · รันชุดเต็ม · หาที่มาของ ERROR ใน log ของ db | ยืนยันว่าต้องทำ | Dev lead | [Explicit] คำแจ้ง · ยังไม่เสร็จ |

ผลที่ตามมา (AI ยังไม่ได้แก้เอกสารใด): [Inferred] F-8 ทำให้ G3 (1) ไม่ Met จนกว่า 2 แถวจะถูกเขียนและรัน · F-5/F-6 ทำให้ finding 22 ข้อ (Medium) ต้องลงทะเบียนและนับใน G3 (3) · F-2/F-3 เป็นข้อกำหนดที่ยังไม่มี AC และเทสอ้าง ต้องส่ง design/req · คำตัดสิน Conditional Go ตรงกับ [po-decision-conditional-go-2026-12-02.md](po-decision-conditional-go-2026-12-02.md) (T2R5-Q1 ตอบว่าครอบสภาพปัจจุบัน)

ไม่ครอบ: ไม่ได้ระบุ build ที่จะปล่อย ([TBD]) · ไม่ได้ระบุว่าเงื่อนไขของ Conditional Go (ปลายทางจริง, UAT 2026-12-20) ถูกยกเลิก ผ่อนผัน หรือยังค้าง · ไม่มีเอกสารตัดสินของ PO รองรับ · ไม่ได้แก้ T6/T5/T2 · ไม่ได้กรอก Sign-off ของ QA, PO, Dev lead
