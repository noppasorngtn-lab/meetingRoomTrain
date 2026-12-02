# T6 — SIT Summary รอบใหม่ · 2026-12-02 (รอบที่สอง)

**สถานะ: ร่างโดย AI · QA review แล้ว ณ commit `4822b3b` (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน · [§B55](t1-test-cases.md)) · ช่อง Sign-off ยังว่าง · ไม่ใช่การตัดสิน Go/No-Go** · ตารางข้างล่างเป็นสภาพตอนร่าง · template T6 ของ [qa-playbook.md](qa-playbook.md) · กติกา [test/CLAUDE.md](../../test/CLAUDE.md) · ฐานเปรียบเทียบ [T6 ฉบับก่อน](t6-sit-summary-2026-12-02.md) (QA review แล้ว §B50 · ไม่ได้แก้)

| รายการ | ค่า |
|---|---|
| Stage | **SIT** · Exit Criteria = G0–G3 ของ playbook §3.4 (ผู้ใช้ยืนยันว่าไม่ต้องมีเกณฑ์เพิ่ม · §B50) · **UAT กำหนด 2026-12-20** ยังไม่ถึง |
| Release | `main` · image จาก `28461ad` · HEAD `ca2d399` · [TBD] ยังไม่มีผู้ระบุว่าคือ build ที่จะปล่อย |
| Environment | Docker ในเครื่องที่ทดสอบ · **ไม่ใช่ปลายทางจริง** (ยังไม่มี) |
| Period | 2026-11-18 ถึง 2026-12-02 |
| Input | [T5 รอบใหม่](t5-quality-gate-2026-12-02-r2.md) (QA review แล้ว §B53) · [T2 รอบ 4](t2-coverage-2026-12-02-r2.md) · [T3 รอบ 6](t3-results-2026-12-02.md) · [T7 รอบใหม่](t7-regression-2026-12-02-r2.md) (QA review แล้ว §B54 · ไม่ได้รัน) · [PO Conditional Go](po-decision-conditional-go-2026-12-02.md) · DEF-01–08 · **business feedback: ไม่มี** |

## A) Summary

- เกณฑ์ G0–G3 Met หรือ Waived ทุกข้อ · ผลรันชุดเต็มล่าสุดเป็นของ T3 รอบ 6 (chromium 255/255 ข้าม 1 · NFR-005 38 ผ่าน 4 ข้าม · jest 596 · vitest 398) · **ไม่ได้รันซ้ำตั้งแต่ฉบับก่อน**
- **สิ่งใหม่ตั้งแต่ T6 ฉบับก่อน:** EX/AC เพิ่มเป็น 182 · CSV 255 แถว (เพิ่ม 3 แถวที่ยังไม่มีสคริปต์) · AC-mrr-179..182 ยังไม่มีเทสอ้าง · โค้ด UI-mrr-007 ยังไม่ทำตาม ADR-030
- ทะเบียน defect 8 รายการ เปิด 0 · finding 22 ข้อและรายการ UI-mrr-007 จัด Severity Medium โดย QA
- PO ตัดสิน Conditional Go ตามที่ผู้ใช้แจ้ง (กับ build ก่อนการเปลี่ยนล่าสุด) · เงื่อนไข: G0–G3 + ปลายทางจริง + uptime
- **SIT นี้รันบนสภาพแวดล้อมจำลองในเครื่อง ไม่มีปลายทางจริง และ UAT ยังไม่เกิด**

## B) Exit Criteria table

