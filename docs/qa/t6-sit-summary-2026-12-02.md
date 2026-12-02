# T6 — SIT Summary · 2026-12-02

**สถานะ: ร่างโดย AI · QA review แล้ว ณ commit `be5263b` (ตามที่ผู้ใช้แจ้งในเซสชัน 2026-12-02 · AI ไม่ได้ลงนามแทน · [§B50](t1-test-cases.md)) · คำตอบ T6-Q1..Q3 ผู้ใช้แจ้งแล้ว (ดูหัวข้อ "อัปเดต") · ไม่ใช่การตัดสิน Go/No-Go** · ตารางและสถานะข้างล่างเป็นสภาพตอนร่าง · template T6 ของ [qa-playbook.md](qa-playbook.md) · กติกา [test/CLAUDE.md](../../test/CLAUDE.md)

| รายการ | ค่า |
|---|---|
| Stage | **SIT** (ผู้ใช้เลือกในเซสชัน 2026-12-02: ใช้ Gate G0–G3 ของ playbook §3.4 เป็น Exit Criteria) · **ไม่มี UAT** |
| Release | `main` · image จาก `28461ad` · HEAD `7c1f5b9` · [TBD] ยังไม่มีผู้ระบุว่าคือ build ที่จะปล่อย |
| Environment | Docker ในเครื่องที่ทดสอบ (`docker/docker-compose.yml`) · **ไม่ใช่ปลายทางจริง** (PO แจ้ง 2026-11-30 ว่ายังไม่มี) |
| Period | 2026-11-18 ถึง 2026-12-02 ([T3 รอบแรก](t3-results-2026-11-18.md) ถึง [รอบ 6](t3-results-2026-12-02.md)) |
| Input | [T5 2026-12-02](t5-quality-gate-2026-12-02.md) (QA review แล้ว §B49) · [T3 รอบ 6](t3-results-2026-12-02.md) · [T2 รอบ 3](t2-coverage-2026-12-02.md) · [PO Conditional Go](po-decision-conditional-go-2026-12-02.md) · DEF-01–08 · **business feedback: ไม่มี** |

## อัปเดตหลัง review (ตามที่ผู้ใช้แจ้ง 2026-12-02 · §B50)

| เรื่อง | คำตอบ | ผลต่อรายงาน |
|---|---|---|
| T6-Q1 Exit Criteria ของ SIT นอก G0–G3 | ไม่ต้อง | แถว "Exit Criteria ของ SIT ที่ระบุเฉพาะ" ในข้อ B ไม่ใช่ [TBD] แล้ว: **ไม่มีเกณฑ์เพิ่ม ใช้ G0–G3** |
| T6-Q2 UAT | **2026-12-20** · ผู้ใช้ที่เกี่ยวข้องเข้ามา feedback | UAT มีกำหนดแล้ว ยังไม่ถึงช่วง · **ยังไม่มี business feedback** · ผู้ใช้ที่ให้ feedback: **Thanicha** · ผู้ยืนยันผล UAT: **Udom** (ตามที่ผู้ใช้แจ้ง) |
| T6-Q3 เงื่อนไขของ Conditional Go | ตาม G0–G3 | เงื่อนไข 6 ข้อของ T5 §E ไม่ถูกรับรองรายข้อ · ข้อปลายทางจริง (HSTS, `COOKIE_SECURE`, uptime) **นับเป็นเงื่อนไขด้วย** (ผู้ใช้แจ้ง) · ปลายทางจริงยังไม่มี จึงเงื่อนไขเหล่านี้ยัง **เปิด** |
| Severity ของ finding | Medium · ครอบ finding 22 ข้อใน T5 §D และรวมรายการ UI-mrr-007 (ผู้ใช้แจ้ง) | ไม่เปลี่ยน G3 (3) ตามเกณฑ์ (Critical/High เปิด = 0) [Inferred] |

## A) Summary

