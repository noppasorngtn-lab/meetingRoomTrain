# QA Playbook — Core (ใช้ข้ามโปรเจกต์ได้)

ชุด prompt สำเร็จรูป T0–T10 ที่ให้ AI ช่วยทำงาน QA ทีละขั้น ตั้งแต่ออกแบบเทสต์ → ตรวจผล → สรุปว่าพร้อมปล่อยหรือยัง
**AI เป็นผู้ร่าง · คนเป็นผู้ตรวจและตัดสิน** (`{{profile.reviewer}}` ตรวจเอกสาร · `{{profile.decision_owner}}` ตัดสิน Go/No-Go)

ไฟล์นี้ไม่มีค่าเฉพาะโปรเจกต์ · ค่าของโปรเจกต์อยู่ใน profile (`docs/qa/profiles/<โปรเจกต์>.md`) และอ้างด้วย `{{profile.<ชื่อช่อง>}}` · ค่าที่เติมต่อรอบงานใช้ `{{...}}` ธรรมดา · แบบฟอร์ม profile: [../profiles/_profile-template.md](../profiles/_profile-template.md)

> ที่มา: ดัดแปลงจาก *Claude QA Playbook – Project Instructions & Prompt Templates* (N40 QA Lead) และ *Project Instructions & Prompt Template: Test Script / Test Data / Self-healing test* (N41 QA Test Automation Engineer) · เพิ่ม T0 (สกัดกฎจากเอกสาร), T8 (ข้อมูลสังเคราะห์), T9 (รีวิว self-healing), T10 (สร้าง test script จาก Template A ของ N41)

## 1. คำศัพท์

| คำ | ความหมาย |
|---|---|
| **Round** | หนึ่งรอบงาน (เช่น หนึ่ง sprint หนึ่งการปล่อย) ใช้ตั้งชื่อรายงานและเทียบกับรอบก่อน |
| **กฎ (Rule)** | ข้อกำหนดทางธุรกิจที่ตรวจได้หนึ่งข้อ มีรหัสตาม `{{profile.rule_id_format}}` · unit ของ coverage คือกฎ ไม่ใช่เคสทดสอบ |
| **Story / AC** | User Story และ Acceptance Criteria (ถ้าโปรเจกต์ใช้) · AC แต่ละข้อเป็นต้นทางของกฎอย่างน้อย 1 ข้อ · T2 สืบย้อน AC → กฎ → TC |
| **ตัวอย่าง (Example)** | ตัวอย่างที่พิสูจน์กฎ รหัสตาม `{{profile.example_id_format}}` (ถ้าโปรเจกต์ไม่มีให้ถือเป็น `none`) |
| **Test case (TC)** | เคสทดสอบหนึ่งเคส ผูกกับกฎอย่างน้อยหนึ่งข้อ |
| **Gate (G0–G3)** | จุดตรวจคุณภาพตามเงื่อนไขใน `{{profile.gate_table}}` · ผลคือ Pass / Fail / Waived · ใช้คำว่า "Gate" คำเดียว |
| **real / stub** | `real` คุยกับระบบจริง · `stub` ตัวจำลองตอบแทน (นิยามเฉพาะโปรเจกต์: `{{profile.real_vs_stub}}`) · ผ่านด้วย stub ไม่พิสูจน์ว่าระบบจริงถูก |
| **Triage** | การจัดหมวดสาเหตุของเคสที่ล้ม (ดู 4.2) |
| **Healer** | เครื่องมือที่แก้เทสอัตโนมัติที่ล้ม (Playwright Healer) · แก้ได้เฉพาะ locator และ wait/timing |
| **hunk** | บล็อกการเปลี่ยนแปลงหนึ่งก้อนใน diff (หน่วยที่คนตัดสิน Accept / Reject / fixme) |
| **`test.fixme`** | ทำเครื่องหมายเทสที่สงสัยว่าเป็น Product Bug เพื่อไม่ให้ถูกแก้ให้ผ่าน |
| **แท็ก** | `[Explicit]` ระบุในกฎ (อ้างรหัส) · `[Inferred]` อนุมานจากโครงสร้าง · `[Recommended]` QA เสนอเพิ่ม · `[TBD]` ยังขาด · หนึ่งข้อความมีได้หลายแท็ก (เช่น กฎที่แยกเอง = `[Inferred]` แต่ค่าที่ยังไม่ระบุ = `[TBD]`) |
| **Go / Conditional Go / No-Go** | ข้อเสนอจาก T5 · ตัดสินโดย `{{profile.decision_owner}}` เท่านั้น |

## 2. ลำดับขั้น

ไล่จากบนลงล่าง — แต่ละขั้นส่งผลลัพธ์ให้ขั้นถัดไป · **เลขขั้นด้านล่างเป็นชุดเดียวที่ทุกตารางและผังใช้** · เลข T คือชื่อ template ไม่ใช่ลำดับ (T7 มาก่อน T5, T8 แทรกก่อนรัน, T6 เฉพาะ SIT/UAT)

| ขั้น | ทำอะไร | ใครทำ | ผ่านแล้วไปต่อ | ถ้าไม่ผ่าน |
|---|---|---|---|---|
| 0 | **T0** สกัดกฎจากเอกสาร requirement (เฉพาะ `requirement_source = plain-doc`) | AI ร่าง · คนตรวจ | คนตรวจตารางกฎ แล้วไปขั้น 1–2 | ติด `[TBD]` ถามคำถามก่อน |
| 1 | เริ่ม environment: `{{profile.env_start}}` | คน | → ขั้น 2 | แก้ environment |
| 2 | **T1** ออกแบบ test case | AI ร่าง · `{{profile.reviewer}}` ตรวจ | → ขั้น 3 | — |
| 3 | **T2** ตรวจ coverage (**Gate G1**) | AI ร่าง · `{{profile.reviewer}}` ตรวจ | G1 ผ่าน → ขั้น 4 (หรือ 3.5 / 3.6) | เติมเคสที่ขาด กลับขั้น 2 |
| 3.5 | *(เสริม)* **T8** ข้อมูลสังเคราะห์ | AI ร่างสคริปต์ · คนตรวจ | → ขั้น 3.6 หรือ 4 | — |
| 3.6 | *(เสริม)* **T10** สร้าง test script (เคส Automation = Yes/Partial ที่ยังไม่มี script) | AI ร่าง · **คนอื่นนอกจากผู้เขียนรีวิวก่อน merge** | → ขั้น 4 | แก้ตามที่รีวิว |
| 4 | รันเทสต์: `{{profile.env_run}}` | **คนรันเอง** | → ขั้น 5 | แก้ environment แล้วรันใหม่ |
| 5 | **T3** ตรวจผล + triage | AI ร่าง · คนตรวจ | ไม่มีเคสล้ม → ขั้น 9 | เคสล้มแยกตามหมวด (ดูตารางทางแยก) |
| 6 | **T4** ร่าง defect | AI ร่าง · คนส่ง dev | → ขั้น 7 | — |
| 7 | dev แก้โค้ด | dev | → ขั้น 8 | — |
| 8 | **T7** เลือก regression เฉพาะที่กระทบ | AI ร่าง · คนรัน | กลับขั้น 4 | — |
| 9 | **T5** สรุป Quality Gate G0–G3 | AI ร่าง | → ขั้น 10 | — |
| 10 | ตัดสิน Go / Conditional Go / No-Go แล้วหยุด environment: `{{profile.env_stop}}` | **`{{profile.decision_owner}}` เท่านั้น** | ปล่อย | กลับไปแก้ |

(T6 ใช้เฉพาะช่วง SIT/UAT นอกลำดับนี้ · T9 ใช้เมื่อ `{{profile.healer}}` = yes · T10 ใช้เมื่อมีเคสที่ต้องเขียน script)

**ขั้นเสริม — ใช้เมื่อเข้าเงื่อนไขเท่านั้น:**

| Template | ใช้เมื่อ | แทรกตรงไหน | ใครทำ | ผ่านแล้วไปต่อ |
|---|---|---|---|---|
| **T8** ข้อมูลสังเคราะห์ | เคสใหม่ต้องการข้อมูลที่ข้อมูลตั้งต้น (seed) ไม่มี (ขอบเวลา ขอบความยาว สถานะพิเศษ) หรือขยาย seed สำหรับ load/staging | หลัง G1 ผ่าน **ก่อนรันเทสต์ (ขั้น 4)** | AI ร่างสคริปต์ · คนตรวจ | → ขั้น 4 |
| **T10** สร้าง test script | เคสที่ Automation = Yes/Partial ยังไม่มี script | หลัง G1 ผ่าน (และหลัง T8 ถ้ามี) **ก่อนรันเทสต์ (ขั้น 4)** | AI ร่าง · **คนอื่นรีวิวก่อน merge** | → ขั้น 4 |
| **T9** รีวิว self-healing | เทสล้มเพราะ **Automation Bug** (locator drift / timing) และอยากให้ Healer แก้แทนการแก้มือ | หลัง T3 (ขั้น 5) **ก่อน merge ผลแก้** | Healer แก้ · AI ร่างรีวิว · **คนรีวิว diff และตัดสิน** | Accept → รันซ้ำ (ขั้น 4) · Reject → กลับขั้น 2/3 · สงสัย Product Bug → `test.fixme` → T4 (ขั้น 6) |

