# T4 — ทะเบียน defect ต่อ: finding จาก `/dev:review` ลงทะเบียนเป็น DEF-09–DEF-30 · 2026-12-02

**ร่างโดย AI · ลงทะเบียนตามคำตอบ F-5 ที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 ([§B60](t1-test-cases.md)) · AI ไม่ได้ลงนามแทนใคร** · ต่อจากทะเบียน DEF-01–08 ใน [t4-defects-2026-11-18.md](t4-defects-2026-11-18.md) · ข้อความ finding คัดจาก `.aeon/dev/features.json` (`features[].review.findings` · `resolved: false` ทั้ง 22 ข้อ) ตรงตัวอักษร ไม่ได้อ่านโค้ดซ้ำ

- **Severity:** Medium ทั้ง 22 ข้อ ตามที่ QA_Noppasorn จัด (ผู้ใช้แจ้ง · [§B50](t1-test-cases.md)) · ระดับที่ `/dev:review` ให้ไว้คือ `minor` (ข้อ F5 คือ `important`) ซึ่งไม่ใช่ Severity ของ playbook §3.3
- **สถานะ:** เปิดทั้งหมด · ยังไม่มีรายการไหนถูกแก้หรือ triage รายข้อ · ยังไม่มี PO ยืนยัน Severity รายข้อ
- **Critical / High ที่เปิด: 0** · ทะเบียนรวม DEF-01–30 = 30 · แก้แล้ว 8 · เปิด 22
- การจัดกลุ่มข้อ 5, 8, 16, 22 ว่าเป็นเรื่องบำรุงรักษา/ทดสอบ (ไม่กระทบผู้ใช้โดยตรง) เป็นของ AI [Recommended] จาก T5 รอบก่อน · ผู้ใช้ตอบ F-5 ว่า "เป็น defect" จึงลงทะเบียนครบ 22 ข้อ

