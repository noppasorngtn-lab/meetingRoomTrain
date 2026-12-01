---
type: Example
title: exception — System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่
description: System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล และไม่เห็นปุ่ม 'เปลี่ยนผลการอนุมัติ' — สถานะยังเป็น 'อนุมัติแล้ว'
resource: ../rules/BR-mrr-011@v1.md
tags: [mrr, example, exception]
id: EX-mrr-089
status: validated
kind: exception
proves: [BR-mrr-011@v1, BR-mrr-011@v2]
has_ui: true
timestamp: 2026-12-01T13:00:00+07:00
spec_hash: sha256:80f4df786e611e45b21fca1ddc3522646883cf416bdd9d52305ea4afcc035392
---

# EX-mrr-089

## กำหนดให้ (given)
การจองห้อง B 18/10 10:00–11:00 ของ U1 มีสถานะ 'อนุมัติแล้ว' · ขณะนี้ 16/10 15:00 และผู้ใช้ล็อกอินเป็น System Administrator

## เมื่อ (when)
System Administrator เปิดหน้าจัดการการจองนี้

## แล้ว (then)
System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล และไม่เห็นปุ่ม 'เปลี่ยนผลการอนุมัติ' — สถานะยังเป็น 'อนุมัติแล้ว'

## พิสูจน์กฎ

- [BR-mrr-011@v1](../rules/BR-mrr-011@v1.md) ❄️ — Room Administrator เปลี่ยนผลการอนุมัติหรือปฏิเสธการจองได้ โดยต้องระบุเหตุผลทุกครั้ง และทำได้เฉพาะก่อนถึงเวลาเริ่มประชุม
- [BR-mrr-011@v2](../rules/BR-mrr-011@v2.md) ✅ ปัจจุบัน — Room Administrator เปลี่ยนผลการอนุมัติหรือปฏิเสธการจองได้ โดยต้องระบุเหตุผลทุกครั้ง และทำได้เฉพาะก่อนถึงเวลาเริ่มประชุม · ยกเว้นการเปลี่ยนผลเป็นอนุมัติสำหรับการจองของห้องที่ถูกลบแล้ว ซึ่งทำไม่ได้ (BR-mrr-005)