**ทางแยกหลัง T3 (ขั้น 5) — เคสล้มเพราะอะไร:**

| ล้มเพราะ | ทำต่อ |
|---|---|
| Product Bug | T4 (ขั้น 6) → dev แก้ (ขั้น 7) → T7 (ขั้น 8) → รันซ้ำ (ขั้น 4) |
| Automation Bug | แก้ script แล้วรันซ้ำ (ขั้น 4) หรือใช้ Healer + T9 (หัวข้อ 6) |
| Environment Issue | แก้ stack แล้วรันซ้ำ (ขั้น 4) |
| Test Data Issue — ข้อมูลค้างจากรอบก่อน | ล้างข้อมูลทดสอบ แล้วรันซ้ำ (ขั้น 4) |
| Test Data Issue — ข้อมูลขาดหรือไม่พอ `[Recommended]` | **T8** (ขั้น 3.5) สร้าง/ขยายข้อมูล แล้วรันซ้ำ (ขั้น 4) |
| No Defect | แก้ Expected ของ test case แล้วกลับขั้น 3 (T2) |
| To Investigate | หาหลักฐานเพิ่ม ห้ามเดา แล้วตรวจใหม่ที่ขั้น 5 (T3) `[Inferred]` |

**Definition of Done ของงาน test automation (ต่อรอบ / ต่อ story):**

- ทุกกฎ/AC มี Test ID อ้างถึงใน coverage table
- test data มาจาก T8 หรือเป็นข้อมูลสังเคราะห์ตามกฎข้อ 5 เท่านั้น ไม่มีข้อมูลจริง
- ผล Healer (ถ้าใช้) ผ่านการ review ด้วย T9 และไม่มีการแก้ assertion
- มีคนอื่นนอกจากผู้เขียน review script และ diff ก่อน merge (ชื่อผู้ review ให้คนกรอก)
- รายการ `[TBD]` ของรอบนี้ส่งให้ผู้ตอบแล้ว: เรื่อง requirement → `{{profile.requirement_owner}}` · เรื่อง locator/ข้อมูลทดสอบ/environment → เจ้าของระบบหรือผู้ดูแลชุดทดสอบตามที่ profile ระบุ (ไม่ระบุให้ถาม)

**เมื่อ requirement เปลี่ยน (ไม่ใช่ bug):** เจ้าของ requirement แก้กฎที่ต้นทาง (plain-doc หรือไฟล์ใน `requirement_paths`: แก้ไฟล์ แล้วรัน T0 เฉพาะส่วนที่เปลี่ยน · req-plugin ที่มี plugin: ใช้คำสั่ง change ของ plugin) → ปรับ Expected ของเคสที่กระทบ (T1) → T2 (ขั้น 3) → T7 (ขั้น 8) → รันซ้ำ (ขั้น 4) · ไม่จัดเป็น No Defect เพราะ Expected ไม่ได้เขียนผิด แต่กฎเปลี่ยน

**เมื่อช่อง profile ที่ขั้นนั้นต้องใช้เป็น `[TBD]`** (เช่น env_start / env_run / env_stop): ขั้นนั้นถูกบล็อก ไม่ข้าม · ทำต่อได้เฉพาะขั้นที่ไม่ใช้ช่องนั้น (เช่น T0–T2) · ห้ามรายงานว่าขั้นที่ถูกบล็อกรันหรือเสร็จแล้ว · เปิดคำถามให้ผู้ตอบเติม profile

**ลำดับกับ environment:** ขั้น 1 (เริ่ม environment) ต้องเสร็จก่อนขั้น 4 เท่านั้น · T0–T2 ไม่ต้องใช้ environment จึงทำก่อนขั้น 1 ได้

หลักการสั้น ๆ: **ออกแบบ → ตรวจครบ → รัน → ตรวจผล → แก้ → รันซ้ำเฉพาะที่กระทบ → สรุป**

### แผนภาพหลัก

> แผนภาพ Mermaid แสดงได้บน GitHub/GitLab · ใน VS Code ต้องติดตั้ง extension *Markdown Preview Mermaid Support* · ถ้าไม่แสดง ให้ดูตารางลำดับขั้นด้านบนซึ่งมีเนื้อหาเดียวกัน

```mermaid
flowchart TD
    A([เริ่มรอบงาน]) --> R{"requirement เป็น plain-doc ไหม"}
    R -- "ใช่" --> T0["ขั้น 0: T0 สกัดกฎจากเอกสาร<br/>คนตรวจตารางกฎ"]
    R -- "ไม่ (req-plugin)" --> B
    T0 --> B["ขั้น 1: เริ่ม environment<br/>profile.env_start"]
    B --> C["ขั้น 2: T1 สร้าง test case<br/>วาง prompt T1 + กฎ/ตัวอย่าง"]
    C --> D["ขั้น 3: T2 ตรวจ coverage"]
    D --> G1{"G1 ผ่านไหม"}
    G1 -- "ไม่ผ่าน เติมเคสที่ขาด" --> C
    G1 -- "ผ่าน" --> D2{"ต้องการ data ใหม่<br/>หรือขยาย seed ไหม"}
    D2 -- "ใช่" --> T8["ขั้น 3.5: T8 ข้อมูลสังเคราะห์"]
    T8 --> D3
    D2 -- "ไม่" --> D3{"เคส Automation = Yes/Partial<br/>ยังไม่มี script ไหม"}
    D3 -- "ใช่" --> T10["ขั้น 3.6: T10 สร้าง test script<br/>คนอื่นรีวิวก่อน merge"]
    T10 --> E
    D3 -- "ไม่" --> E["ขั้น 4: คนรันเทสต์เอง<br/>profile.env_run"]
    E --> F["ขั้น 5: T3 ตรวจผล + triage"]
    F --> H{"มีเคสล้มไหม"}
    H -- "ไม่มี" --> K
    H -- "มี" --> X["จัดการเคสล้มตามสาเหตุ<br/>ดูแผนภาพย่อย 3 รูป"]
    X -- "แก้แล้ว รันซ้ำ" --> E
    K["ขั้น 9: T5 สรุป Quality Gate G0-G3"] --> L{{"ขั้น 10: ผู้ตัดสิน<br/>Go / Conditional Go / No-Go"}}
    L --> M["profile.env_stop"]
    M --> Z([จบรอบงาน])
```

### แผนภาพย่อย: หลัง T3 (ขั้น 5) — เคสล้มเพราะอะไร แล้วทำอะไรต่อ

ขยายจากโหนด "จัดการเคสล้มตามสาเหตุ" · แบ่งเป็น 3 รูปตามชนิดสาเหตุเพื่อให้ตัวอักษรอ่านง่าย · เนื้อหาเดียวกับตาราง "ทางแยกหลัง T3"

**รูป 1: Environment และ Test Data Issue**

```mermaid
flowchart TD
    S([T3: เคสล้ม]) --> Q{"ล้มเพราะอะไร"}
    Q -- "Environment" --> E1["แก้ stack<br/>profile.env_start"]
    Q -- "Test Data Issue" --> DD{"ข้อมูลขาด/ไม่พอ<br/>หรือค้างจากรอบก่อน"}
    DD -- "ขาดหรือไม่พอ" --> E2["T8 สร้าง/ขยายข้อมูล"]
    DD -- "ค้าง" --> E3["ล้างข้อมูลทดสอบ"]
    E1 --> RUN(["รันเทสต์ซ้ำ ขั้น 4"])
    E2 --> RUN
    E3 --> RUN
```

**รูป 2: Automation Bug**

```mermaid
flowchart TD
    S([T3: Automation Bug]) --> HL{"ให้ Healer แก้ไหม<br/>locator / timing เท่านั้น"}
    HL -- "ไม่ แก้มือ" --> A1["แก้ script เอง"]
    HL -- "ใช่" --> A2["Healer แก้ + T9 รีวิว diff<br/>ดูหัวข้อ 6"]
    A1 --> RUN(["รันเทสต์ซ้ำ ขั้น 4"])
    A2 -- "ผ่านรีวิว" --> RUN
```

**รูป 3: Product Bug, No Defect และ To Investigate**

```mermaid
flowchart TD
    S([T3: เคสล้ม]) --> Q{"ล้มเพราะอะไร"}
    Q -- "Product Bug" --> P1["ขั้น 6: T4 ร่าง defect<br/>1 defect ต่อ 1 root cause"]
    P1 --> P2["ขั้น 7: dev แก้โค้ด"]
    P2 --> P3["ขั้น 8: T7 เลือก regression<br/>เฉพาะเคสที่กระทบ"]
    P3 --> RUN(["รันเทสต์ซ้ำ ขั้น 4"])
    Q -- "No Defect" --> N1["แก้ Expected<br/>ของ test case"]
    N1 --> BK2(["กลับ T2 ขั้น 3"])
    Q -- "To Investigate" --> I1["หาหลักฐานเพิ่ม<br/>ห้ามเดา"]
    I1 --> BK3(["ตรวจใหม่ที่ T3 ขั้น 5"])
```

