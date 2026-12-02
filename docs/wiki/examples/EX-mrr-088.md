---
type: Example
title: exception — System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่
description: System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล ไม่เห็นปุ่ม 'แก้แทนผู้จอง' และ 'ยกเลิกแทนผู้จอง' — การจองคงเดิม
resource: ../rules/BR-mrr-009@v1.md
tags: [mrr, example, exception]
id: EX-mrr-088
status: validated
kind: exception
proves: [BR-mrr-009@v1]
has_ui: true
timestamp: 2026-12-02T13:00:00+07:00
spec_hash: sha256:7f26f30067c1feafa385e8d55baa8b069fb4029d87c51867e0ab170facf23f94
---

# EX-mrr-088

## กำหนดให้ (given)
U1 เป็นผู้จองห้อง A วันนี้ 10:00–11:00 ขณะนี้เวลา 10:30 และผู้ใช้ล็อกอินเป็น System Administrator

## เมื่อ (when)
System Administrator เปิดหน้าจัดการการจองนี้

## แล้ว (then)
System Administrator เห็นข้อมูลการจองและร่องรอย แต่ไม่เห็นช่องเหตุผล ไม่เห็นปุ่ม 'แก้แทนผู้จอง' และ 'ยกเลิกแทนผู้จอง' — การจองคงเดิม

## พิสูจน์กฎ

- [BR-mrr-009@v1](../rules/BR-mrr-009@v1.md) ✅ ปัจจุบัน — เมื่อถึงเวลาเริ่มประชุมแล้ว ผู้จองแก้ไขหรือยกเลิกการจองเองไม่ได้ — ต้องให้ Room Administrator เป็นผู้แก้ไขหรือยกเลิก โดยต้องระบุเหตุผลทุกครั้ง
