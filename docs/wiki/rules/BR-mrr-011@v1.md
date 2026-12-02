---
type: Business Rule
title: Room Administrator เปลี่ยนผลการอนุมัติหรือปฏิเสธการจองได้ โดยต้องระบุเหตุผลทุกคร
description: Room Administrator เปลี่ยนผลการอนุมัติหรือปฏิเสธการจองได้ โดยต้องระบุเหตุผลทุกครั้ง และทำได้เฉพาะก่อนถึงเวลาเริ่มประชุม
resource: ../requirements/REQ-mrr-002.md
tags: [mrr, policy]
id: BR-mrr-011@v1
status: superseded
belongs_to: REQ-mrr-002
kind: policy
is_current: false
test_design: [state_transition, BVA]
proven_by: [EX-mrr-035, EX-mrr-036, EX-mrr-037, EX-mrr-038, EX-mrr-089]
golden: []
superseded_by: BR-mrr-011@v2
provenance: [SRC-006, SRC-006]
timestamp: 2026-12-02T13:00:00+07:00
spec_hash: sha256:2b6af54bf156b99025ba5b11918f6d68206ba07b8d13500227aabc5ae58a7061
---

# BR-mrr-011@v1

## ข้อความของกฎ
Room Administrator เปลี่ยนผลการอนุมัติหรือปฏิเสธการจองได้ โดยต้องระบุเหตุผลทุกครั้ง และทำได้เฉพาะก่อนถึงเวลาเริ่มประชุม

## ที่มา

> "QB-rev-01: Room Administrator อนุมัติหรือปฏิเสธการจองผิดไปแล้ว ถอยผลได้ แต่ต้องระบุเหตุผล"
> — [SRC-006](../sources/SRC-006.md) หน้า — §—

> "QB-rev-02: ถอยผลการอนุมัติได้เฉพาะก่อนถึงเวลาเริ่มประชุม"
> — [SRC-006](../sources/SRC-006.md) หน้า — §—

## พิสูจน์โดย

- [EX-mrr-035](../examples/EX-mrr-035.md) — happy: การจองเปลี่ยนเป็นสถานะ 'ปฏิเสธแล้ว' และ Room Administrator เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ'
- [EX-mrr-036](../examples/EX-mrr-036.md) — exception: สถานะยังเป็น 'อนุมัติแล้ว' และแสดงข้อความ 'กรุณาระบุเหตุผล'
- [EX-mrr-037](../examples/EX-mrr-037.md) — boundary: การจองเปลี่ยนเป็นสถานะ 'อนุมัติแล้ว' และ Room Administrator เห็นข้อความ 'เปลี่ยนผลการอนุมัติสำเร็จ' — 1 นาทีก่อนเริ่มยังเปลี่ยนได้
- [EX-mrr-038](../examples/EX-mrr-038.md) — boundary: สถานะยังเป็น 'อนุมัติแล้ว' และแสดงข้อความ 'การประชุมเริ่มแล้ว ไม่สามารถเปลี่ยนผลการอนุมัติได้'
- [EX-mrr-089](../examples/EX-mrr-089.md) — exception: System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล และไม่เห็นปุ่ม 'เปลี่ยนผลการอนุมัติ' — สถานะยังเป็น 'อนุมัติแล้ว'

## ประวัติ

| เวอร์ชัน | มีผลตั้งแต่ | เหตุผล | change set |
|---|---|---|---|
| **BR-mrr-011@v1** (หน้านี้) ❄️ | — | ตั้งต้น | — |
| [BR-mrr-011@v2](BR-mrr-011@v2.md) ✅ | 2026-11-30 | ตอนเขียน EX พบว่าข้อความกฎไม่ได้บอกว่าอุปกรณ์ที่ปิดใช้อยู่ในห้องถึงเมื่อไร (Q-C) และไม่ได้ตัดสินการอนุมัติการจองของห้องที่ถูกลบ (Q-D) · เจ้าของตอบ 2026-11-30 · เติมข้อยกเว้นใน BR-mrr-011 กับ BR-mrr-016 ไม่ให้กฎขัดกัน (Q-E) | [CHG-mrr-010](../changes/CHG-mrr-010.md) |