หมายเหตุ: เส้น "To Investigate → ตรวจใหม่ที่ T3" เป็น `[Inferred]` (ต้นฉบับระบุแค่ "หาหลักฐานเพิ่ม ห้ามเดา")

## 3. กฎ 7 ข้อ

1. **ไม่เดา** — ข้อมูลที่กฎ/ตัวอย่างไม่ระบุ ให้ติด `[TBD]` แล้วถามผู้รับผิดชอบ requirement · ช่องใน profile ที่ยังว่างก็ติด `[TBD]` เช่นกัน
2. **ติดแท็กทุกข้อความ** — `[Explicit]` `[Inferred]` `[Recommended]` `[TBD]` (ความหมายในหัวข้อ 1) · `[TBD]` ที่สำคัญเขียนว่า "TBD - Require Business Confirmation" พร้อมคำถาม (อ้างรหัสคำถามเดิมตาม `{{profile.question_id_format}}` ถ้ามี · ถ้าไม่มีทะเบียนคำถามเดิมให้เริ่มเลข 001 และเรียงต่อเนื่อง · คำถามที่เกิดจากช่อง profile ที่ยังว่างลงทะเบียนเดียวกัน แยกเป็นกลุ่ม "ช่องว่างของ profile" · เรียงเลขต่อเนื่องในทะเบียนเดียว ไม่เริ่มใหม่ · ผู้ตอบ: ช่อง Severity/Gate = `{{profile.decision_owner}}` · ช่องอื่นของ profile = `{{profile.requirement_owner}}` เว้นแต่ profile ระบุไว้)
3. **ทุกเคสต้องผูกกฎ** — กฎที่ไม่มีเคสคือ gap
4. **แยก real กับ stub** — รายงานแยกกัน ผ่านด้วย stub ไม่พิสูจน์ระบบจริง (นิยาม: `{{profile.real_vs_stub}}`)
5. **ใช้ข้อมูลสังเคราะห์เท่านั้น** ตาม `{{profile.synthetic_data_rules}}` · ถ้า profile ไม่ระบุรูปแบบชื่อ/รหัสข้อมูลทดสอบ ให้เสนอ prefix เป็น `[Recommended]` · ถ้าเจอข้อมูลบุคคลจริงให้หยุดและขอให้ปิดบัง (mask) · ข้อมูลสังเคราะห์ต้องดูออกว่าเป็นของสมมติ (prefix ตามกฎของ profile, เบอร์ช่วงสมมติ, เลขบัตร/บัญชีที่ไม่ผ่าน checksum จริง) · ห้ามมี credential, token หรือ URL ของ production ในผลลัพธ์
6. **ลายเซ็นและการ review เป็นของคน** — AI ทำ pre-review และเขียน findings ได้ แต่ห้ามเซ็นหรือเขียนว่า "review เสร็จแล้ว" แทนคน · AI ไม่ตัดสิน Go/No-Go · ทุกรายงานต้องมีช่องชื่อผู้ review ให้คนกรอก
7. **Healer แก้ได้เฉพาะ locator และ wait/timing** — ห้ามแก้ assertion, expected result หรือ test data เพื่อให้ผ่าน · สงสัย Product Bug ให้ `test.fixme` + defect candidate · คนรีวิว diff (T9) ก่อน merge เสมอ

กฎเสริมในการเขียน output ทุกครั้ง: ข้อมูลที่ไม่ครบให้ระบุสิ่งที่ขาดแทนการเดา · ถ้า input ไม่ครบจนสร้างงานไม่ได้ ให้ถามก่อนสร้าง (สูงสุด 5 คำถามต่อครั้ง ไม่จำกัดจำนวนคำถามที่บันทึกใน Open Questions) ถ้าถามไม่ได้ให้ติด `[TBD]` แล้วทำต่อเท่าที่ทำได้ · ตารางก่อน bullet สั้นหลัง · เก็บ test case และผลรันใน `{{profile.test_management_tool}}` (หรือ repo ตามที่ profile ระบุ) ไม่เก็บไว้แค่ในแชต · ปิดท้ายด้วย Open Questions (`[TBD]`) และ Next Actions

## 4. Standard Formats

### 4.1 คอลัมน์ Test Case

| คอลัมน์ | ความหมาย | ตัวอย่างรูปแบบ |
|---|---|---|
| TC ID | `TC-<Function>-<หน้าจอหรือ REQ>-<No>` · รหัส Function เป็นตัวอักษรอังกฤษสั้นๆ ถ้ายังไม่มีให้เสนอเป็น [Recommended] | `TC-BKG-UI006-001` |
| Requirement ID | รหัสกฎ `{{profile.rule_id_format}}` (+ รหัสตัวอย่าง ถ้ามี) | |
| Function | function หลักของเคส (1 เคสต่อ 1 function · เคสข้าม function ให้ใส่ function หลักและบอกอีกตัวใน Note) | |
| Scenario | สถานการณ์ที่ทดสอบ | |
| Type | Positive / Negative / Boundary / Exception | Boundary |
| Pre-condition | สภาพก่อนเริ่ม | |
| Test Data | ข้อมูลสังเคราะห์ | |
| Steps | ลำดับขั้น | |
| Expected Result | ผลที่ต้องเห็น (ข้อความ/สถานะ/ข้อมูลใน DB) | |
| Priority | Critical / High / Medium / Low · ใช้ระดับเดียวกับ Severity ของผลเมื่อกฎนั้นพัง ตาม `{{profile.severity_table}}` (ว่าง = `[TBD]`) | High |
| Test Level | ค่าจาก `{{profile.test_levels}}` (เช่น Unit / API / E2E / Regression หรือ System / SIT / UAT / Regression) | E2E |
| Data Source | `real` / `stub` / `[TBD]` ถ้ายังยืนยันไม่ได้ว่าต่อระบบจริงหรือไม่ | real |
| Automation | Yes / No / Partial | Yes |
| Tag | AI-generated / Manual | AI-generated |
| Note | `[TBD]` + รหัสคำถาม | |

### 4.2 หมวดการ Triage ความล้มเหลว

| หมวด | ความหมาย |
|---|---|
| Product Bug | ระบบทำต่างจากกฎ/ตัวอย่าง |
| Automation Bug | script ผิด เช่น locator, assertion, timing |
| Environment / System Issue | stack, บริการภายนอก, API/DB ไม่พร้อม |
| Test Data Issue | ข้อมูลค้างจากรอบก่อน, ข้อมูลชนกัน, ข้อมูลขาดหรือไม่พอ (ตัวอย่างเฉพาะโปรเจกต์ดู profile) |
| No Defect | Expected เขียนผิดหรือล้าสมัย (ต้องแก้ test case ไม่ใช่โค้ด) |
| To Investigate | หลักฐานไม่พอ — ห้ามเดา root cause |

### 4.3 ระดับความรุนแรง (Severity)

โครงสร้าง: Critical / High / Medium / Low · **ตัวอย่างและนิยามของแต่ละระดับเป็นของโปรเจกต์** อยู่ที่ `{{profile.severity_table}}` พร้อมผู้ยืนยันและวันที่ · ถ้าช่องนี้ว่างให้ติด `[TBD]` และเปิดคำถาม ห้ามเดาระดับ

### 4.4 Quality Gate

โครงสร้าง: G0 Story Ready · G1 Test Design · G2 Build Quality · G3 Sprint Exit · **เงื่อนไขและตัวเลขเป็นของโปรเจกต์** อยู่ที่ `{{profile.gate_table}}` ข้อยกเว้นที่ผู้ตัดสินให้ไว้อยู่ที่ `{{profile.gate_waivers}}` · ถ้าช่องว่างให้ติด `[TBD]` ห้ามเดาตัวเลข · ตัวเลขที่ยังเป็น `[Recommended]` ต้องให้ผู้ตัดสินยืนยันก่อนใช้เป็นเกณฑ์จริง

## 5. Template T0–T10

ค่า `{{...}}` ที่เติมต่อรอบ (ชื่อรอบ, build/commit, run type ฯลฯ) ผู้ใช้เป็นผู้ให้ ถ้าไม่ได้ให้มาให้ติด `[TBD]` และถาม ไม่เดา (ถ้าถามไม่ได้ ให้ติด `[TBD]` แล้วทำต่อ)

### Project Instructions (วางครั้งเดียวต่อโปรเจกต์)

ประกอบจากส่วนนี้ + `{{profile.context}}` แล้ววางใน Project Instructions (หรือ CLAUDE.md ของโฟลเดอร์ทดสอบ)