- เกณฑ์ G0–G3 ทุกข้อ Met หรือ Waived โดย PO · ผลรันชุดเต็มล่าสุด chromium 255/255 ผ่าน (ข้าม 1 โดยออกแบบ) · NFR-005 6 โปรเจกต์ 38 ผ่าน 4 ข้าม · jest 596/596 · vitest 398/398
- ทะเบียน defect 8 รายการ เปิด 0 · finding 22 ข้อยังไม่มี Severity ที่ยืนยัน
- PO ตัดสิน Conditional Go ตามที่ผู้ใช้แจ้ง 2026-12-02 · เงื่อนไขรายข้อไม่ได้ระบุ
- **SIT นี้รันบนสภาพแวดล้อมจำลองในเครื่อง ไม่มีปลายทางจริง และไม่มี UAT** ผลจึงไม่พิสูจน์พฤติกรรมบนปลายทางจริง

## B) Exit Criteria table

| Criteria (G0–G3 · playbook §3.4) | Actual | Met / Not Met | Evidence |
|---|---|---|---|
| G0 REQ มีกฎและตัวอย่างครบ · ไม่มี red card · test data สังเคราะห์ | BR 29/29 · EX 178 · red card 0 | **Met** | T5 §B · ผล `verify-rules` ของรอบ 2026-12-01 (ไม่ได้รันซ้ำ) |
| G1 (a) BR ทุกข้อมีเคส ≥ 1 | 29/29 · AC 178/178 | **Met** | T2 รอบ 3 |
| G1 (b) ช่อง "เทสต์" ใน REQ ไม่เป็น 🔴 | ยังเป็น 🔴 | **Waived (PO)** | [po-decision-gate-severity](po-decision-gate-severity-2026-11-26.md) |
| G1 (c) review test case แล้ว 100% | ครบตามคำแจ้งของ QA | **Met (อิงคำแจ้ง)** | [§B46, §B48](t1-test-cases.md) |
| G2 unit/API ผ่าน 100% | jest 596/596 | **Met** | T3 รอบ 6 (ไม่มีไฟล์ผล jest ใน repo) |
| G3 (1) รันครบ 100% | 255/256 · ข้าม 1 โดยออกแบบ | **Waived (PO-3)** | `test/results.json` |
| G3 (2) pass rate ≥ 95% | 100% (255/255) · `[stub]` 9 เคสไม่พิสูจน์ API จริง | **Met** | T3 รอบ 6 |
| G3 (3) Critical/High เปิด = 0 | ทะเบียน 0 · finding 22 ข้อยังไม่มี Severity ยืนยัน | **Met ตามทะเบียน · มีข้อจำกัด** | T5 §D |
| G3 (4) ทุก failure ถูก triage | ไม่มีเคสล้ม | **Met** | T3 รอบ 6 §B |
| Exit Criteria ของ SIT ที่ระบุเฉพาะ (นอก G0–G3) | ไม่มี · **ไม่ต้องมีเพิ่ม** | **ไม่ใช่เกณฑ์** | T6-Q1 ตามที่ผู้ใช้แจ้ง · §B50 |

## C) Defect summary

| รายการ | จำนวน | หมายเหตุ |
|---|---|---|
| ทะเบียน DEF-01–08 | 8 · แก้แล้ว 8 · เปิด 0 | High 3 (DEF-01, 02, 05) · Medium 5 · PO ยืนยัน Severity แล้ว |
| Open Critical / High | 0 | ไม่มี workaround ให้ระบุเพราะไม่มี defect เปิด |
| finding จาก `/dev:review` ที่ยังเปิด | 22 | Severity ที่เสนอเป็นของ AI [Recommended] · ยังไม่ยืนยัน (T5 §D) |
| รายการใหม่ UI-mrr-007 (ADR-030) | 1 | design ประกาศแล้ว โค้ดยังไม่ทำ · เสนอ Low · ยังไม่ยืนยัน (T5 F-7) · workaround: กดปุ่ม "หน้าก่อน" บนหน้าว่าง [Inferred] จาก `Pager.tsx` ไม่ได้ลองบนหน้าจอ |

## Coverage ต่อ function (แถว CSV · Function ตามคอลัมน์ `Function`)