| ID | Title (ข้อความ finding) | หน่วย | Severity | สถานะ | Tag |
|---|---|---|---|---|---|
| DEF-09 | UI-mrr-009: เมื่อ API ตอบ 409 "การจองนี้ไม่ได้รออนุมัติแล้ว" หน้าไม่อ่านรายการใหม่ แถวนั้นยังแสดงและปุ่มยังกดได้ (อ่านจากโค้ด) | FE-mrr-007 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-10 | UI-mrr-009: ข้อความ error ของการตัดสินไม่ถูกล้างเมื่อเปลี่ยนหน้า (อ่านจากโค้ด) | FE-mrr-007 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-11 | UI-mrr-009: ?page= ที่ไม่ใช่จำนวนเต็มบวกถูกส่งต่อให้ API ซึ่งตอบ 400 หน้าแสดงว่าโหลดไม่สำเร็จ และ "โหลดใหม่" ได้ผลเดิม (อ่านจากโค้ด) | FE-mrr-007 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-12 | UI-mrr-009: ข้อความ "กรุณาระบุเหตุผล" ไม่ได้ผูกกับช่องเหตุผลด้วย aria-describedby ช่องมีแค่ aria-invalid (อ่านจากโค้ด) | FE-mrr-007 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-13 | กติกา "ออกจากหน้าสุดท้ายที่ว่าง" มีสองที่: useLeaveEmptyPage ใน shared/Pager (UI-mrr-009, 012) กับโค้ดในหน้าของ UI-mrr-011 · แก้ที่หนึ่งแล้วอีกที่ไม่ตาม | FE-mrr-007 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-14 | เมื่อ API ปฏิเสธ 'ไม่พบอุปกรณ์เสริมบางรายการ' เพราะรายการถูกปิดใช้หลังหน้าโหลดตัวเลือกแล้ว หน้าไม่อ่านตัวเลือกใหม่ รายการนั้นยังแสดงและติ๊กอยู่ ผู้ใช้ไม่รู้ว่ารายการไหน · ข้อมูลไม่เสีย (cad27d5) | FE-mrr-009 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-15 | meetingUnderWay / meetingEnded คำนวณจาก Date.now() ตอน render เท่านั้น หน้าที่เปิดค้างข้ามเวลาจบยังแสดงช่องเวลาสิ้นสุด ถ้าแก้เวลาแล้วกด หน้าจะส่ง endAt และ API จะเก็บเป็นคำขอแก้ไขที่เปลี่ยนเวลา ทั้งที่ design ให้ช่องนี้ใช้เฉพาะระหว่างประชุม · ข้อความตอบของ API บอกว่าเป็นคำขอ และต้องมีผู้ดูแลอีกคนอนุมัติ · ต่อจากข้อเดิมที่ยอมรับตาม GAP-mrr-022 ซึ่งยอมรับตอนที่ยังไม่มีช่องแก้เวลา (6ec30ec) | FE-mrr-009 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-16 | แถวของตารางร่องรอย (AuditTrail.tsx ใช้ testid ui-mrr-010-ent-010-* ซ้ำทุกแถว) ไม่พิมพ์ data-row-key และ manifest ไม่มี row_key (gate 126) · มีมาก่อน cad27d5 · ไฟล์นี้อยู่กับหน่วยร่องรอยด้วย | FE-mrr-009 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-17 | บันทึกแล้วมี error ที่ช่อง focus ยังอยู่ที่ปุ่ม ไม่ย้ายไปช่องที่ผิด (วัดเฉพาะช่องเวลาสิ้นสุด) · ช่องเหตุผลใช้รูปแบบเดียวกันมาก่อน | FE-mrr-009 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-18 | 'ไม่พบอุปกรณ์เสริมบางรายการ' ขึ้นเป็นแถบเหนือฟอร์ม ไม่ได้อยู่ที่ช่องอุปกรณ์เสริมแบบ UI-mrr-008 บนจอแคบอาจอยู่นอกจอ (อ่านจากโค้ด ไม่ได้จำลอง · cad27d5) | FE-mrr-009 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-19 | F5 (QA §B35) กว้าง 375: คอลัมน์ "ค่าที่ขอเปลี่ยน" อยู่นอกจอ ขณะที่ปุ่ม "อนุมัติคำขอ" มองเห็น จึงกดอนุมัติได้โดยยังไม่เห็นค่าที่ขอ ต้องเลื่อนตารางด้านข้าง · อิงภาพ [stub] ใน §B35 ไม่ได้วัดซ้ำในรอบนี้ · TBD ให้ design ตัดสินวิธีแสดงบนมือถือ และว่าการเลื่อนเฉพาะตารางขัด NFR-mrr-005 (360px ไม่มีการเลื่อนแนวนอน) หรือไม่ | FE-mrr-011 | Medium (QA จัด · `/dev:review`: important) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-20 | อนุมัติแล้วได้ 409 "คำขอแก้ไขนี้ไม่ได้รออนุมัติแล้ว" หน้าไม่อ่านรายการใหม่ คำขอที่ตัดสินไปแล้วยังแสดงเป็น "รออนุมัติ" และปุ่มยังกดได้ (อ่านจากโค้ด) | FE-mrr-011 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-21 | ข้อความ error ของการตัดสินไม่ถูกล้างเมื่อเปลี่ยนหน้า จึงค้างอยู่เหนือรายการของอีกหน้า (อ่านจากโค้ด) | FE-mrr-011 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-22 | คำขอที่เปลี่ยนผู้เข้าร่วมแสดงแค่จำนวนคน ผู้อนุมัติไม่เห็นว่าเป็นใคร ขณะที่ UI-mrr-011 เขียนว่า "ฟิลด์และค่าใหม่" · API-017 ส่งแค่ id และ UI-mrr-010 ไม่มีช่องผู้เข้าร่วม · TBD ฝั่ง design | FE-mrr-011 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-23 | ?page= ที่ไม่ใช่จำนวนเต็มบวก เช่น -1 หรือ 1.5 ถูกส่งต่อให้ API ซึ่งตอบ 400 หน้าแสดง "โหลดคำขอแก้ไขไม่สำเร็จ" และ "โหลดใหม่" ก็ได้ผลเดิม (อ่านจากโค้ด) | FE-mrr-011 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-24 | 5 ฟิลด์ที่วาดซ้ำทุกแถวใช้ testid เดียวกัน แถวไม่พิมพ์ data-row-key และ manifest ไม่มี row_key (gate 126) · มีมาตั้งแต่ 95cfcd0 | FE-mrr-011 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-25 | ลบห้องที่ปิดปรับปรุงอยู่ ช่วงใน room_maintenance_periods ไม่ถูกปิด (end_at ยังว่าง) และเปิดกลับห้องไม่ได้อีก · ยังไม่พบผลเสีย เพราะรายงานที่ออกใหม่ไม่รวมห้อง ARCHIVED (อ่านจากโค้ด ไม่ได้จำลอง) | FE-mrr-043 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-26 | UI-mrr-012: ลบห้องแล้ว API ตอบ 404 "ไม่พบห้อง" (คนอื่นลบไปแล้ว) หน้าไม่อ่านรายการใหม่ ห้องนั้นยังแสดงพร้อมปุ่ม (อ่านจากโค้ด) | FE-mrr-044 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-27 | UI-mrr-012: ข้อความ error ของการลบหรือปิดปรับปรุงไม่ถูกล้างเมื่อค้นหาหรือเปลี่ยนหน้า (อ่านจากโค้ด) | FE-mrr-044 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-28 | UI-mrr-012: ?page= ที่ไม่ใช่จำนวนเต็มบวกทำให้ API ตอบ 400 และ "โหลดใหม่" ได้ผลเดิม (อ่านจากโค้ด) | FE-mrr-044 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-29 | UI-mrr-012: ช่องค้นหาตั้งค่าจาก URL ครั้งแรกเท่านั้น เมื่อ query ใน URL เปลี่ยน เช่น กดย้อนกลับ ข้อความในช่องไม่ตรงกับรายการที่แสดง (อ่านจากโค้ด) | FE-mrr-044 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |
| DEF-30 | useLeaveEmptyPage เขียน URL ใหม่หลังลบบน UI-mrr-012 แต่ไม่พบ E2E ที่ลบห้องสำเร็จบนหน้าจอ มีแค่ vitest ที่ stub API (T3 รอบ 3 §C) | FE-mrr-044 | Medium (QA จัด · `/dev:review`: minor) | เปิด | [Explicit] features.json · review 2026-12-01 |

## ไม่ครอบ

- ไม่ได้ตรวจซ้ำว่าแต่ละ finding ยังเกิดอยู่ใน build ปัจจุบัน (ส่วนใหญ่ติดป้าย "อ่านจากโค้ด" ไม่ได้จำลอง) · ไม่มี Steps / Expected / Actual / Evidence แบบ T4 เต็มรูปของ DEF-01–08
- ไม่ได้เชื่อม DEF-09–30 กับ TC-ID · ไม่ได้กรอก `features.json` · ยังไม่มีการลงนามหรือการยืนยัน Severity รายข้อ
- ข้อ DEF-19 (F5), DEF-22 (ผู้เข้าร่วมในคำขอ) เกี่ยวกับข้อกำหนดใหม่ F-2, F-3 ที่ตอบแล้ว (แสดงค่าที่ขอเปลี่ยนที่จอ 375 · แสดงรายชื่อ) ยังรอ design/req