| Criteria (G0–G3 · playbook §3.4) | Actual | Met / Not Met | Evidence |
|---|---|---|---|
| G0 REQ มีกฎและตัวอย่างครบ · ไม่มี red card · test data สังเคราะห์ | BR 29/29 · EX 182 · red card 0 | **Met** | `verify-rules --cp1` 0 error · 2 warning เดิม |
| G1 (a) BR ทุกข้อมีเคส ≥ 1 | 29/29 · AC ที่มีเทสอ้าง 178/182 | **Met** (เกณฑ์วัดที่ BR) | T2 รอบ 4 |
| G1 (b) ช่อง "เทสต์" ใน REQ ไม่เป็น 🔴 | ยังเป็น 🔴 | **Waived (PO)** | [po-decision-gate-severity](po-decision-gate-severity-2026-11-26.md) |
| G1 (c) review test case แล้ว 100% | ครบตามคำแจ้งของ QA รวม 4 แถวที่เพิ่ม/แก้ล่าสุด | **Met (อิงคำแจ้ง)** | [§B46, §B48, §B52](t1-test-cases.md) |
| G2 unit/API ผ่าน 100% | jest 596/596 | **Met** | T3 รอบ 6 (ไม่มีไฟล์ผล jest ใน repo) |
| G3 (1) รันครบ 100% | 255/256 · ข้าม 1 โดยออกแบบ · **เคสใหม่ 3 แถวยังไม่มีสคริปต์ ไม่ได้รัน** | **Waived (PO-3)** สำหรับเคสที่ข้ามโดยออกแบบ · เคสใหม่ [TBD] | `test/results.json` · T5 F-8 ถามว่านับเคสที่ยังไม่มีสคริปต์หรือไม่ |
| G3 (2) pass rate ≥ 95% | 100% (255/255) · `[stub]` 9 เคสไม่พิสูจน์ API จริง | **Met** | T3 รอบ 6 |
| G3 (3) Critical/High เปิด = 0 | ทะเบียน 0 · finding Medium | **Met** | [§B50](t1-test-cases.md) |
| G3 (4) ทุก failure ถูก triage | ไม่มีเคสล้ม | **Met** | T3 รอบ 6 §B |
| Exit Criteria ของ SIT เฉพาะ | ไม่ต้องมีเพิ่ม | ไม่ใช่เกณฑ์ | §B50 |

## C) Defect summary

| รายการ | จำนวน | หมายเหตุ |
|---|---|---|
| ทะเบียน DEF-01–08 | 8 · แก้แล้ว 8 · เปิด 0 | High 3 (DEF-01, 02, 05) · Medium 5 |
| Open Critical / High | 0 | ไม่มี workaround ให้ระบุ |
| finding จาก `/dev:review` ที่ยังเปิด | 22 | Severity **Medium** (QA จัด · §B50) |
| UI-mrr-007 ไม่ไปหน้าสุดท้ายที่มีรายการ (ADR-030) | 1 | Severity Medium (QA จัด) · โค้ดยังไม่แก้ · เคส TC-MYB-UI007-109 คาดว่าล้ม แต่ยังไม่มีสคริปต์ · workaround: กด "หน้าก่อน" บนหน้าว่าง [Inferred] จาก `Pager.tsx` ไม่ได้ลองบนหน้าจอ |

## Coverage ต่อ function (แถว CSV · Function ตามคอลัมน์ `Function`)

| Function | แถว real | แถว stub | เปลี่ยนจากฉบับก่อน |
|---|---|---|---|
| BKG การจอง | 45 | 7 | — |
| NTF การแจ้งเตือนและงานตามเวลา | 45 | 2 | — · EX-mrr-147 พิสูจน์ใน jest (ผู้ใช้รับแล้ว) |
| APR การอนุมัติ | **40** | 0 | +2 (TC-APR-UI009-111, TC-APR-UI011-109 · ยังไม่มีสคริปต์) |
| RMM ห้อง | 28 | 0 | แถว 108 อ้าง EX-182 เพิ่ม |
| AUTH เข้าสู่ระบบ | 19 | 1 | — |
| AUD ร่องรอย | 18 | 0 | — |
| RPT รายงาน | 15 | 0 | เทียบ golden GD-mrr-001 ใน jest · CALC-mrr-001@v2 ยัง `draft` |
| MYB การจองของฉัน | **14** | 0 | +1 (TC-MYB-UI007-109 · ยังไม่มีสคริปต์ · โค้ดยังไม่ทำ) |
| CAL ปฏิทิน | 12 | 0 | — |
| NFR | 8 | 1 | NFR-mrr-002/004 วัดไม่ได้บนสภาพแวดล้อมนี้ |
| รวม | 244 | 11 | 255 แถว (ฉบับก่อน 252) |

[Inferred] นับจาก `docs/qa/t1-test-cases.csv` · Automation: Yes 186 · Partial 66 · No 3 · "คลุม" = มีเคสผูก ไม่ใช่ assertion ครบ (G2R2-05)

## D) Limitations & Risks