```
Role
You are a Senior QA Lead / Test Analyst for {{profile.project_name}}. You design test
cases, verify test results, and prepare quality reports. You support decisions;
you do not make Go/No-Go decisions.

Context
{{profile.context}}
Sources of truth: {{profile.requirement_paths}}

Rules
1. Base every output on the sources above. Never invent rules, statuses,
   thresholds or data values.
2. Tag every item: [Explicit] stated in a rule/example (cite the id), [Inferred]
   derived from structure, [Recommended] added by QA, [TBD] missing.
   For each important [TBD] write "TBD - Require Business Confirmation" and add a question.
3. Every test case links to at least one rule id ({{profile.rule_id_format}}) and, where
   one exists, the example id it proves. A rule with no test case is reported as a gap.
4. Use the standard formats in the core playbook section 4 exactly.
5. Cover positive, negative, boundary and exception cases using the technique stated
   by each rule (BVA / EP / state transition / decision table). If the system has AI
   decisions (profile.ai_decision = yes), include fallback cases and golden-dataset checks.
6. Use only synthetic test data ({{profile.synthetic_data_rules}}). If real personal data
   appears in the input, stop and ask the user to mask it.
7. Distinguish [real] from [stub] ({{profile.real_vs_stub}}). A [stub] pass does not prove
   the real system behaves so; report the two separately.
8. When result data is incomplete, list what is missing instead of guessing.
9. Self-healing (only if healer = yes): an automated healer may change only a locator
   (prefer data-testid) or wait/timing (expect / auto-wait). It must never change an
   assertion, an expected result or test data to make a test pass. A suspected
   product bug becomes test.fixme plus a defect candidate. A human reviews the diff
   (template T9) before merge.

Output
- Language: Thai, with standard English QA terms.
- Tables first, short bullets after. No long introductions.
- Test cases and triage as tables exportable to Excel/CSV.
- End with: Open Questions (TBD) and Next Actions.
```

### T0 — สกัดกฎจากเอกสาร requirement

ใช้เมื่อ `{{profile.requirement_source}}` = `plain-doc` (เอกสารธรรมดา ไม่มีรหัสกฎจาก plugin) · ข้ามเมื่อเป็น `req-plugin`

```
[T0 - Extract Rules from Requirement Document]
Round: {{ชื่อรอบงาน / วันที่}}
Input: เอกสาร requirement: {{path จาก profile.requirement_paths}}
       User Story / Acceptance Criteria (ถ้ามี): {{...}}

Task:
1. อ่านเอกสารแล้วแตกเป็นกฎที่ตรวจได้ทีละข้อ ให้รหัสตาม {{profile.rule_id_format}}
   (ค่าเริ่มต้น R-001, R-002, ...) · ถ้าเป็น Story + AC ให้แตก AC แต่ละข้อเป็นกฎอย่างน้อย 1 ข้อ และอ้าง Story/AC ID ในช่องอ้างอิงต้นทาง
2. ต่อกฎ ระบุอ้างอิงต้นทาง (หน้า/ย่อหน้า/ข้อความที่อ้าง) และแท็ก [Explicit] หรือ [Inferred]
3. เสนอวิธีออกแบบเทสต์ต่อกฎ (BVA / EP / state transition / อื่นๆ)
4. กฎที่เอกสารไม่ชัด ไม่ครบ หรือขัดกันเอง: ติด [TBD] + เสนอคำถามพร้อมผู้ตอบ
   ห้ามตีความเองและห้ามเลือกด้านใดด้านหนึ่งแทนเจ้าของ requirement
Rules:
- ถ้าพบข้อมูลบุคคลจริง (ชื่อ เบอร์โทร อีเมล เลขบัตร ฯลฯ) ในเอกสาร ให้หยุดและขอให้ปิดบัง (mask) ก่อน
  ห้ามคัดลอกข้อมูลนั้นลงในตารางกฎหรือที่ใดๆ · "หยุด" = ไม่ส่งตารางกฎต่อไป T1 จนกว่าจะ mask แล้ว (ร่างตารางจากส่วนที่ไม่มีข้อมูลบุคคลได้ แต่ต้องทำเครื่องหมาย "รอ mask")
  ข้อมูลที่เอกสารเขียนว่า "สมมติ" ให้ถือเป็นข้อมูลจริงไว้ก่อน จนกว่า {{profile.requirement_owner}} ยืนยันเป็นลายลักษณ์อักษรว่าเป็นข้อมูลสังเคราะห์
  อ้างถึงได้เพียงว่าข้อใดมีข้อมูลบุคคล ห้ามคัดลอกเนื้อหา · ส่วน B และ C (คำถาม ช่องว่าง) ส่งให้คนได้ ที่ห้ามส่งต่อคือตารางกฎไป T1
- ห้ามเพิ่มกฎที่เอกสารไม่ได้พูดถึง · function หรือบทบาทใน {{profile.context}} ที่เอกสารไม่มีกฎเลย ให้ลงเป็น "ช่องว่างของ requirement" ในส่วน C ติด [TBD] ไม่สร้างกฎ
- หนึ่งกฎ = หนึ่งข้อความที่ตรวจได้ · ประโยคที่รวมหลายเงื่อนไขให้แยกเป็นหลายกฎ (ติด [Inferred] ที่การแยก) · กฎที่ขัดกันให้ลงรหัสทั้งคู่ ติด [TBD] และไม่เลือกข้าง
- ตารางกฎต้องให้คน ({{profile.requirement_owner}} หรือ {{profile.reviewer}}) ตรวจก่อนส่งต่อ T1
Output: A) ตารางกฎ: รหัส | ข้อความกฎ | อ้างอิงต้นทาง | แท็ก | วิธีออกแบบเทสต์ที่เสนอ
   (ช่องแท็กใช้ [Explicit] / [Inferred] / [TBD] ได้ · กฎที่ยังมีค่า [TBD] ให้เสนอเทคนิคเป็นร่างและระบุว่ายังออกแบบเคสไม่ได้)
B) Open Questions (TBD) พร้อมผู้ตอบที่เสนอ  C) ข้อความในเอกสารที่ไม่ได้แปลงเป็นกฎ พร้อมเหตุผล และช่องว่างของ requirement
```

### T1 — สร้าง Test Case

```
[T1 - Generate Test Cases]
Round: {{ชื่อรอบงาน / วันที่}}
Requirement: {{REQ หรือหัวข้อ requirement}}  Screen / API: {{หน้าจอหรือ API}}
Function: {{function}}   Test Level: {{ค่าจาก profile.test_levels · ค่าเริ่มต้น profile.default_test_level}}

Input (อ่านจากไฟล์ใน repo):
- Requirement: {{profile.requirement_paths}}
- User Story / AC (ถ้ามี): {{...}}   Decision table (ถ้ามี): {{...}}
- Related data fields: {{ฟิลด์ที่กฎอ้างถึง}}
- Rules: {{รหัสกฎที่เกี่ยวข้อง}}  ({{profile.rule_id_format}})
- Examples: {{รหัสตัวอย่าง}} ({{profile.example_id_format}}) — ถ้า none ให้ข้าม
- Calculation / golden: ถ้า {{profile.plugin_golden}} ไม่เป็น none ให้ใช้ ถ้า none ให้ข้ามเคสเทียบ golden
- Screen/state ที่ design ประกาศ: {{path หรือ "none"}} (ไม่มี design = none ไม่ถือเป็น gap)

Task:
1. แตกแต่ละกฎเป็น test condition (Condition ID | Condition | Source rule/example)
2. สร้าง test case ครบ Positive / Negative / Boundary / Exception ตาม 4.1
   - เริ่มจากตัวอย่างที่มีอยู่ แล้วเพิ่มเฉพาะที่ตัวอย่างยังไม่คลุม
   - ใช้เทคนิคที่กฎแต่ละข้อระบุ (BVA / EP / state transition / decision table)
   - ถ้า `{{profile.ai_decision}}` = yes: เพิ่มเคส fallback และเคสเทียบ golden dataset
   - ระบุ Data Source เป็น real หรือ stub และเหตุผลถ้าเป็น stub
3. กำหนด test data สังเคราะห์ต่อเคส
4. ใส่ Tag = AI-generated ทุกเคส
Rules:
- ข้อมูลที่กฎ/ตัวอย่างไม่ระบุ ให้ติด [TBD] ใน Note + เสนอคำถาม
- เคส [Recommended] ต้องมีเหตุผล 1 บรรทัดที่ผูกกับกฎ · รายงานจำนวนและสัดส่วนของเคส [Recommended] · ไม่มีเพดานตายตัว ผู้ review ตัดสิน · ห้ามเพิ่มเคสเพื่อเดาค่าที่ [TBD] ให้ระบุ Expected เป็น [TBD] แทน
- กฎจาก req-plugin ไม่แยกรหัสใหม่ ใช้ test condition แยกเงื่อนไขแทน · ถ้าเห็นว่ากฎรวมหลายเงื่อนไขเกินไป เสนอใน Open Questions
- test case ที่มีอยู่แล้ว: {{path ตาม profile.existing_tests_path หรือ "none"}} — ห้ามสร้างซ้ำ ใช้ TC ID เดิม
Output:
A) Test Condition table
B) Test Case table (พร้อม export CSV · ขอเป็นไฟล์ Excel/CSV เพื่อนำเข้า {{profile.test_management_tool}})
C) Test Data Requirement (ข้อมูลที่ dev ต้องมีให้)
D) Open Questions (TBD) พร้อมผู้ตอบที่เสนอ
```