| Function | แถว real | แถว stub | หมายเหตุ |
|---|---|---|---|
| BKG การจอง | 45 | 7 | |
| APR การอนุมัติ | 38 | 0 | |
| NTF การแจ้งเตือนและงานตามเวลา | 45 | 2 | EX-mrr-147 พิสูจน์ใน jest เท่านั้น (ผู้ใช้แจ้งรับ) |
| RMM ห้อง | 28 | 0 | |
| AUTH เข้าสู่ระบบ | 19 | 1 | |
| AUD ร่องรอย | 18 | 0 | |
| RPT รายงาน | 15 | 0 | เทียบ golden GD-mrr-001 ใน jest · CALC-mrr-001@v2 ยัง `draft` |
| MYB การจองของฉัน | 13 | 0 | พฤติกรรมหน้าสุดท้ายว่างของ ADR-030 ยังไม่มีในโค้ด |
| CAL ปฏิทิน | 12 | 0 | |
| NFR | 8 | 1 | NFR-mrr-002/004 วัดไม่ได้บนสภาพแวดล้อมนี้ |
| รวม | 241 | 11 | 252 แถว |

[Inferred] นับจาก `docs/qa/t1-test-cases.csv` · "คลุม" = มีเคสผูก ไม่ใช่ assertion ครบ (G2R2-05)

## D) Limitations & Risks

| เรื่อง | ข้อจำกัด / ความเสี่ยง | Tag |
|---|---|---|
| ปลายทางจริง | ไม่มี · HSTS, `COOKIE_SECURE`, รันซ้ำที่ปลายทาง, ทดลองผู้ให้บริการเมลจริง ยังไม่ได้ทำ | [Explicit] PO แจ้งยังไม่มี |
| UAT / business feedback | ไม่มี | [Explicit] |
| `[stub]` | 9 เคสใน chromium + เคสฟอร์มจองใน NFR-005 ใช้ API จำลอง ไม่พิสูจน์ API จริง | [Explicit] |
| NFR-005 | จำลองของ Playwright ไม่ใช่เครื่องจริง · ไม่ครอบ UI-mrr-011 (F5) | [Explicit] |
| NFR-mrr-003 / 004 / 002 | ต้องวัดที่ปลายทางจริงหรือหลังขึ้นระบบ | [Explicit] |
| ERROR ใน log ของ db | `bookings_no_overlap` 3 · `login_codes_one_issued_per_user` 1 ยังไม่รู้ที่มา (To Investigate) | [TBD] |
| โค้ด | 37 จาก 42 หน่วยไม่มีระเบียน `/dev:review` | [Inferred] |
| Assertion | ยังไม่ได้เทียบ Expected กับ assertion ทั้งชุด · 31 แถว CSV ไม่มี title อ้างในผลรัน | [TBD] |
| build | ยังไม่มีผู้ระบุ build ที่จะปล่อย | [TBD] |

## E) Sign-off (เว้นว่างให้คนกรอก)

| Name | Role | Decision | Date |
|---|---|---|---|
|  | QA |  |  |
|  | PO |  |  |
|  | Dev lead |  |  |

## Open Questions (TBD)

| # | คำถาม | ผู้ตอบที่เสนอ |
|---|---|---|
| T6-Q1 | ~~Exit Criteria นอก G0–G3~~ **ตอบแล้ว: ไม่ต้อง** | — |
| T6-Q2 | ~~UAT เมื่อไร~~ **ตอบแล้ว: 2026-12-20** · ผู้ใช้ที่ให้ feedback: Thanicha · ผู้ยืนยันผล UAT: Udom | — |
| T6-Q3 | ~~เงื่อนไขของ Conditional Go~~ **ตอบแล้ว: ตาม G0–G3** · ข้อปลายทางจริงและ uptime นับเป็นเงื่อนไขด้วย | — |
| T5 F-2, F-3, F-5, F-6, F-7 | ยังเปิด ดู [T5](t5-quality-gate-2026-12-02.md) §F | design / PO / QA |

## Next Actions

| ผู้ทำ | งาน |
|---|---|
| QA | review รายงานนี้ · จัด Severity ของ finding · ตอบ T2R3-Q1, Q2 |
| Thanicha | ให้ feedback UAT 2026-12-20 |
| Udom | ยืนยันผล UAT |
| PO | ตัดสินเมื่อมี UAT |
| Dev | UI-mrr-007 ตาม ADR-030 · หาที่มาของ ERROR ใน log |
| ผู้ตั้งปลายทาง | จัดปลายทางจริงเพื่อรันซ้ำชุดทดสอบ |

เอกสารนี้ไม่ใช่การตัดสิน Gate หรือ Go/No-Go และช่อง Sign-off ว่างโดยเจตนา
