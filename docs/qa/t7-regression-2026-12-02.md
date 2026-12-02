# T7 — Regression Selection · 2026-12-02 (Core · ก่อนแก้ UI-mrr-007 ตาม ADR-030)

**สถานะ: ร่างโดย AI · ยังไม่ผ่าน review ของ QA · คำตอบ T7-Q1..Q3 ผู้ใช้แจ้งแล้ว (ตามที่แจ้ง · AI ไม่ได้ลงนามแทน · [§B51](t1-test-cases.md)) · ไม่ใช่การตัดสิน** · template T7 ของ [qa-playbook.md](qa-playbook.md) · กติกา [test/CLAUDE.md](../../test/CLAUDE.md)

| รายการ | ค่า |
|---|---|
| Build | `main` HEAD `4ec1bee` (โค้ดแอปเท่า build ของ [T3 รอบ 6](t3-results-2026-12-02.md)) · **การแก้ที่เลือกเคสให้ยังไม่มีในโค้ด** |
| Run type | **Core** (ทุก build) · Extended/Full ดูข้อ D |
| Change list | (1) **ที่รออยู่:** ทำ UI-mrr-007 ตาม [ADR-030](design-request-empty-last-page-2026-12-02.md) (ยกเลิกรายการสุดท้ายของหน้าสุดท้ายแล้วไปหน้าสุดท้ายที่มีรายการ) · ไฟล์ที่น่าจะแตะ: `apps/web/src/features/booking/MyBookingsPage.tsx` (และอาจ `shared/Pager.tsx`) [Inferred] · (2) ตั้งแต่ T3 รอบ 6: **ไม่มีการแก้ใน `apps`, `test/e2e`, `docker`** (เปลี่ยนเฉพาะ `docs/qa`) |
| การเปลี่ยนสูตรรายงาน / ค่าตั้งห้อง / migration | **ไม่มี** → ไม่เพิ่มเคส golden (GD-mrr-xxx) |
| เคสล้ม/flaky ล่าสุด | T3 รอบ 6: ล้ม 0 · flaky 0 · retry 0 |
| ที่มา impact | `.aeon/design/trace.design.json` (`displayedOn`, `governedBy`) · ADR-030 `moved` = UI-mrr-007, 009, 011, 012 |

## A) Impact table

| Change | Affected Function / BR | Risk | Tag |
|---|---|---|---|
| UI-mrr-007 หน้าสุดท้ายว่างหลังยกเลิก (ADR-030) | FUN-mrr-004 · BR-mrr-001, 002, 003, 007, 009, 012, 019 (ผ่าน `governedBy` ของ FUN-mrr-004 · เป็นกฎที่หน้าบังคับ/แสดง ไม่ใช่ทุกข้อที่โค้ดนี้แตะ) | กลาง: แตะการยกเลิกการจองของผู้จอง (BR-mrr-003 สิทธิ์ Critical, BR-mrr-009 ก่อนเริ่ม) และการแบ่งหน้า | [Inferred] |
| ถ้าแก้ `shared/Pager.tsx` ร่วม | UI-mrr-009 (FUN-mrr-005), UI-mrr-011 (FUN-mrr-007), UI-mrr-012 (FUN-mrr-009) | กลาง: hook เดียวกัน (`useLeaveEmptyPage`) ที่ผ่านแล้วในสามหน้า | [Inferred] · เฉพาะถ้าแตะไฟล์นี้ |
| ADR-030 ฝั่ง design / wireframe | UI-mrr-007, 009, 011, 012 | ต่ำ: ไม่เปลี่ยนโค้ด | [Explicit] commits `4d456ff`, `ad59c96` |

## B) Selected suite

กติกา Core จาก playbook: จองซ้อน, สิทธิ์เข้าถึง, ลำดับอนุมัติ/ยกเลิกอัตโนมัติ, การเข้าสู่ระบบ · เลือกแถว CSV ที่อ้าง BR กลุ่มนั้น (รวมทุก Type) บวกทุกแถวของ UI-mrr-007 บวก TC-RMM-UI012-108