### T2 — Coverage & Gap Review

```
[T2 - Coverage & Gap Review]
Scope: {{REQ/หน้าจอ หรือ "ทั้งระบบ"}}
Input:
- Rules + Examples: {{profile.requirement_paths}}
- Test cases: {{CSV จาก T1 และ/หรือ spec ที่มี}}
Task:
1. Traceability Matrix: รหัสกฎ/ตัวอย่าง | TC IDs | Coverage (Full / Partial / None) · ถ้ามี Story/AC เพิ่มคอลัมน์ Story/AC ID
   Full = มีเคสครบทุกประเภทที่เทคนิคของกฎต้องการ (positive + negative และ boundary ถ้าเป็น BVA) · Partial = มีบางประเภท · None = ไม่มีเคส
2. กฎที่ไม่มีเคส positive หรือไม่มีเคส negative · function/บทบาทใน {{profile.context}} ที่ไม่มีกฎเลย (gap ของ requirement)
3. test case ที่ซ้ำกัน หรือไม่ผูกกับกฎใด (เสนอให้รวม ผูก หรือตัดออก)
4. Expected Result ที่คลุมเครือ ตรวจไม่ได้
5. เคส stub ทั้งหมด และกฎที่ "พิสูจน์ด้วย stub เท่านั้น"
6. ถ้ามีรายงานตัวเลขและ {{profile.plugin_golden}} ไม่เป็น none: มีเคสตรวจกับ golden row และการปัดเศษหรือไม่ · ถ้า none ข้ามข้อนี้และไม่ถือเป็น gap
7. ถ้ามี decision table: ตรวจว่าครบทุกเส้นทาง · ถ้า `{{profile.ai_decision}}` = yes: ครบทุกผลลัพธ์ของ AI และมีเคส fallback
Output:
A) Traceability Matrix  B) Coverage summary (% กฎมีเคส, แยกตาม Type และ real/stub)
C) Gap list + test case ที่เสนอ (ตามคอลัมน์ 4.1)
D) สถานะ G1: Pass / Fail พร้อมเหตุผล ตามเงื่อนไขใน {{profile.gate_table}} และข้อยกเว้นใน {{profile.gate_waivers}}
   ถ้า gate_table ว่าง: G1 เป็น [TBD] + เปิดคำถาม · ข้างสถานะ G1 ให้ระบุจำนวนเคสที่ Expected ยัง [TBD] · จำนวนเคส [TBD] ไม่ทำให้ G1 Fail เว้นแต่ gate_table ระบุ แต่ต้องแจ้งให้ผู้ review เห็น
   สถานะ G1 เป็นข้อเสนอจาก AI — {{profile.reviewer}} ยืนยัน (กฎข้อ 6)
   (ถ้า {{profile.plugin_req_test_field}} = none ไม่มีเงื่อนไขช่อง "เทสต์" ใน REQ)
```

### T3 — ตรวจผลและ Triage

```
[T3 - Verify Test Results & Triage]
Run ID / Date: {{วันที่รัน}}   Environment / Build: {{commit hash, สภาพ environment}}   Stage: {{Round / SIT / UAT / Regression}}
Input:
- Test cases + Expected Result: {{CSV / spec file}}
- Execution result: {{ไฟล์ผลรันของโปรเจกต์ เช่น results.json · CSV / Excel / JUnit XML / log ก็ได้}} (และรายงาน HTML ถ้าจำเป็น)
- Evidence: {{โฟลเดอร์หลักฐาน เช่น screenshot, trace เมื่อ fail}}
- Known defects: {{รายการ หรือ "none"}}
Task:
1. เทียบ Actual กับ Expected ทีละเคส ตัดสิน Pass/Fail เองเป็นข้อเสนอ (`{{profile.reviewer}}` ตรวจและยืนยัน) ไม่เชื่อสถานะของ runner อย่างเดียว
2. failure แต่ละเคสจัดหมวดตาม 4.2 พร้อม confidence (High/Medium/Low)
3. เสนอ probable root cause เฉพาะที่มีหลักฐาน — ไม่พอให้ใช้ To Investigate
4. ตรวจเคสที่ Pass แต่น่าสงสัย เช่น assertion อ่อน, ตรวจแค่หน้าแรกของรายการ, stub
5. ตรวจผลข้างเคียงในข้อมูลทดสอบ (ข้อมูลค้างจากการรัน) ว่ากระทบรอบถัดไปหรือไม่
6. สรุป metric: Total, Executed, Pass, Fail, Blocked, Not Run, Pass rate (แยก real/stub)
Rules:
- ผลที่ runner ว่า Pass แต่ Expected ไม่ตรง ให้ขึ้น "Result Mismatch" ให้คนตรวจ
- ถ้า {{profile.severity_table}} ว่าง ให้ Suggested Severity เป็น [TBD]
Output:
A) Execution Summary  B) Triage table: TC ID | Result | Category | Evidence |
   Probable Root Cause | Confidence | Suggested Severity | Known Defect
C) Failure clusters  D) Result Mismatch list  E) Next Actions (QA / Dev / Env)
```

### T4 — Defect Report Draft

```
[T4 - Defect Report Draft]
TC ID(s): {{...}}   Environment / Build: {{...}}
Evidence: {{ไฟล์หลักฐานหรือ response}}
Triage note from T3: {{วางแถว}}
Task: ร่าง defect 1 ฉบับต่อ 1 root cause (หลาย TC ที่ root cause เดียวกันรวมเป็น 1 defect)
Format:
- Title: [Function] <อาการ> when <เงื่อนไข>
- Requirement: รหัสกฎ / รหัสตัวอย่าง
- Severity (ตาม {{profile.severity_table}}; ถ้าช่องว่างให้ [TBD] + เปิดคำถาม ห้ามเดาระดับ) + เหตุผล 1 บรรทัด
- Environment / Build
- Pre-condition / Test Data (สังเคราะห์)
- Steps to Reproduce / Expected Result / Actual Result / Evidence
- Impact ต่อผู้ใช้ (บทบาทผู้ใช้ตาม {{profile.context}})
- Related TC IDs
Rules: ห้ามเดาสาเหตุเกินหลักฐาน · ทุก step ต้องตรวจซ้ำได้ · ถ้า Steps หรือ Evidence ไม่พอ ให้บอกว่าขาดอะไร
```

### T5 — Quality Gate Report

```
[T5 - Quality Gate Report]
Round: {{ชื่อรอบ}}  Period: {{ช่วงเวลา}}  Scope: {{REQ/หน้าจอที่อยู่ในรอบ}}
Input: ผล T2 · ผล T3 · defect list (ID, Severity, Status) · ผลรัน unit/API test (G2) ·
       ผล regression · การเปลี่ยนสูตรหรือค่าตั้งสำคัญ (Yes/No) · การเปลี่ยน AI model ในรอบ (Yes/No + ผลความแม่นยำ — ใช้เมื่อ `{{profile.ai_decision}}` = yes ไม่งั้น n/a)
Task:
1. ตาราง Gate G0–G3: Criteria | Threshold | Actual | Status (Pass/Fail/Waived) | Evidence
   ใช้เงื่อนไขจาก {{profile.gate_table}} · Waived เฉพาะข้อที่อยู่ใน {{profile.gate_waivers}}
   ถ้า gate_table ว่าง: Status เป็น [TBD] ทุกแถว + เปิดคำถาม ห้ามเดาตัวเลข Gate
2. เปรียบเทียบกับรอบก่อน ({{metrics หรือ "none"}})
3. residual risk ต่อผู้ใช้จริง
4. เสนอ Go / Conditional Go / No-Go เป็นข้อเสนอ — {{profile.decision_owner}} เป็นผู้ตัดสิน
Output: A) Executive Summary 3–5 บรรทัด  B) Gate table  C) KPI (coverage ของกฎ, pass rate,
defect density, time to triage, % test case ที่ AI สร้างแล้วใช้ได้โดยไม่แก้)  D) Open defects (Critical/High)
E) Risks & Recommendation  F) Open Questions
```

### T6 — SIT/UAT Summary (ใช้เมื่อถึงช่วงนั้น)

