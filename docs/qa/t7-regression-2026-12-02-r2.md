# T7 — Regression Selection รอบใหม่ · 2026-12-02 (Core · ก่อนแก้ UI-mrr-007 ตาม ADR-030)

**สถานะ: ร่างโดย AI · QA review แล้ว ณ commit `5d71089` (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน · [§B54](t1-test-cases.md)) · ไม่ใช่การตัดสิน** · ตารางข้างล่างเป็นสภาพตอนร่าง · template T7 ของ [qa-playbook.md](qa-playbook.md) · กติกา [test/CLAUDE.md](../../test/CLAUDE.md) · ฐานเปรียบเทียบ [T7 ฉบับก่อน](t7-regression-2026-12-02.md) (ไม่ได้แก้)

| รายการ | ค่า |
|---|---|
| Build | `main` HEAD `4d11a80` · โค้ดแอปเท่า build ของ [T3 รอบ 6](t3-results-2026-12-02.md) · **การแก้ที่เลือกเคสให้ยังไม่มีในโค้ด** |
| Run type | **Core** · ไม่รัน jest และ NFR-005 ตามที่ผู้ใช้ตอบ T7-Q3 ([§B51](t1-test-cases.md)) |
| Change list | (1) **ที่รออยู่:** ทำ UI-mrr-007 ตาม [ADR-030](design-request-empty-last-page-2026-12-02.md) · ไฟล์ที่น่าจะแตะ `MyBookingsPage.tsx` (และอาจ `shared/Pager.tsx`) [Inferred] · ยืนยันโดยผู้ใช้ว่าเป็น change ของ T7 (T7-Q1) · (2) **ใหม่ตั้งแต่ T7 ฉบับก่อน:** req ออก EX-mrr-179..182 · design ออก AC-mrr-179..182 (ADR-031) · CSV เพิ่ม 3 แถว (QA review แล้ว §B52) · ไม่มีการแก้ใน `apps`, `test/e2e`, `docker` |
| การเปลี่ยนสูตรรายงาน / ค่าตั้งห้อง / migration | **ไม่มี** → ไม่เพิ่มเคส golden (GD-mrr-xxx) |
| เคสล้ม/flaky ล่าสุด | T3 รอบ 6: ล้ม 0 · flaky 0 · retry 0 · **เคสใหม่ 3 แถวยังไม่เคยรัน** |
| ที่มา impact | `.aeon/design/trace.design.json` · ADR-030 `moved` = UI-mrr-007, 009, 011, 012 · AC-179..182 → UC-mrr-005, 007, 011, 015 |

## A) Impact table

| Change | Affected Function / BR | Risk | Tag |
|---|---|---|---|
| UI-mrr-007 หน้าสุดท้ายว่างหลังยกเลิก (ADR-030) | FUN-mrr-004 · BR-mrr-001, 002, 003, 007, 009, 012, 019 (ผ่าน `governedBy` ของ FUN-mrr-004) · EX-mrr-179 / AC-mrr-179 (BR-mrr-009@v1) | กลาง: แตะการยกเลิกของผู้จอง (BR-mrr-003 Critical, BR-mrr-009) และการแบ่งหน้า · QA จัดรายการนี้ Medium | [Inferred] · [Explicit] §B50 |
| ถ้าแก้ `shared/Pager.tsx` ร่วม | UI-mrr-009 (FUN-mrr-005 · EX-180), UI-mrr-011 (FUN-mrr-007 · EX-181), UI-mrr-012 (FUN-mrr-009 · EX-182) | กลาง: hook เดียวกัน (`useLeaveEmptyPage`) ที่ผ่านแล้วในสามหน้า | [Inferred] เฉพาะถ้าแตะไฟล์นี้ |
| EX/AC/CSV ใหม่ | UC-mrr-005, 007, 011, 015 | ต่ำ: เอกสารและเคสที่ยังไม่รัน ไม่เปลี่ยนโค้ด | [Explicit] `7198e2e`, `b3a6223`, `07a6990` |

## B) Selected suite

กติกา Core จาก playbook: จองซ้อน, สิทธิ์เข้าถึง, ลำดับอนุมัติ/ยกเลิกอัตโนมัติ, การเข้าสู่ระบบ · เลือกแถว CSV ที่อ้าง BR กลุ่มนั้น (ทุก Type) บวกทุกแถวของ UI-mrr-007 บวกแถวที่พิสูจน์ EX-mrr-179..182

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
| TC-APR-UI009-111 | พิสูจน์ EX ของ ADR-030 (EX-mrr-179..182); Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 · **ใหม่รอบนี้** | Medium | E2E · real | N (ยังไม่มีสคริปต์) |
| TC-APR-UI011-109 | พิสูจน์ EX ของ ADR-030 (EX-mrr-179..182) · **ใหม่รอบนี้** | Medium | E2E · real | N (ยังไม่มีสคริปต์) |
| TC-AUTH-UI001-110 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Medium | E2E · real | Y |
| TC-BKG-UI004-104 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI004-105 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI004-106 | Core: จองซ้อน BR-mrr-001 | Medium | E2E · real | Y |
| TC-BKG-UI006-223 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-CAL-UI005-105 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-MYB-UI007-106 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | Medium | E2E · real | Y |
| TC-MYB-UI007-108 | หน้าที่แก้ (UI-mrr-007 · ADR-030) | Medium | E2E · real | Y |
| TC-MYB-UI007-109 | หน้าที่แก้ (UI-mrr-007 · ADR-030); พิสูจน์ EX ของ ADR-030 (EX-mrr-179..182) · **ใหม่รอบนี้** | Medium | E2E · real | N (ยังไม่มีสคริปต์) |
| TC-NTF-JOB-113 | Core: อนุมัติ/ยกเลิกอัตโนมัติ BR-mrr-004/011/016 | Medium | E2E · real | Y |
| TC-RMM-UI012-108 | พิสูจน์ EX ของ ADR-030 (EX-mrr-179..182); Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-RMM-UI013-112 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-RMM-UI014-203 | Core: สิทธิ์เข้าถึง BR-mrr-003/005/021 | Medium | E2E · real | Y |
| TC-BKG-UI006-111 | Core: จองซ้อน BR-mrr-001 | Low | API · real | Y |
| TC-CAL-UI005-108 | Core: เข้าสู่ระบบ BR-mrr-026–028 | Low | E2E · real | Y |