| TC ID | Reason | Priority | Test Level · Data Source | Automated |
|---|---|---|---|---|
| TC-AUTH-UI001-101 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI001-108 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI001-109 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Partial |
| TC-AUTH-UI002-101 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-102 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-103 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-104 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-105 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-106 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-AUTH-UI002-107 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Critical | E2E · real | Y |
| TC-BKG-UI004-101 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Partial |
| TC-BKG-UI004-102 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Partial |
| TC-BKG-UI004-103 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Partial |
| TC-BKG-UI006-019 | Core: จองซ้อน BR-mrr-001; Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | Critical | E2E · real | Y |
| TC-BKG-UI006-020 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Y |
| TC-BKG-UI006-021 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Y |
| TC-BKG-UI006-022 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Partial |
| TC-BKG-UI006-209 | Core: จองซ้อน BR-mrr-001 | Critical | E2E · real | Y |
| TC-CAL-UI005-101 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-CAL-UI005-102 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-CAL-UI005-103 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-CAL-UI005-104 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-CAL-UI005-109 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-CAL-UI005-110 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-MYB-UI007-101 | หน้าที่แก้ (UI-mrr-007 · ADR-030); Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-MYB-UI007-102 | หน้าที่แก้ (UI-mrr-007 · ADR-030); Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-MYB-UI007-103 | หน้าที่แก้ (UI-mrr-007 · ADR-030); Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-MYB-UI008-101 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-RMM-UI012-101 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-RMM-UI013-101 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-RMM-UI013-102 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-RMM-UI013-103 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-RMM-UI013-110 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Partial |
| TC-RMM-UI013-111 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-RMM-UI014-101 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-RMM-UI014-201 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-RMM-UI014-204 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Critical | E2E · real | Y |
| TC-APR-JOB-101 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-JOB-102 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-JOB-103 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-JOB-104 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021; Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI009-101 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Partial |
| TC-APR-UI009-102 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Partial |
| TC-APR-UI009-106 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI009-108 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-APR-UI009-109 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-APR-UI009-110 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI010-103 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Partial |
| TC-APR-UI010-104 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Partial |
| TC-APR-UI010-105 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI010-106 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI010-110 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Partial |
| TC-APR-UI010-113 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021; Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-APR-UI010-114 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-BKG-UI006-205 | Core: จองซ้อน BR-mrr-001 | High | E2E · real | Y |
| TC-BKG-UI006-207 | Core: จองซ้อน BR-mrr-001 | High | E2E · real | Y |
| TC-BKG-UI006-210 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-BKG-UI006-219 | Core: จองซ้อน BR-mrr-001 | High | E2E · real | Y |
| TC-BKG-UI006-220 | Core: จองซ้อน BR-mrr-001 | High | E2E · real | Y |
| TC-BKG-UI006-221 | Core: จองซ้อน BR-mrr-001 | High | E2E · real | Y |
| TC-MYB-UI007-104 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | High | E2E · real | Y |
| TC-MYB-UI007-105 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | High | E2E · real | Y |
| TC-MYB-UI007-107 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | High | E2E · real | Y |
| TC-MYB-UI008-102 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-NTF-JOB-117 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | High | E2E · real | Y |
| TC-NTF-UI007-101 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | High | E2E · real | Y |
| TC-RMM-UI012-103 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-RMM-UI012-104 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-RMM-UI012-105 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-RMM-UI012-107 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | High | E2E · real | Y |
| TC-APR-UI009-107 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Medium | E2E · real | Y |
| TC-AUTH-UI001-110 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Medium | E2E · real | Y |
| TC-BKG-UI004-104 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI004-105 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI004-106 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI006-223 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-CAL-UI005-105 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-MYB-UI007-106 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | Medium | E2E · real | Y |
| TC-MYB-UI007-108 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | Medium | E2E · real | Y |
| TC-NTF-JOB-113 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | Medium | E2E · real | Y |
| TC-RMM-UI012-108 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021; ผู้เฝ้าระวังพฤติกรรมเดียวกัน (หน้าสุดท้ายที่ว่าง · UI-mrr-012) ที่ผ่านแล้ว | Medium | E2E · real | Y |
| TC-RMM-UI013-112 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-RMM-UI014-203 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-BKG-UI006-111 | Core: จองซ้อน BR-mrr-001 | Low | API · real | Y |
| TC-CAL-UI005-108 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Low | E2E · real | Y |

**รวม 85 แถว** · Critical 37 · High 33 · Medium 13 · Low 2

เพิ่มนอก CSV:

| ชุด | Reason | Automated |
|---|---|---|
| vitest `apps/web` ทั้งชุด (22 ไฟล์ · 398 เคส) | การแก้อยู่ฝั่งเว็บ · รันเร็ว ไม่แตะ DB · รวม `my-bookings` และ `pending-approvals`, `adjustment-requests`, `room-archive` ที่ครอบ hook เดียวกัน | Y |
| เคสใหม่ของ ADR-030 บน UI-mrr-007 | **ยังไม่มี** · req/design ยังไม่ออก EX/AC · เสนอหลังมี EX/AC: ยกเลิกรายการสุดท้ายของหน้าสุดท้ายแล้วอยู่หน้าสุดท้ายที่มีรายการ (E2E · ต้องมีวิธีแยกข้อมูลให้การจองของผู้จองข้าม 20 รายการ) · TBD - Require Business Confirmation (EX/AC) | N (ยังไม่เขียน) |

## C) Excluded + เหตุผล

| กลุ่ม | จำนวน | เหตุผล |
|---|---|---|
| แถว CSV ที่เหลือ (หน้า UI-mrr-001–006, 008–011, 013, 014, RPT-mrr-001, JOB และอื่น ๆ นอกกลุ่ม Core) | 167 | ไม่แตะโดย change · อยู่ในชุดเต็ม |
| jest `apps/api` (596 เคส · 167 วินาที) | 596 | ไม่มีการแก้ API · **ตัดตามความเสี่ยง · รันเพิ่มได้ถ้าต้องการหลักฐาน G2 ของ build ใหม่** [Recommended] |
| NFR-005 (6 โปรเจกต์) | 42 | หน้า UI-mrr-007 อยู่ในเกณฑ์ NFR-005 (เลื่อนซ้ายขวา) · **เสนอให้รันเฉพาะ UI-mrr-007 บน chromium** หากแก้เลย์เอาต์ของตาราง · ถ้าไม่แตะเลย์เอาต์ ข้ามได้ [Recommended] |
| เคส flaky | 0 | ไม่มีในรอบล่าสุด · ถ้ามีต้องรายงานแยก ไม่นับเป็น pass/fail |

## D) ขนาดการรัน เทียบกับ Full suite

| ชุด | จำนวน | เวลาโดยประมาณ [Inferred] |
|---|---|---|
| Core (ข้อ B ตาราง) | 85 จาก 252 แถว CSV (~34%) | ราว 2.5–3 นาที (สเกลจากชุดเต็ม chromium 256 เคส = 7.2 นาที ใน T3 รอบ 6 · ไม่ได้วัดจริง) |
| + vitest `apps/web` | 398 | ราว 1 นาที [TBD ไม่ได้บันทึกเวลาแยก] |
| Full (ก่อนปล่อย) | chromium 256 + NFR-005 42 + jest 596 + vitest 398 | ราว 7.2 + 0.7 + 2.8 นาที + vitest · รัน Full ก่อนปล่อยตามเดิม |

## Open Questions (TBD)

| # | คำถาม | ผู้ตอบที่เสนอ |
|---|---|---|
| T7-Q1 | **ตอบแล้ว: ใช่** (ผู้ใช้แจ้ง · §B51) ~~change ที่ต้องการเลือก regression คือการแก้ UI-mrr-007 ตาม ADR-030 ที่ยังไม่ทำ ใช่หรือไม่ (ถ้าเป็น change อื่นให้ระบุ commit)~~ | — |
| T7-Q2 | **ตอบแล้ว: เพิ่ม EX** · ร่างใบขอถึง req แล้ว ([req-request](req-request-ex-empty-last-page-2026-12-02.md)) · EX ยังไม่ถูกเพิ่ม และยังไม่รู้ว่าพิสูจน์ BR ข้อไหน · TBD - Require Business Confirmation | req |
| T7-Q3 | ~~ต้องรัน jest และ NFR-005 ใน Core~~ **ตอบแล้ว: ไม่ต้อง** (ตรงกับข้อ C) | — |

## Next Actions

| ผู้ทำ | งาน |
|---|---|
| QA | review รายงานนี้ · ตอบ T7-Q1, Q3 |
| Dev | ทำ UI-mrr-007 ตาม ADR-030 แล้วรันชุด Core นี้ + vitest |
| req / design | ออก EX/AC ของ ADR-030 เพื่อให้เขียนเคสใหม่ได้ |

เอกสารนี้ไม่ใช่การตัดสิน Gate หรือ Go/No-Go · ไม่ได้รันเคสใด ๆ (เป็นการเลือก ไม่ใช่ผลรัน)