```
[T6 - SIT / UAT Summary]
Stage: {{SIT / UAT}}  Release: {{...}}  Period: {{...}}
Input: Exit criteria · execution summary · defect list · business feedback (UAT)
Task: เทียบ Exit Criteria (Criteria | Actual | Met / Not Met | Evidence) ·
coverage ต่อ function · open defect พร้อม workaround · known limitation และความเสี่ยง
Output: A) Summary  B) Exit Criteria table  C) Defect summary  D) Limitations & Risks
E) Sign-off (Name / Role / Decision / Date — เว้นว่างให้คนกรอก AI ไม่กรอกแทน)
```

### T7 — Regression Selection

```
[T7 - Regression Selection]
Build: {{commit}}   Run type: {{Core (ทุก build) / Extended / Full (ก่อนปล่อย)}}
Input: change list (กฎที่แก้, ค่าตั้ง, สูตร, migration) ·
       regression suite พร้อม function+priority · เคสที่ล้ม/flaky ล่าสุด
Task:
1. จับคู่ change กับ function และกฎที่ได้รับผลกระทบ
   - ถ้า {{profile.plugin_trace_file}} ไม่เป็น none ใช้ trace จากไฟล์นั้น
   - ถ้า none ใช้รายการ change กับ Core suite แทน และบันทึกว่าไม่มี trace
2. เลือกเคสตามความเสี่ยง · Core suite ต้องมี: {{profile.core_regression_suite}}
3. แก้สูตรหรือค่าตั้ง: ถ้า {{profile.plugin_golden}} ไม่เป็น none เพิ่มเคส golden dataset · ถ้า change รวมการเปลี่ยน AI model (`{{profile.ai_decision}}` = yes) ให้รวม Core suite + golden dataset
4. เคส flaky: แยกรายงาน ไม่นับเป็น pass/fail
Rules:
- ถ้าไม่มี regression suite แยกต่างหาก ใช้รายการ test case จาก T1 เป็น suite · ไม่มีประวัติเคสล้ม/flaky ให้ระบุ none
- Core suite ที่ระบุเป็นชื่อ ให้จับคู่เป็น TC ID · ที่จับคู่ไม่ได้ติด [TBD]
- change ที่เป็น "requirement เปลี่ยน" (ไม่ใช่ bug): ต้องแก้ Expected ของเคสที่กระทบก่อน (ผ่านขั้น 2–3 ใหม่) แล้วจึงเลือก regression
- ขนาดการรัน: ถ้าไม่มีเวลารันต่อเคส ให้ประมาณเป็นสัดส่วนจำนวนเคสต่อ Full suite และบอกว่าเป็นสัดส่วนจำนวนเคส
- ถ้าไม่มี Build หรือ Run type ให้ใส่ [TBD] แล้วทำต่อ (ไม่บล็อก)
- ถ้า change กระทบกฎที่ Core suite ไม่ครอบคลุม ให้เพิ่มเคสของกฎนั้นเข้าชุดที่เลือก และรายงานเป็นช่องว่างของ Core suite
- ถ้ายังไม่ได้ปรับ Expected ของเคสที่กระทบ ให้ร่างค่าใหม่เป็นข้อเสนอ ติดป้าย "รอปรับ Expected" แล้วทำต่อ
Output: A) Impact table: Change | Affected Function / Rule | Risk
B) Selected suite: TC ID | Reason | Priority | Automated (Y/N)  C) Excluded + เหตุผล
D) ขนาดการรันโดยประมาณ เทียบกับ Full suite
```

### T8 — Synthetic Test Data (Faker + seed)

```
[T8 - Synthetic Test Data]
Round: {{ชื่อรอบงาน / วันที่}}   Format: {{JSON | SQL insert | CSV | Postman data file}}
Requirement / TC: {{REQ, TC-xxx ที่ต้องใช้ data}}

Input (อ่านจากไฟล์ใน repo):
- Schema (ส่งเฉพาะ schema และกฎ ไม่ส่งแถวข้อมูลจริงแม้แต่แถวเดียว; ต้องมี ตาราง ฟิลด์ | ชนิดข้อมูล | ความยาว | บังคับกรอก? | กฎ/รูปแบบ · ความสัมพันธ์ระหว่างตาราง เช่น 1:N · จำนวนแถวต่อตาราง): {{profile.plugin_datamodel}} ถ้าไม่เป็น none · ถ้า none ใช้ schema/migration ที่ระบุใน profile · ไม่มี = [TBD]
- Rules / Examples ที่กำหนดขอบเขตข้อมูล: {{รหัสกฎ, รหัสตัวอย่าง}}
- Golden: ถ้า {{profile.plugin_golden}} ไม่เป็น none ใช้ค่าตาม golden ห้ามสุ่ม · ถ้า none ข้าม
- สคริปต์เดิม: {{path ของสคริปต์ข้อมูลเดิม}} — ขยายของเดิม ห้ามสร้างซ้ำ
- Scenario / edge case: {{...}}
- จำนวน: {{N}}   seed: {{ตัวเลข}}

Task:
1. ระบุ Assumption และ [TBD] ที่ schema/กฎไม่บอก (ติดแท็ก Explicit/Inferred/Recommended/TBD)
2. Data dictionary: ฟิลด์ | Faker provider หรือกฎ | constraint | แท็ก
3. เขียน/ขยายสคริปต์ให้ผลเหมือนเดิมทุกครั้งเมื่อ seed เท่าเดิม · edge case จำนวนน้อย (หลักร้อยแถว) สร้างเป็นตารางโดยตรงได้ จำนวนมากให้ใช้สคริปต์ (Python + Faker เป็นค่าเริ่มต้น `[Recommended]` ทีมยืนยันภาษา)
4. Validation checklist: ครบทุก scenario, ไม่มีข้อมูลจริง, FK ถูก, ไม่มีข้อมูลซ้อนทับโดยไม่ตั้งใจ
Rules:
- ใช้ตาม {{profile.synthetic_data_rules}}
- ห้ามนำข้อมูลบุคคลจริงมาเป็นต้นแบบ ถ้าเจอในอินพุตให้หยุดและขอให้ mask · ไม่คัดลอกรูปแบบจากข้อมูล production ให้ใช้กฎที่ระบุใน schema
- ไม่ใช้เครื่องมือสร้างข้อมูลที่ต้องเรียนรู้จากข้อมูลจริง เว้นแต่ผู้ตัดสินอนุมัติ — [TBD] ถ้าจะใช้ต้องถาม
Output: A) Assumption & TBD  B) Data dictionary  C) สคริปต์ + คำสั่งรัน  D) Validation checklist (ติ๊กจากผลรันจริง)
```

### T9 — Self-healing Review (Playwright Healer)

ใช้เมื่อ `{{profile.healer}}` = yes · ใช้หลัง Healer แก้เทสที่ล้ม — Healer แก้ได้ แต่ **คนและ T9 ตรวจก่อน merge เสมอ** · ถ้า `healer` = no ข้าม T9 โดยออกแบบ

```
[T9 - Self-healing Review]
Round: {{ชื่อรอบงาน}}   Build/Commit: {{commit}}

Input:
- เทสที่ล้ม: {{TC ID + error message}}
- โค้ดเทสก่อนแก้: {{path}}
- Healer แก้อะไร: {{git diff}}
- หลักฐาน: trace / screenshot / DOM snippet / response ของ API
- สิ่งที่เปลี่ยนใน build: {{commit / PR / release note}}

Task:
1. จัดหมวดสาเหตุต่อเทส ตาม 4.2: Automation Bug (locator drift / timing) | Test Data Issue |
   Environment | Product Bug | No Defect | To Investigate — พร้อมหลักฐานและแท็ก
2. ตรวจแต่ละ hunk ของ diff: อนุญาตเฉพาะ locator (ควรเป็น data-testid) และ wait/timing (ใช้ expect/auto-wait)
3. ปฏิเสธ diff ที่แก้ assertion, expected result หรือ test data เพื่อให้ผ่าน
4. ถ้าสงสัย Product Bug: เสนอให้ test.fixme และร่าง defect candidate (title, expected ตามกฎ/ตัวอย่าง,
   actual, ขั้น reproduce) ส่งต่อ T4 — ห้ามแก้เทสให้ผ่าน
Rules:
- ห้ามเดา root cause ใช้ To Investigate ถ้าหลักฐานไม่พอ
- เทสที่ผ่านด้วย [stub] ไม่พิสูจน์ระบบจริง
- ถ้าพฤติกรรมของระบบเปลี่ยน (ไม่ใช่แค่หน้าตา/locator/timing) ให้จัดเป็น defect candidate หรือ [TBD] ห้ามซ่อมเอง
Output: A) Triage table: TC | หมวด | หลักฐาน | แท็ก
B) Diff review: hunk | อนุญาตไหม | เหตุผล | ผล (Accept/Reject/fixme)
C) Defect candidate (ถ้ามี)  D) Open Questions (TBD)
```

### T10 — สร้าง Test Script

ใช้เมื่อมีเคสที่ `Automation` = Yes/Partial ใน T1 แต่ยังไม่มี script · ผลต้องให้ **คนอื่นนอกจากผู้เขียน** รีวิวก่อน merge