**รวม 88 แถว** (ฉบับก่อน 85 · เพิ่ม 3 แถวใหม่ · ไม่มีแถวที่ถูกตัดออก) · Critical 37 · High 33 · Medium 16 · Low 2 · Automation: Yes 65 · Partial 20 · No 3

**รันได้ตอนนี้ 85 แถว** · อีก 3 แถว (TC-MYB-UI007-109, TC-APR-UI009-111, TC-APR-UI011-109) **ยังไม่มีสคริปต์ จึงรันไม่ได้** · แถว Partial (20) มีสคริปต์ครอบบางส่วน ตามคอลัมน์ Automation ของ CSV

เพิ่มนอก CSV:

| ชุด | Reason | Automated |
|---|---|---|
| vitest `apps/web` ทั้งชุด (22 ไฟล์ · 398 เคส) | การแก้อยู่ฝั่งเว็บ · รันเร็ว ไม่แตะ DB · รวม `my-bookings` และ `pending-approvals`, `adjustment-requests`, `room-archive` ที่ครอบ hook เดียวกัน | Y |
| เคสของ AC-mrr-179..182 ใน vitest/jest | ไม่มี · AC ทั้งสี่ยังไม่มีเทสอ้าง ([T2 รอบ 4](t2-coverage-2026-12-02-r2.md) G2R4-02) | N |

## C) Excluded + เหตุผล

| กลุ่ม | จำนวน | เหตุผล |
|---|---|---|
| แถว CSV ที่เหลือ | 167 | ไม่แตะโดย change · อยู่ในชุดเต็ม |
| jest `apps/api` (596 เคส) | 596 | ไม่มีการแก้ API · **ผู้ใช้ตอบ T7-Q3: ไม่ต้องรัน** |
| NFR-005 (6 โปรเจกต์) | 42 | **ผู้ใช้ตอบ T7-Q3: ไม่ต้องรัน** · ถ้า dev แก้เลย์เอาต์ของตาราง UI-mrr-007 ให้ถามใหม่ [Recommended] |
| เคส flaky | 0 | ไม่มีในรอบล่าสุด · ถ้ามีต้องรายงานแยก ไม่นับเป็น pass/fail |

## D) ขนาดการรัน เทียบกับ Full suite

| ชุด | จำนวน | เวลาโดยประมาณ [Inferred] |
|---|---|---|
| Core ที่รันได้ตอนนี้ | 85 จาก 255 แถว CSV (~33%) | ราว 2.5 นาที (สเกลจากชุดเต็ม chromium 256 เคส = 7.2 นาที ใน T3 รอบ 6 · ไม่ได้วัดจริง) |
| + vitest `apps/web` | 398 | ราว 1 นาที [TBD ไม่ได้บันทึกเวลาแยก] |
| Full (ก่อนปล่อย) | chromium 256 + NFR-005 42 + jest 596 + vitest 398 | ราว 7.2 + 0.7 + 2.8 นาที + vitest · รัน Full ก่อนปล่อยตามเดิม |

## Open Questions (TBD)

| # | คำถาม | ผู้ตอบที่เสนอ |
|---|---|---|
| T7R2-Q1 | TBD - Require Business Confirmation: จะรัน Core นี้เมื่อใด ก่อนหรือหลัง dev แก้ UI-mrr-007 และเขียนสคริปต์ 3 แถว (ตอนนี้ 3 แถวรันไม่ได้) · ยังไม่มีเลข Q-mrr | QA / dev |
| T7R2-Q2 | ถ้าแก้ `shared/Pager.tsx` ต้องเพิ่ม UI-mrr-009, 011, 012 ทั้งชุดแถวของหน้านั้นหรือไม่ (ฉบับนี้เลือกเฉพาะ Core บวกแถว EX ของ ADR-030) | QA |

## Next Actions

| ผู้ทำ | งาน |
|---|---|
| QA | review รายงานนี้ · ตอบ T7R2-Q1, Q2 |
| Dev | ทำ UI-mrr-007 ตาม ADR-030 · เขียนสคริปต์ 3 แถวใหม่ · แล้วรันชุด Core นี้ + vitest |

เอกสารนี้ไม่ใช่การตัดสิน Gate หรือ Go/No-Go · ไม่ได้รันเคสใด ๆ (เป็นการเลือก ไม่ใช่ผลรัน)