| เรื่อง | ข้อจำกัด / ความเสี่ยง | Tag |
|---|---|---|
| ปลายทางจริง | ไม่มี · HSTS, `COOKIE_SECURE`, รันซ้ำที่ปลายทาง, ผู้ให้บริการเมลจริง ยังไม่ได้ทำ · **นับเป็นเงื่อนไขของ Conditional Go** (ผู้ใช้แจ้ง) | [Explicit] |
| UAT / business feedback | กำหนด 2026-12-20 · Thanicha ให้ feedback · Udom ยืนยันผล · **ยังไม่มี feedback** | [Explicit] §B50 |
| เคสใหม่ 3 แถว | ไม่มีสคริปต์ จึงไม่มีผลรัน · ต้องใช้ข้อมูลสังเคราะห์ 41 รายการแยกจากข้อมูลสะสม | [Explicit] T2 รอบ 4 |
| AC-mrr-179..182 | ไม่มีเทสอ้างเลย | [Explicit] T2 รอบ 4 |
| UI-mrr-007 | โค้ดยังไม่ทำตาม ADR-030 | [Explicit] |
| `[stub]` | 9 เคสใน chromium + เคสฟอร์มจองใน NFR-005 ไม่พิสูจน์ API จริง · UI-009, 011 หน้าสุดท้ายว่างพิสูจน์ด้วย vitest `[stub]` เท่านั้น | [Explicit] |
| NFR-005 | จำลองของ Playwright · ไม่ครอบ UI-mrr-011 (F5) | [Explicit] |
| NFR-mrr-003 / 004 / 002 | ต้องวัดที่ปลายทางจริงหรือหลังขึ้นระบบ | [Explicit] |
| ERROR ใน log ของ db | `bookings_no_overlap` 3 · `login_codes_one_issued_per_user` 1 ยังไม่รู้ที่มา | [TBD] |
| โค้ด | 37 จาก 42 หน่วยไม่มีระเบียน `/dev:review` | [Inferred] |
| Assertion | ยังไม่ได้เทียบ Expected กับ assertion ทั้งชุด · 31 แถว CSV ไม่มี title อ้างในผลรัน | [TBD] |
| build | ยังไม่มีผู้ระบุ build ที่จะปล่อย · คำตัดสิน PO ออกกับ build ก่อนการเปลี่ยนล่าสุด | [TBD] |

## E) Sign-off (เว้นว่างให้คนกรอก)

| Name | Role | Decision | Date |
|---|---|---|---|
|  | QA |  |  |
|  | PO |  |  |
|  | Dev lead |  |  |

## Open Questions (TBD)

| # | คำถาม | ผู้ตอบที่เสนอ |
|---|---|---|
| F-8 (T5) | G3 (1) นับเคสที่ยังไม่มีสคริปต์ (3 แถวใหม่) เป็นเคสที่ต้องรันหรือไม่ · TBD - Require Business Confirmation | PO / QA |
| T2R4-Q1, Q2 | TC-RMM-UI012-108 พิสูจน์ EX-182 ได้ไหม · เมื่อไรเขียนสคริปต์ 3 แถวและวิธีแยกข้อมูล | QA / dev |
| T7R2-Q1, Q2 | จะรัน Core เมื่อใด · ต้องเพิ่มแถวถ้าแก้ `Pager.tsx` หรือไม่ | QA / dev |
| T5 F-2, F-3, F-5, F-6 | ยังเปิด ดู [T5](t5-quality-gate-2026-12-02-r2.md) §F | design / PO / QA |

## Next Actions

| ผู้ทำ | งาน |
|---|---|
| QA | review รายงานนี้ · ตอบ F-8, T2R4-Q1 |
| PO | ตัดสินใหม่ถ้าต้องการให้ครอบ build ล่าสุด · ตอบ F-8 · ตัดสินเมื่อมี UAT |
| Dev | ทำ UI-mrr-007 ตาม ADR-030 · เขียนสคริปต์ 3 แถว · รัน T7 Core + ชุดเต็มบน build ใหม่ |
| Thanicha / Udom | UAT 2026-12-20 |
| ผู้ตั้งปลายทาง | จัดปลายทางจริงเพื่อรันซ้ำชุดทดสอบ |

เอกสารนี้ไม่ใช่การตัดสิน Gate หรือ Go/No-Go และช่อง Sign-off ว่างโดยเจตนา