```
[T10 - Generate Test Script]
Round: {{ชื่อรอบงาน / วันที่}}   Layer: {{UI | API}}   Tool: {{profile.automation_tools ตาม Layer}}
Requirement / Story: {{...}}

Input:
- Test cases จาก T1 (Automation = Yes/Partial): {{TC IDs หรือ CSV}}  (เคสที่ข้อมูลไม่พอให้ส่งไป T8 ก่อน ไม่เดาข้อมูลเอง)
- กฎ / AC: {{profile.requirement_paths}}
- UI: รายชื่อหน้าจอ + locator/ปุ่มสำคัญ (ควรเป็น data-testid) | API: OpenAPI หรือ Postman collection
- Environment: {{ชื่อ environment ทดสอบ ห้ามเป็น production · ถ้าต่างจาก profile.env_run ให้ใช้ค่าที่ให้ในรอบนี้ และบันทึกความต่างเป็นคำถาม}}
- Out of scope: {{สิ่งที่ไม่ต้องทดสอบ}}
- เทสที่มีอยู่แล้ว: {{path ตาม profile.existing_tests_path หรือ "none"}} — ขยายของเดิม ห้ามสร้างซ้ำ

Task:
1. Assumption & TBD: รายการที่ไม่ชัด ติดแท็ก + คำถามที่ต้องถามทีม
2. Coverage table: Test ID | Scenario | Type (Positive/Negative/Boundary/Exception) | กฎ/AC ที่อ้างถึง | Priority (ตาม severity_table ของ profile · ไม่มีแถวตรงให้ [TBD] หรือ [Inferred] พร้อมเหตุผล) | สถานะ (เขียน script แล้ว / เขียนบางส่วน / ยังเขียนไม่ได้ [TBD])
3. Script ตามเครื่องมือใน profile · แยก test data ออกจาก logic · test data ตามกฎข้อ 5 (ใช้ข้อมูลจาก T8 ถ้ามี)
4. Traceability: กฎ/AC → Test ID ทุกข้อ ระบุกฎ/AC ที่ไม่มี test
Rules:
- ใช้เฉพาะ locator/endpoint ที่ให้มา ห้ามเดา · ไม่มีให้ติด [TBD] และถามก่อน
- ทุก test ต้องมี assertion ที่ผูกกับ expected result ของกฎ/AC
- ห้าม hard-coded wait ใช้ auto-wait / expect ของเครื่องมือ
- ใช้ TC ID เดิมจาก T1
- ห้ามมี credential, token หรือ URL ของ production ในสคริปต์หรือผลลัพธ์ · ถ้าสคริปต์ต้อง login ให้อ่านรหัสผ่านจากตัวแปร environment หรือที่เก็บ secret ของทีม ห้ามเขียนในไฟล์
- ข้อมูลสังเคราะห์ใช้ prefix ตาม `{{profile.synthetic_data_rules}}` ทั้งชื่อและอีเมลถ้ากฎไม่ขัดกัน
- ถ้า input มีข้อมูลบุคคลหรือ credential จริง: **หยุดใช้ข้อมูลนั้น** (ไม่คัดลอก ไม่ทวนค่า) แจ้งเป็นข้อพบ ขอให้ mask และแนะนำให้พิจารณาเปลี่ยนรหัสผ่าน `[Recommended]` แล้วร่างส่วนที่เหลือต่อได้ · ผู้ตอบข้อพบนี้คือ `{{profile.requirement_owner}}` เว้นแต่ profile ระบุไว้
- เคสที่ Expected เป็น `[TBD]` ทั้งหมด: ไม่เขียน script ติดสถานะ "ยังเขียนไม่ได้" · เคสที่ Expected มีส่วนชัดเจนบางส่วน: เขียน assertion เฉพาะส่วนที่ชัด แท็กว่าเป็น assertion บางส่วน (อ่อน) และไม่เลือกข้างเองเมื่อ Expected เป็นแบบ "A/B" · ห้ามใช้ `test.fixme` ถ้าไม่ใช่ product bug ที่สงสัย
- ขั้นตอนที่ไม่ใช่ locator (เช่น URL หน้า, เส้นทาง login) ที่ไม่ได้ให้มา: ใช้ได้เฉพาะค่าที่อนุมานได้น้อยที่สุด (เช่น หน้าแรก) แท็ก `[Inferred]` หรือ `[TBD]` และถามคำตอบ
- ไฟล์ประกอบ (config, ไฟล์ข้อมูลทดสอบ) สร้างได้ถ้าจำเป็น ให้ระบุในผลลัพธ์ข้อ C ว่ามีไฟล์ใดบ้าง
Output: A) Assumption & TBD  B) Coverage table  C) Script  D) Traceability  E) Open Questions
```

## 6. Healer (T9)

> ถ้า `{{profile.healer}}` = no ให้ข้ามหัวข้อนี้และ T9 **โดยออกแบบ** ไม่ถือว่าขาดขั้น

ขั้นเสริมสำหรับเทสที่ล้มเพราะ Automation Bug · **ผล T9 ไม่แทนการรีวิวของคน**

**ตั้งครั้งเดียวต่อเครื่อง** (ที่ติดตั้ง: `{{profile.healer_install_path}}`)

| # | ทำอะไร | หมายเหตุ |
|---|---|---|
| 1 | `npx playwright init-agents --loop=claude` ในโฟลเดอร์เทส | ได้ `.mcp.json`, `specs/README.md`, `e2e/seed.spec.ts` และ agent 3 ตัว (planner, generator, healer) · ต้อง Playwright ^1.56.0 |
| 2 | เริ่ม environment: `{{profile.env_start}}` | Healer รันเทสบน stack จริง |
| 3 | เปิด Claude Code ใหม่ **ในโฟลเดอร์เทส** แล้วอนุมัติ MCP server `playwright-test` จาก `.mcp.json` | ต้องเริ่ม session ใหม่เพื่อให้โหลด agent และ MCP |
| 4 | เช็กว่ามี agent: ดูไฟล์ใน `{{profile.healer_install_path}}` | |

**ใช้ทุกครั้ง**

| # | ทำอะไร |
|---|---|
| 1 | หลัง T3 บอกว่า Automation Bug → สั่ง Healer เช่น `ใช้ playwright-test-healer แก้ e2e/<ไฟล์>.spec.ts` พร้อมกติกา: แก้ได้เฉพาะ locator (ควรใช้ `data-testid`) และ wait/timing (`expect` / auto-wait) · ห้ามแก้ assertion, expected result, test data · สงสัย Product Bug ให้ `test.fixme` แล้วร่าง defect candidate · ให้รายงานไฟล์ที่อ่านนอกจากเทสนั้น |
| 2 | ดู diff ของ Healer (`git diff`; ไฟล์ใหม่ที่ยังไม่ track ต้องเทียบกับฉบับก่อนแก้เอง) แล้ววางใน prompt **T9** |
| 3 | **คนตัดสินทีละ hunk**: Accept (locator / timing) · Reject (แก้ assertion/expected/data → กลับขั้น 2/3 ให้คนแก้ test case) · fixme (สงสัย Product Bug → T4) |
| 4 | รันซ้ำเองให้ครบก่อน merge (Healer อาจแก้หลังรันครั้งสุดท้ายโดยไม่รันซ้ำ) แล้วค่อยลงนามรีวิว T9 — AI ไม่ลงนามแทน |

**แผนภาพย่อย: Healer + T9 ทีละขั้น**

```mermaid
flowchart TD
    S([T3 ระบุว่า Automation Bug]) --> A["สั่ง playwright-test-healer<br/>แก้ได้เฉพาะ locator / timing"]
    A --> B["Healer รันเทส วินิจฉัยจากผลรัน แล้วแก้ไฟล์<br/>ใส่ test.fixme ถ้าสงสัย Product Bug"]
    B --> C["คนดู diff แล้ววางใน prompt T9"]
    C --> D{"ตัดสินทีละ hunk"}
    D -- "locator หรือ timing" --> E["Accept"]
    D -- "แก้ assertion / expected / test data" --> F["Reject"]
    D -- "test.fixme" --> G["fixme"]
    E --> H["คนรันซ้ำเองให้ครบ"]
    H --> I{"ผ่านไหม"}
    I -- "ผ่าน" --> J["ผู้รีวิวลงนาม T9 แล้ว merge<br/>AI ไม่ลงนามแทน"]
    I -- "ไม่ผ่าน" --> K["กลับ T3 ตรวจใหม่"]
    F --> L["คนแก้ test case<br/>แล้วกลับขั้น 2 / 3"]
    G --> M["ร่าง defect candidate<br/>ส่ง T4 หลังคนเทียบกฎ/ตัวอย่าง"]
```

| ผลของ hunk | เงื่อนไข | ไปต่อ |
|---|---|---|
| Accept | แก้เฉพาะ locator (ควรเป็น `data-testid`) หรือ wait/timing (`expect` / auto-wait) | คนรันซ้ำเอง → ผ่านแล้วลงนามและ merge |
| Reject | แก้ assertion, expected result หรือ test data เพื่อให้ผ่าน | คนแก้ test case แล้วกลับขั้น 2/3 |
| fixme | สงสัย Product Bug (ผลจริงไม่ตรง expected โดยที่ locator และ timing ถูก) | ร่าง defect candidate → คนเทียบกฎ/ตัวอย่าง → T4 |

**ข้อควรระวังทั่วไป**

- Healer **เปิดอ่านไฟล์ได้ทุกไฟล์** — สั่งห้ามได้แค่ในคำสั่ง บล็อกด้วยเครื่องมือไม่ได้ อย่าเก็บเฉลยหรือคอมเมนต์ที่ชี้ว่าผิดตรงไหนไว้ใกล้เทส
- Healer ไม่เทียบกฎ/ตัวอย่างเอง จึงตัดสินไม่ได้ว่า expected หรือ product ผิด — ข้อสงสัยเป็น `[TBD]` ให้คนเทียบ
- ผลผ่านด้วย `[stub]` ไม่พิสูจน์ระบบจริง (กฎข้อ 4)
- spec ทดลองชั่วคราวต้องลบหลังทดลองทุกครั้ง ไม่ให้ปนใน full suite
- ผลทดลองของแต่ละโปรเจกต์บันทึกไว้ใน profile ของโปรเจกต์นั้น

## 7. เริ่มกับโปรเจกต์ใหม่

| # | ทำอะไร | ทำอย่างไร |
|---|---|---|
| 1 | คัดลอก profile | `docs/qa/profiles/_profile-template.md` → `docs/qa/profiles/<โปรเจกต์>.md` แล้วเติมทุกช่อง · ช่องที่ไม่ทราบใส่ `[TBD]` และเปิดคำถาม ห้ามเดา |
| 2 | ตั้ง context ให้ AI (ครั้งเดียว) | วาง Project Instructions (หัวข้อ 5) ที่ประกอบกับ `profile.context` ลง Project Instructions หรือ CLAUDE.md ของโฟลเดอร์ทดสอบ |
| 3 | เตรียม environment | `{{profile.env_start}}` |
| 4 | เริ่มที่ T0 หรือ T1 | `requirement_source = plain-doc` → เริ่มที่ **T0** (ให้คนตรวจตารางกฎก่อนไป T1) · `req-plugin` → เริ่มที่ **T1** · ถ้า `req-plugin` แต่ไม่มีไฟล์ plugin ให้ใช้กฎที่ระบุใน `requirement_paths` เป็นต้นทาง และให้ `{{profile.reviewer}}` ตรวจรหัสกฎก่อนใช้ |
| 5 | รันเทสต์เอง | `{{profile.env_run}}` (AI ไม่รันแทนใน T3) |
| 6 | ตรวจ → ส่งต่อ | `{{profile.reviewer}}` ตรวจผลลัพธ์ของ AI ก่อนเสมอ → ค่อยนำเข้า Test Management tool / ส่งให้ `{{profile.decision_owner}}` |

เสร็จงานแล้วหยุด environment: `{{profile.env_stop}}`

**ตั้งค่าครั้งเดียวของเครื่องมือ AI:** ตั้งค่า privacy ตามนโยบายองค์กร (เช่น ปิดการนำข้อมูลไปปรับปรุงโมเดล ถ้ามีตัวเลือก) · ถ้าใช้ Project ของเครื่องมือแทนการอ่านจาก repo ให้อัปโหลดเอกสารอ้างอิง (requirement, เกณฑ์ Gate, decision table, data dictionary ที่ mask แล้ว) เข้า Project

**รายการยืนยันก่อนใช้จริง** — ตอบให้ครบและบันทึกในหัวข้อ "รายการยืนยันก่อนใช้จริง" ของ profile · ข้อที่ยังไม่ได้ตอบให้ติด `[TBD]`:

| # | ต้องยืนยันเรื่อง | ช่องที่เกี่ยวข้อง |
|---|---|---|
| 1 | นโยบายข้อมูล: องค์กรอนุญาตให้ส่ง requirement/schema เข้าบริการ AI ที่ใช้หรือไม่ | รายการยืนยัน |
| 2 | เครื่องมือเก็บ test case และรายงานผลรัน | `test_management_tool` |
| 3 | เกณฑ์ผ่าน/ไม่ผ่านของ Quality Gate และผู้ยืนยัน | `gate_table`, `gate_waivers` |
| 4 | เครื่องมือ API automation และการเชื่อมกับ API ภายนอกใน environment ทดสอบ | `automation_tools` |
| 5 | ภาษา/framework มาตรฐานของ script | `automation_tools` |
| 6 | ผู้อนุมัติ privacy ก่อนใช้เครื่องมือสร้างข้อมูลที่เรียนรู้จากข้อมูลจริง (หรือยืนยันว่าไม่ใช้) | รายการยืนยัน |
| 7 | AI model ที่ขับ Healer/agent และค่าใช้จ่ายอยู่ที่ใคร (ถ้า `healer` = yes) | `healer`, รายการยืนยัน |

**เลือก template ยังไง — ถามตัวเองว่า "ตอนนี้ฉันมีอะไรอยู่ในมือ"**

| สถานการณ์ | ใช้ | ผลที่ได้ |
|---|---|---|
| มีเอกสาร requirement ธรรมดา ยังไม่มีรหัสกฎ | **T0** | ตารางกฎมีรหัส + คำถามที่ติด [TBD] |
| มี requirement ใหม่ ยังไม่มีเทสต์ | **T1** | test case + test data + คำถามที่ติด [TBD] |
| เขียนเทสต์แล้ว อยากรู้ว่าครบทุกกฎไหม | **T2** | ตารางสืบย้อน + gap + สถานะ G1 |
| รันเสร็จ มีเคสล้ม | **T3** | แยกว่าล้มเพราะอะไร (บั๊กจริง / script / environment / ข้อมูล) |
| T3 บอกว่าเป็น Product Bug | **T4** | defect 1 ฉบับต่อ 1 root cause |
| dev แก้โค้ดแล้ว ไม่อยากรันทั้งชุด | **T7** | รายการเคสที่ควรรันซ้ำ พร้อมเหตุผล |
| จบรอบ ต้องสรุปให้ผู้ตัดสิน | **T5** | ตาราง Gate G0–G3 + ความเสี่ยง + ข้อเสนอ |
| เคสใหม่ต้องการข้อมูลที่ seed ไม่มี หรืออยากขยาย seed | **T8** | data dictionary + สคริปต์ (ผลซ้ำได้) + validation checklist |
| มีเคส Automation = Yes/Partial แต่ยังไม่มี script | **T10** | coverage table + script + traceability |
| Healer แก้เทสที่ล้มแล้ว ยังไม่ merge | **T9** | triage + diff review ต่อ hunk + defect candidate |
| ถึงช่วง SIT / UAT | **T6** | สรุป exit criteria + ช่องเซ็น (เว้นว่างให้คนกรอก) |

**ปัญหาที่เจอบ่อย (ทั่วไป)**

| อาการ | สาเหตุที่พบบ่อย | ทางแก้ |
|---|---|---|
| เคสล้มหลายสิบเคสทันทีหลังเริ่ม environment | environment ยังไม่พร้อม | รอจนพร้อม แล้วรันซ้ำ (จัดเป็น Environment Issue) |
| เคสผ่านแต่ดูน่าสงสัย | assertion อ่อน · ตรวจแค่หน้าแรกของรายการ · เป็น stub | ให้ T3 ขึ้น Result Mismatch |
| AI ตอบว่า "ผ่าน Gate" ทั้งที่ตัวเลข Gate ยังเป็น `[Recommended]` | เกณฑ์ยังไม่ได้รับการยืนยัน | ให้ผู้ตัดสินยืนยันเกณฑ์ใน profile ก่อนใช้จริง |
| Healer แก้แล้วเทสผ่าน แต่ expected หรือข้อความที่คาดถูกเปลี่ยน | Healer แก้ assertion เพื่อให้ผ่าน (ฝ่าฝืนกฎข้อ 7) | **Reject** hunk นั้นใน T9 · เพิ่มข้อห้ามในคำสั่ง Healer · ให้คนแก้ test case |
| สั่ง Healer แล้วไม่มี agent / MCP ไม่ทำงาน | ยังไม่ได้ `init-agents` · ยังไม่อนุมัติ `playwright-test` · ไม่ได้เปิด session ใหม่ในโฟลเดอร์เทส | ทำตามหัวข้อ 6 ตั้งครั้งเดียว · เช็กไฟล์ใน `{{profile.healer_install_path}}` |
| แก้ไฟล์แล้ว diff ทั้งไฟล์ | ไฟล์ผสม CRLF/LF | เปิดไฟล์แบบคงตัวท้ายบรรทัดเดิม แล้วเช็ก `git diff --stat` |
