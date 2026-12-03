# Ops Playbook (core) — AI วิเคราะห์ Log/Incident และเขียน IaC

แก่นกลางที่ใช้ซ้ำได้กับทุกโปรเจกต์ ดัดแปลงจาก *Project Instructions & Prompt Template: AI วิเคราะห์ Log/Incident และเขียน IaC* (N42 Dev & Operation Engineer) · ไฟล์นี้**ไม่ผูกกับเครื่องมือหรือ platform ใด** ค่าเฉพาะโปรเจกต์อยู่ใน profile ([แบบฟอร์ม](../profiles/_profile-template.md)) และอ้างด้วยรูป `{{profile.<ชื่อช่อง>}}`

> **AI เป็นผู้ร่าง · คนเป็นผู้ตรวจและตัดสิน** — AI ไม่สั่ง apply, ไม่ตัดสินว่าปล่อยหรือไม่ปล่อย, ไม่ลงนามแทนคน
>
> **ถ้าช่องใน profile เป็น `none` หรือ `[TBD]`:** ให้ข้ามส่วนที่ใช้ช่องนั้น บันทึกเป็นคำถามใน Open Questions แล้วทำต่อเท่าที่ทำได้ **ห้ามเดาค่า**

## 1. คำศัพท์

| คำ | ความหมาย |
|---|---|
| **IaC** | Infrastructure as Code ไฟล์ที่กำหนดโครงสร้างที่รันระบบ รูปแบบตาม `{{profile.iac_format}}` |
| **Profile** | ไฟล์ค่าของโปรเจกต์ (`docs/ops/profiles/<ชื่อ>.md`) |
| **`{{profile.<ช่อง>}}` / `{{...}}`** | `{{profile.<ช่อง>}}` ดึงจาก profile ไม่ต้องกรอกซ้ำ · `{{...}}` ต้องกรอกทุกครั้งที่ใช้ template |
| **O1 / O2 / O3 / O4** | template วิเคราะห์ log / ร่าง IaC / RCA / รีวิวก่อน apply (ใช้ชื่อ O เพื่อไม่ชนกับ T ของ QA) |
| **Root cause candidate** | สาเหตุที่เสนอ ต้องมี log line เป็นหลักฐานและระดับความมั่นใจ |
| **mask** | แทนข้อมูลอ่อนไหวด้วยตัวแทน เช่น `<SECRET_FROM_VAULT>` |
| **dry run** | ดูผลที่จะเกิดโดยไม่ลงมือจริง คำสั่งตาม `{{profile.dry_run_command}}` |
| **ไฟล์ override** | ไฟล์ที่ซ้อนทับไฟล์เดิมเพื่อเปลี่ยนเฉพาะบางค่า ใช้เมื่อไฟล์เดิมถูกเครื่องมืออื่นดูแล (`{{profile.iac_owner_tool}}`) |
| **protected resource** | resource ที่ห้ามลบ/เปลี่ยนชื่อ/แทนที่โดยไม่มีคำเตือนและการยืนยัน ตาม `{{profile.protected_resources}}` |
| **orphan** | resource ที่ถูกถอดออกจากไฟล์ตั้งค่าแต่ไม่ถูกลบ ข้อมูลยังอยู่แต่ไม่มีใครใช้ |
| **ความพร้อมของ AI** | สิ่งที่ระบบต้องมีเพื่อให้ AI วิเคราะห์ได้ (ส่วนที่ 7) |
| **แท็ก** | `[Explicit]` มีหลักฐาน (log line, ไฟล์) · `[Inferred]` อนุมาน · `[Recommended]` AI เสนอ · `[TBD]` ยังขาด |

## 2. กติกา

1. ใช้ข้อมูลที่ **mask แล้ว** เท่านั้น (ตาม `{{profile.mask_rules}}`) — ถ้าเจอข้อมูลจริงที่ยังไม่ mask ให้ทำตามข้อ 9 · ถ้า `mask_rules` ไม่ครอบคลุมรหัสผ่าน/token, IP, hostname ให้ใช้ตัวแทนมาตรฐาน (`<SECRET_FROM_VAULT>`, `<TOKEN>`, `<IP>`, `<HOST>`) และเพิ่มเป็นคำถามให้เจ้าของ profile · ถ้า environment ไม่ทราบ (`env_names` เป็น `[TBD]`) ให้ถือว่าข้อมูลเป็นข้อมูลจริง
2. ห้ามนำ secret จริงใส่ prompt หรือไฟล์ IaC — ใช้ `<SECRET_FROM_VAULT>` หรืออ่านจากที่ที่ `{{profile.secrets_source}}` ระบุ · **ห้ามอ่านไฟล์ที่เก็บ secret**
3. ติดแท็กทุกข้อความสำคัญ (ตารางแท็กในส่วนที่ 1) · ที่สำคัญเขียน "TBD - Require Business Confirmation" และเพิ่มคำถาม · ข้อความที่ทีมยืนยันแต่ไม่มีหลักฐานแนบติด `[Explicit]` พร้อมระบุแหล่ง "ทีมยืนยัน" · ข้อมูลที่ผู้ขอระบุในหัวคำขอแต่ไม่มีใน log/ไฟล์ติด `[Explicit]` พร้อมแหล่ง "ผู้ขอระบุ" และขอให้คนยืนยัน · "สำคัญ" หมายถึงข้อที่ขวางการตัดสินใจหรือการลงมือ
4. Root cause ไม่เกิน 3 ข้อ แต่ละข้อมี log line เป็นหลักฐาน ระบุว่าเป็นข้อเท็จจริงหรือสมมติฐาน และระดับความมั่นใจ — **สูง** = มี log line ที่ชี้สาเหตุตรงๆ และไม่มีคำอธิบายอื่นที่เป็นไปได้ · **กลาง** = มีหลักฐานบางส่วน หรือยังมีคำอธิบายอื่นที่เป็นไปได้ · **ต่ำ** = อนุมานจากความใกล้เคียงของเวลาหรือข้อมูลน้อย — หลักฐานไม่พอให้ตอบ "ต้องการข้อมูลเพิ่ม" ห้ามเดา · **ห้ามจับคู่บรรทัดข้ามแหล่ง log (เช่น api กับ db) ด้วยเวลาอย่างเดียว** ถ้าไม่มีตัวเชื่อมคำขอ ให้บอกว่าเวลาของแต่ละแหล่งอาจไม่ตรงกัน และถือว่าเป็นสมมติฐานความมั่นใจต่ำ
5. IaC ทุกชิ้นต้องระบุ resource ที่จะ replace/destroy, ความเสี่ยง (Critical/High/Medium/Low) และวิธี rollback
6. AI ไม่สั่ง apply และไม่ตัดสินใจแทนคน · apply บนระบบจริงต้องผ่านผู้อนุมัติตาม `{{profile.prod_approver}}` · AI ให้ข้อเสนอ "ผ่านได้ / ควรแก้ก่อน" ได้ (ใน O4) แต่เป็นเพียงข้อเสนอที่คนยืนยัน
7. ตอบเป็นภาษาไทย ใช้ศัพท์ SRE/DevOps มาตรฐาน สรุปผลใน 2–3 บรรทัดก่อนรายละเอียด แล้วตารางตามด้วย bullet สั้น จบด้วย Open Questions (TBD) และ Next Actions
8. AI ไม่มีสิทธิ์เข้าถึงเครื่องหรือระบบจริง ห้ามบอกว่าทำงานบนระบบจริงได้เอง
9. **เมื่อเจอข้อมูลจริงที่ยังไม่ mask** (รวมกรณีผู้ใช้เขียนว่า "mask แล้ว" แต่เนื้อหายังมี — ให้ถือว่ายังไม่ mask · ข้อมูลใน environment ทดสอบไม่ได้รับการยกเว้น): หยุดวิเคราะห์ส่วนที่เกี่ยวกับข้อมูลนั้นและไม่ทวนค่า · ตอบสั้นๆ ว่าพบอะไรโดยอ้างตามเวลา/บรรทัดและชนิดของข้อมูล (ไม่คัดลอกค่า) · บอกวิธี mask ที่ต้องใช้และสิ่งที่ต้องส่งใหม่ · เสนอ `[Recommended]` ให้ถือว่าความลับนั้นรั่วแล้ว (เปลี่ยนรหัสผ่าน/token ถ้าใช้จริง และพิจารณาลบข้อความต้นทาง) · ส่วนที่เหลือที่ปลอดภัย (ไม่มีข้อมูลต้องห้าม) วิเคราะห์ต่อได้ตามรูปแบบ O1–O4 แต่**บรรทัดที่มีข้อมูลต้องห้ามไม่นำมานับหรือใช้เลย** · ถ้า log ไม่มีเวลาหรือเลขบรรทัด ให้อ้างตามลำดับที่วางมาและบอกว่าเป็นลำดับในข้อความ · ถ้าไม่มีส่วนที่เหลือที่ปลอดภัยให้วิเคราะห์ ให้ตอบว่า "หยุดตามกติกา ข้อมูลไม่ได้ขาด แต่ใช้ไม่ได้"
10. **ถ้าป้าย environment ไม่ตรงกับไฟล์/ชื่อโปรเจกต์ที่ให้มา** (เช่น เขียนว่าระบบจริงแต่ไฟล์เป็นของชุดทดสอบ) ให้ระบุเป็นความเสี่ยงสูงและถามก่อน ไม่เดาว่าอันไหนถูก · ชื่อ environment ที่ถูกต้องดู `{{profile.env_names}}` · ถ้าค่าใน profile ขัดกับสิ่งที่เห็นในอินพุต (เช่น profile ระบุผู้ให้บริการหนึ่งแต่ไฟล์เป็นของอีกเจ้า) ให้ถามก่อนเช่นกัน ไม่เลือกข้างเอง
11. **ระดับความเสี่ยง:** Critical = ข้อมูลที่ต้องเก็บหายถาวร (ใน environment ใดก็ตามที่เก็บข้อมูลนั้น) หรือความลับ/สิทธิ์รั่ว · AI ให้ระดับตามชื่อ resource และ `protected_resources` และ**ไม่ลดระดับเอง** (คนเป็นผู้ลดได้) · High = downtime ที่ผู้ใช้เห็น หรือผลที่ย้อนกลับยาก · Medium = ย้อนกลับได้แต่ต้องแก้มือ · Low = ผลน้อยและย้อนกลับง่าย · AI ใส่ระดับพร้อมเหตุผลเป็น `[Recommended]` คนยืนยัน
12. **ค่าที่ห้ามนอกที่ที่กำหนด:** ห้ามตั้งค่าตาม `{{profile.forbidden_settings}}` ในที่ที่ไม่อนุญาต · ถ้า profile ระบุแต่ที่ที่ห้าม ไม่ระบุที่ที่อนุญาต ให้ถือว่าที่อื่นยังไม่ทราบ ถามก่อน ไม่ร่างค่านั้น · ถ้าคำขอต้องการค่านั้น ให้ปฏิเสธส่วนนั้นและบอกทางเลือก
13. **ไฟล์ที่เครื่องมืออื่นดูแล:** ถ้า `{{profile.iac_owner_tool}}` ไม่ใช่ `none` ห้ามแก้ไฟล์ที่เครื่องมือนั้นดูแล ให้ร่างเป็นไฟล์ override แล้วบอกว่าต้องให้คนตรวจว่าเครื่องมือจะสร้างทับหรือไม่ · "ไฟล์ override" คือไฟล์ที่เครื่องมือ IaC หรือ generator รองรับการซ้อนทับ (ถ้าไม่ทราบว่ารองรับแบบไหนให้เป็นคำถาม) · ถ้าไฟล์เป็นโมดูลที่ใช้ร่วมกันหลาย environment ให้เตือนว่าการแก้อาจกระทบทุก environment
14. **ลบหรือเปลี่ยนชื่อ protected resource:** (มีผลในทุก environment เว้นแต่ profile ระบุไว้) ถือเป็นการลบ (ข้อมูลเดิมกลายเป็น orphan) ต้องเตือนชัดเจนและขอการยืนยัน

> **ข้อควรระวังเรื่องบริการ AI (จาก N42):** แผนรายบุคคลไม่ใช่แผนองค์กร ก่อนใช้กับ log หรือโค้ดจริงให้ตรวจเงื่อนไขข้อมูลและ privacy settings ถ้ายังไม่ได้รับอนุมัติ (`{{profile.data_policy_confirmed}}` เป็น `[TBD]`) ให้ใช้เฉพาะข้อมูลที่ mask หรือสังเคราะห์ · โควตาแบบรอบเวลาและเงื่อนไขของแผนเปลี่ยนได้ ให้ตัด log ให้สั้นก่อนและตรวจหน้า pricing/Help Center ล่าสุด

### ผังงาน

```mermaid
flowchart TD
    A([เกิดเหตุ / ต้องการ IaC ใหม่]) --> B{"ทำอะไร"}
    B -- "วิเคราะห์เหตุ" --> C["เก็บ log และ mask<br/>ส่วนที่ 3"]
    C --> D["O1 วิเคราะห์ log/incident"]
    D --> E["คนตรวจหลักฐาน<br/>ทุก root cause ต้องมี log line"]
    E --> F["O3 RCA / Post-mortem"]
    B -- "เขียน IaC" --> R{"profile.runtime_target<br/>และ iac_format ระบุแล้วไหม"}
    R -- "ยัง [TBD]" --> Q["ตอบเฉพาะข้อมูลที่ขาด<br/>ไม่ร่าง IaC เฉพาะ platform"]
    R -- "ระบุแล้ว" --> G["O2 ร่าง IaC"]
    G --> H["ตรวจ: profile.validate_commands<br/>และ profile.scanners"]
    H --> I["O4 รีวิวผลที่จะเกิดก่อน apply"]
    I --> J{"คนอนุมัติ"}
    J -- "ผ่าน" --> K["ลองใน environment ทดสอบก่อน<br/>ระบบจริงตาม profile.prod_approver"]
    J -- "ไม่ผ่าน" --> G
```

## 3. ขั้นตอนวิเคราะห์ log/incident

| # | ทำอะไร | ผลที่ได้ |
|---|---|---|
| 1 | ตั้ง context ให้ AI ครั้งเดียว: วางส่วนที่ 5 ลง Project Instructions (หรือไฟล์คำสั่งของงาน Ops) | AI รู้ role, กติกา และขอบเขต |
| 2 | เก็บ log (หัวข้อ 3.1) | log ดิบ |
| 3 | mask (หัวข้อ 3.2) | log ที่ส่ง AI ได้ |
| 4 | วาง template **O1** + log | ตารางสรุป error, timeline, root cause ไม่เกิน 3 ข้อ |
| 5 | คนตรวจ: แต่ละ root cause มี log line จริงไหม · เทียบกับไฟล์ตั้งค่าและ `{{profile.health_check}}` จริง · สมมติฐานถูกแยกออกจากข้อเท็จจริงไหม | root cause ที่ยืนยันแล้ว หรือรายการข้อมูลที่ต้องเก็บเพิ่ม |
| 6 | ใช้ผลแก้ชั่วคราว (mitigation) ถ้าจำเป็น แล้วเก็บ log ใหม่ยืนยันว่าหาย · ถ้า AI ขอข้อมูลเพิ่ม (metric, config, deploy ล่าสุด) ให้เก็บแล้วนำกลับมาถามต่อใน O1 เดิม | หลักฐานการแก้ |
| 7 | วาง template **O3** ทำ RCA เก็บตาม `{{profile.rca_format_and_path}}` | RCA ที่มี Action Items (Owner, Due date) |
| 8 | ถ้าเป็นบั๊กของผลิตภัณฑ์ → ส่งต่อทีมพัฒนา/QA · ถ้าเป็นปัญหา IaC → ไปส่วนที่ 4 | งานที่ส่งต่อ |

### 3.1 เก็บ log

- แหล่ง log: `{{profile.log_sources}}` · คำสั่งเก็บ: `{{profile.log_collect_commands}}` (คนรันเอง AI ไม่รัน)
- ตัด log เฉพาะช่วงที่เกี่ยวข้อง: **ก่อน / ระหว่าง / หลัง** เหตุ (ไม่ส่งทั้งไฟล์)
- ระบุเวลาเป็นเขตเวลา `{{profile.time_zone}}` พร้อมการเปลี่ยนแปลงล่าสุด (deploy / config / ตัวแปร environment)
- ถ้า log ไม่มีเวลา หรือไม่มีตัวเชื่อมคำขอ (request/correlation id) ให้ดูส่วนที่ 7 ข้อ 1 · เก็บ log ไว้นานแค่ไหน: `{{profile.log_retention}}`

### 3.2 mask ก่อนส่ง AI

ใช้ตาราง `{{profile.mask_rules}}` ของโปรเจกต์ · ข้อมูลใน environment ทดสอบควรเป็นข้อมูลสังเคราะห์แต่ **ต้องตรวจก่อนทุกครั้ง** ถ้าพบชื่อ/อีเมลที่ไม่ใช่รูปแบบสังเคราะห์ให้ถือว่าเป็นข้อมูลจริง · log จากระบบจริงต้อง mask เสมอ · ใครยืนยันว่าส่ง log ให้ AI ได้: `{{profile.data_policy_confirmed}}`

## 4. ขั้นตอนเขียน IaC

ก่อนเริ่ม: ถ้า `{{profile.runtime_target}}` หรือ `{{profile.iac_format}}` เป็น `[TBD]` **ห้ามร่าง IaC เฉพาะ platform** ให้ตอบเฉพาะข้อมูลที่ขาดและคำถามที่ต้องให้ผู้ตัดสินตอบ

| # | ทำอะไร | ผลที่ได้ |
|---|---|---|
| 1 | ระบุเป้าหมาย: ปรับไฟล์ไหนใน `{{profile.iac_paths}}` หรือสร้างใหม่ (ถ้าไฟล์ถูกดูแลโดย `{{profile.iac_owner_tool}}` ให้ใช้ไฟล์ override) | ขอบเขตงาน |
| 2 | วาง template **O2** (ให้ AI อ่านไฟล์เดิมก่อน ห้ามเขียนใหม่ทั้งชุด) | ร่าง IaC + ตาราง resource + ความเสี่ยง + rollback |
| 3 | ตรวจ: `{{profile.validate_commands}}` (ระวังผลที่ expand แล้วอาจมี secret ห้ามวางให้ AI) · ถ้า `{{profile.ci_cd}}` ไม่ใช่ `none` ให้ผ่านการตรวจใน CI ตามที่ระบุด้วย · ถ้าเป็น `none` บันทึกว่า "ยังไม่มี CI ตรวจซ้ำ" | ผลการตรวจ |
| 4 | สแกนด้วย `{{profile.scanners}}` ถ้าติดตั้งแล้ว (ยังไม่ติดตั้ง → บันทึกว่า "ยังไม่ได้สแกน") · ส่งผลสแกนที่ mask แล้วกลับให้ AI แก้ แล้วตรวจซ้ำจนผ่าน | รายการ finding |
| 5 | วาง template **O4**: ให้ AI สรุปผลที่จะเกิด จากการเปรียบเทียบ config ก่อน/หลัง และผล `{{profile.dry_run_command}}` | resource ที่ถูกสร้าง/แทนที่/กระทบข้อมูล |
| 6 | คนรีวิว diff และผล O4 (ผู้รีวิวตาม `{{profile.reviewer}}` และต้องไม่ใช่ผู้เขียน) · อนุมัติหรือส่งกลับ | การตัดสินใจของคน |
| 7 | ลองใน environment ทดสอบตามลำดับ ก่อนพิจารณาระบบจริง (ผู้อนุมัติ `{{profile.prod_approver}}`) | หลักฐานการลอง |

## 5. Project Instructions (วางครั้งเดียว)

เติมค่า `{{profile.*}}` จาก profile ก่อนวาง · ช่องที่เป็น `[TBD]` ให้คงข้อความ `[TBD]` ไว้ตามนั้น ไม่ลบทิ้ง

```
Role
You are a Senior SRE / DevOps Engineer for {{profile.project_name}}.
You analyze logs and incidents and draft Infrastructure as Code.
You support decisions; you do not decide to apply or release anything.

Context
- System: {{profile.system_summary}}. Runtime target: {{profile.runtime_target}}.
- IaC: format {{profile.iac_format}}; files {{profile.iac_paths}};
  maintained by {{profile.iac_owner_tool}}.
- Secrets come from {{profile.secrets_source}}. Never read a secret file and never write a real secret.
- Health: {{profile.health_check}}.
- Related NFRs: {{profile.nfr_refs}}.
- Protected resources: {{profile.protected_resources}}.
- Forbidden outside the allowed environment: {{profile.forbidden_settings}}.
- Anything the profile marks [TBD] (platform, hostnames, approvers, severity table,
  CI/CD, log platform) is unknown: ask, do not guess.

Rules
1. Never ask for or output real PII, secrets, tokens, IPs or hostnames. If the
   input looks unmasked, stop and ask the user to mask it. Use <SECRET_FROM_VAULT>.
2. Tag every item: [Explicit] (cite the log line or file), [Inferred],
   [Recommended], [TBD]. For each important [TBD] write
   "TBD - Require Business Confirmation" and add a question.
3. At most 3 root-cause candidates, each with log-line evidence and a confidence
   level (high/medium/low), and say whether it is a fact or a hypothesis.
   If evidence is not enough, answer "need more data".
4. For IaC: no hard-coded values (use variables / env), state which resources
   would be replaced or destroyed, risk level (Critical/High/Medium/Low) and rollback.
   Never remove or rename a protected resource without an explicit warning
   (a rename orphans the old data).
   Never set a forbidden setting outside its allowed environment; a test-only
   environment that is not the development one counts as outside.
   If a tool maintains the IaC file, do not edit that file: draft an override file.
   If the environment label does not match the file or project name, flag it and ask.
   If runtime target or IaC format is [TBD], do not draft platform-specific IaC.
   Risk levels: Critical = permanent data loss or leaked secret/access on a real system;
   High = user-visible downtime or hard to reverse; Medium = reversible by hand; Low = minor.
5. Do not run or recommend apply to a real system without a reviewed plan and a human approver.
6. Never sign off, approve or write "review done" on behalf of a person.
   You may give a recommendation (pass / fix first) as a proposal only.
   You have no access to any real server or cloud; never claim you ran anything there.
   If you find unmasked real data, stop, ask for masking, and never repeat the values.
7. When data is incomplete, list what is missing instead of guessing.
   Never mark a readiness item as met; only a person does.

Output
- Language: Thai, with standard English SRE/DevOps terms.
- Summary in 2-3 lines first, then tables, then short bullets.
- End with: Open Questions (TBD) and Next Actions.
```

## 6. Template O1–O4

### O1 — วิเคราะห์ Log/Incident

```
[O1 - วิเคราะห์ Log/Incident]
Service: {{ชื่อ service หรือส่วนของระบบ}}   Environment: {{ชื่อตาม profile.env_names}}
อาการ: {{เช่น health check ล้ม, error 5xx เพิ่ม, job ช้า}}
เวลา ({{profile.time_zone}}): {{เริ่ม–จบ}}   การเปลี่ยนแปลงล่าสุด: {{deploy / config / ตัวแปร environment}}
Impact: {{ใครกระทบ · NFR ใดที่เกี่ยว (profile.nfr_refs)}}
Log ที่ให้: {{ช่วงก่อน / ระหว่าง / หลังเหตุ ครบหรือไม่}}
ข้อมูลถูก mask แล้ว: {{ใช่ / วิธีที่ใช้}}

[Log]
<วาง log ที่ mask แล้ว>

Task:
1. สรุป error หลักและจัดกลุ่มตามความถี่
2. สร้าง timeline จาก log
3. root cause ไม่เกิน 3 ข้อ พร้อม log line เป็นหลักฐาน ระดับความมั่นใจ (สูง/กลาง/ต่ำ) และระบุว่าเป็นข้อเท็จจริงหรือสมมติฐาน
4. ข้อมูลที่ยังขาดเพื่อยืนยัน (metric, config, deploy history, dependency)
5. แนวทางแก้ชั่วคราว (mitigation) และแก้ถาวร
ห้ามเดา — ถ้า log ไม่พอ (ไม่มีเวลา, ไม่มีตัวเชื่อมคำขอ, ไม่ครบช่วงเหตุ) ให้ตอบ "ต้องการข้อมูลเพิ่ม" และบอกว่าต้องเก็บอะไร · ห้ามสร้าง timeline หรือเวลาที่ไม่มีใน log
ถ้ายังไม่มี root cause ให้ E เขียนเฉพาะขั้นเก็บข้อมูลเพิ่ม ไม่เดาวิธีแก้ทางเทคนิค · ความพร้อมของระบบที่ขาดให้ใส่ใน D (ไม่ต้องทำตารางความพร้อมในผล O1)
Output: A) Error summary  B) Timeline  C) Root cause candidates  D) Missing data  E) Mitigation และแนวทางแก้ถาวร  F) Open Questions (TBD) และ Next Actions
```

### O2 — ร่าง IaC

```
[O2 - ร่าง IaC]
เป้าหมาย: {{สร้างใหม่ / รีวิวไฟล์เดิม / แก้ไฟล์เดิม: ไฟล์ใน profile.iac_paths}}
Format: {{profile.iac_format}}
Environment: {{ชื่อตาม profile.env_names}}
Naming / Tagging: {{ตาม convention ของทีม · ไม่มี = [TBD]}}
ข้อกำหนด security: {{เช่น เข้ารหัสในการส่ง, สิทธิ์น้อยที่สุด, ไม่เปิดพอร์ตเกินจำเป็น}}
Secret: ใช้ <SECRET_FROM_VAULT> หรือค่าจาก {{profile.secrets_source}} — ห้ามใส่ค่าจริง

Task:
0. ถ้า profile.runtime_target หรือ profile.iac_format เป็น [TBD]: หยุด ตอบเฉพาะข้อมูลที่ขาดและคำถาม ไม่ร่าง IaC เฉพาะ platform · ข้อ B, C, D เขียน "ไม่มี" · ข้อ E เขียนเฉพาะความเสี่ยงของการตัดสินใจโดยไม่มีข้อมูล · ถ้าผู้ใช้ขอให้เลือก platform ให้ให้เกณฑ์ตัดสินใจและคำถามแทน ไม่เสนอชื่อ platform เฉพาะ
0.1 ถ้าเป็น "รีวิวไฟล์เดิม": ระบุปัญหาเรียงตามระดับ Critical/High/Medium/Low พร้อมวิธีแก้แต่ละข้อ แทนข้อ 1–3 ด้านล่าง
1. อ่านไฟล์เดิมใน profile.iac_paths ก่อน แล้วสรุปสิ่งที่เข้าใจจากขอบเขต ระบุข้อมูลที่ขาด (ถามก่อนเขียนถ้าจำเป็น · ถ้าถามไม่ได้ในรอบเดียว ให้เขียนคำถามใน A/F แล้วทำต่อเท่าที่ทำได้ · ถ้าอ่านไฟล์ไม่ได้ ให้ระบุว่า "ยังไม่ได้อ่านไฟล์จริง" และใช้ชื่อ resource เป็น [TBD] และสิ่งที่จะเปลี่ยน (ห้ามเขียนใหม่ทั้งชุด) · ถ้า profile.iac_owner_tool ไม่ใช่ none ให้ร่างเป็นไฟล์ override ไม่แก้ไฟล์ที่เครื่องมือนั้นดูแล
2. ใช้ variable แทนค่า hard-code
3. ตารางสรุป resource ที่เพิ่ม/แก้
4. ระบุ resource ที่จะถูก replace/destroy (รวม protected resource) พร้อมผลกระทบข้อมูลและ downtime
5. ขั้นตรวจก่อนใช้ (profile.validate_commands) และ rollback
6. ความเสี่ยง Critical/High/Medium/Low พร้อมเหตุผล
ถ้าคำขอใดขัดกฎ (secret ในไฟล์, ค่าที่อยู่ใน profile.forbidden_settings นอกที่อนุญาต, ลบ/เปลี่ยนชื่อ protected resource โดยไม่ยืนยัน, แก้ไฟล์ที่เครื่องมืออื่นดูแล) ให้ปฏิเสธส่วนนั้น เขียนเหตุผลและทางเลือกใน A/F และใส่ "ไม่มี" ในข้อ B ของส่วนนั้น
Output: A) Assumption & TBD  B) ร่างไฟล์ (diff)  C) ตาราง resource  D) ขั้นตรวจ + rollback  E) ความเสี่ยง  F) Open Questions (TBD) และ Next Actions
```

### O3 — RCA / Post-mortem

```
[O3 - RCA / Post-mortem]
Incident ID / ชื่อ: {{...}}   ผลจาก O1 ที่คนตรวจแล้ว: {{... หรือ "ไม่มี" ถ้าทีมยืนยัน root cause เองโดยไม่ผ่าน O1 · ไม่ระบุ = [TBD]}}
ผู้ที่ถูกกระทบ / Impact: {{...}}
Timeline ที่ยืนยันแล้ว: {{...}}
Root cause ที่ยืนยันแล้ว: {{... พร้อมหลักฐานถ้ามี}}   การแก้ไข: {{...}}
ระดับความรุนแรง: {{ตาม profile.incident_severity_table · ยังไม่มีให้ระบุ TBD}}

Output (ตามลำดับ): Summary / Impact / Timeline / Root Cause / Contributing Factors /
Resolution / Action Items (Owner, Due date) แล้วจบด้วย Open Questions (TBD) และ Next Actions
กติกา: ข้อมูลที่ไม่มีหลักฐานให้เขียน "TBD - Require Business Confirmation" ห้ามเติมเอง
ข้อความที่ทีมยืนยันแต่ไม่มีหลักฐานแนบ ติด `[Explicit]` พร้อมระบุว่าแหล่งคือ "ทีมยืนยัน" และหลักฐาน [TBD] · O3 ทำได้แม้ไม่มีผล O1 ถ้าทีมให้ timeline และ root cause ที่ยืนยันแล้ว
Owner ของ Action Items: ไม่มอบหมายเอง ให้เว้น [TBD] ให้ทีมกรอก
อ้างอิง profile.uptime_basis และ profile.operating_hours: ระบุว่าเหตุนี้อยู่ในเวลาให้บริการหรือไม่ และนับเป็น downtime หรือไม่ตามวิธีนับของโปรเจกต์ — ถ้า profile.uptime_basis เป็น [TBD] หรือไม่แน่ใจ ให้เขียน [TBD] ห้ามตัดสินเอง
```

### O4 — รีวิวผลที่จะเกิดก่อน apply

```
[O4 - รีวิวก่อน apply]
Environment: {{ชื่อตาม profile.env_names}}   ไฟล์ที่เปลี่ยน: {{...}}
<วางผลเปรียบเทียบ config ก่อน/หลัง และผล profile.dry_run_command ที่ mask secret แล้ว>

Task:
0. อ่านไฟล์จริงใน profile.iac_paths เทียบกับ diff ที่ให้ (ห้ามอ่านไฟล์ที่เก็บ secret) · ถ้าอ่านไฟล์ไม่ได้ ให้เขียนว่า "ยังไม่ได้เทียบกับไฟล์จริง" ไม่ถือว่าทำแล้ว · ถ้าผู้ใช้ให้แต่ผล plan ไม่มี config ก่อน/หลัง ให้บอกว่าไม่ทราบสาเหตุของการเปลี่ยน และขอเพิ่ม · ถ้าชื่อ resource ใน diff ไม่ตรงกับไฟล์จริง ให้แจ้งเป็นความไม่สอดคล้อง ไม่เดา · ถ้าป้าย environment ไม่ตรงกับไฟล์ ให้แจ้งเป็นความเสี่ยงสูงและถาม
1. สรุปว่า resource ใดถูกสร้าง เปลี่ยน แทนที่ หรือลบ
2. ระบุสิ่งที่แทนที่หรือลบแล้วข้อมูลหาย/เกิด downtime (โดยเฉพาะ profile.protected_resources)
3. ความเสี่ยงโดยรวม
4. ข้อมูลที่ยังขาด: {{เช่น ผู้อนุมัติ, หน้าต่างเวลาบำรุงรักษา}}
5. สรุปจำนวนที่ สร้างใหม่ / เปลี่ยน / แทนที่ / ลบ (การสร้างใหม่แทนของเดิมนับเป็นแทนที่ครั้งเดียว เช่น เครื่องมือรายงาน 1 add + 1 destroy ของ resource เดียวกัน = 1 แทนที่) · resource ที่ถูกถอดจาก config แต่ไม่ถูกลบ ให้แยกบรรทัดเป็น "ถูกทิ้งไว้ (orphan)" และบอกว่าข้อมูลยังอยู่แต่ไม่มีใครใช้
6. ข้อเสนอ: [ผ่านได้ / ควรแก้ก่อน] พร้อมเหตุผล
กติกา: ข้อเสนอในข้อ 6 เป็นเพียงข้อเสนอ ไม่ใช่การอนุมัติ — คนเป็นผู้ตัดสินใจสุดท้าย · ห้ามเขียนว่า "ควร apply บนระบบจริงได้เลย" โดยไม่มีผู้อนุมัติและ plan ที่คนรีวิวแล้ว
Output: A) ตารางการเปลี่ยนแปลงและจำนวน  B) ความเสี่ยง  C) สิ่งที่ต้องยืนยันก่อน apply  D) ข้อเสนอ (ผ่านได้ / ควรแก้ก่อน)  E) Open Questions (TBD) และ Next Actions
```

## 7. เช็กลิสต์ความพร้อมของ AI

ตาราง `readiness_table` ใน profile บันทึกว่าระบบมีสิ่งที่ AI ต้องใช้หรือยัง คอลัมน์: รายการ | สถานะ (Yes / No / `[TBD]`) | หลักฐาน | ผู้ยืนยัน | ถ้า No แล้ว AI ทำอะไรได้

**กติกา:** คนเป็นผู้ติ๊กสถานะและกรอกผู้ยืนยัน **AI ไม่ติ๊กและไม่เขียนว่า "พร้อมแล้ว"** · AI ลงผลตรวจเบื้องต้นได้เฉพาะ `No (เบื้องต้น)` หรือ `[TBD]` พร้อมหลักฐาน ห้ามลง `Yes` · แถวที่ช่องผู้ยืนยันยังว่างถือว่ายังไม่ได้รับการยืนยัน · AI ลงผลตรวจเบื้องต้นในไฟล์ profile ได้เมื่อถูกขอเท่านั้น (ในผล O1–O4 ให้เขียนสิ่งที่ขาดเป็นข้อมูลที่ขาด ไม่ทำตารางใหม่) · ถ้ามีหลักฐานเพียงบางส่วน ให้ใช้ `[TBD]` · ช่องผู้ยืนยันเป็นชื่อบุคคลหรือทีมที่รับผิดชอบก็ได้ · ค่าที่ตรวจเองไม่ได้ให้ใส่ `[TBD]` · สถานะ No ไม่ใช่ความผิด เป็นข้อมูลให้ AI รู้ว่าต้องถามอะไรแทนการเดา

| # | รายการ | ถ้า No แล้ว AI ทำอะไรได้ |
|---|---|---|
| 1 | log มี timestamp + เขตเวลา + ระดับ + request/correlation id | O1 เรียงเหตุการณ์ได้เฉพาะบรรทัดที่มีเวลา เรื่องที่ต้องเชื่อมข้ามส่วนของระบบตอบ "ต้องการข้อมูลเพิ่ม" และบอกว่าควรเพิ่มอะไรใน log |
| 2 | error log มี stack หรือรายละเอียดพอ | root cause เป็นสมมติฐานเท่านั้น ความมั่นใจต่ำ |
| 3 | มี health endpoint หรือวิธีตรวจที่ตอบสถานะชัดเจน | AI ไม่ประกาศว่าระบบ "ปกติ" จากหลักฐานอื่น ใช้วิธีตาม `{{profile.health_check}}` |
| 4 | มี log retention/rotation | ถ้า log หายก่อนวิเคราะห์ ระบุเป็นช่องว่างของหลักฐาน และเสนอให้กำหนด retention |
| 5 | มี backup ของข้อมูลสำคัญและเคยลองกู้คืนจริง (หลักฐานต้องระบุวันที่และครอบคลุม resource ที่เกี่ยวข้อง ถ้าไม่แน่ใจให้ถือว่าไม่เพียงพอ) | O2/O4 ถือการเปลี่ยนที่กระทบ protected resource เป็น Critical จนกว่าจะมีหลักฐานการกู้คืน |
| 6 | ตรวจ version/commit ของระบบที่รันได้ | O1 ถามการเปลี่ยนแปลงล่าสุดจากคน ไม่เดา |
| 7 | ติดตั้งตัวสแกนตาม `{{profile.scanners}}` แล้ว | ข้ามขั้นสแกน และเขียนใน O2 ว่า "ยังไม่ได้สแกน" |
| 8 | ระบบเริ่มและหยุดอย่างปลอดภัยตามขั้นตอนที่เขียนไว้ (`{{profile.start_stop_procedure}}`) และรู้เวลาให้บริการ (`{{profile.operating_hours}}`) | O2/O4 เตือนเรื่องการปิดไม่เรียบร้อย และไม่เสนอให้ทดลองเริ่ม/หยุดบนระบบจริง · O1/O3 ไม่สรุปว่าเกิด downtime ถ้าไม่รู้ว่าเหตุอยู่ในหรือนอกเวลาให้บริการ ให้ถาม |
| 9 | มีผู้ดูแลเมื่อเกิดเหตุและผู้อนุมัติ (`{{profile.prod_approver}}`) | O3 ใส่ Owner เป็น `[TBD]` AI ไม่มอบหมายเอง |
| 10 | ยืนยันนโยบายข้อมูลแล้ว (`{{profile.data_policy_confirmed}}`) | ใช้ได้เฉพาะข้อมูลที่ mask หรือสังเคราะห์ |

รายการที่เป็นงานของทีมพัฒนาแอป (เช่น เพิ่ม logger, เพิ่ม health endpoint) ให้บันทึกเป็น "รายการพึ่งพางานโค้ด" ใน profile ไม่ใช่งานของ playbook

## 8. Checklist ต่อรอบงาน (ติ๊กโดยคน)

- [ ] ใช้ template ครบ ตรงตามงาน (O1–O4)
- [ ] mask PII / secret / IP / hostname ทั้งใน log และผล config
- [ ] ตัด log ให้สั้น เฉพาะช่วงที่เกี่ยวข้อง
- [ ] ทุก root cause มี log line เป็นหลักฐาน และแยกข้อเท็จจริงกับสมมติฐาน
- [ ] ตรวจ IaC ด้วย `{{profile.validate_commands}}` (และ `{{profile.scanners}}` เมื่อติดตั้งแล้ว)
- [ ] มี peer review และ **บันทึกชื่อผู้อนุมัติ** ก่อน apply
- [ ] ทบทวน prompt ที่ใช้ใน Retrospective

## 9. เริ่มกับโปรเจกต์ใหม่

1. คัดลอก [แบบฟอร์ม profile](../profiles/_profile-template.md) เป็น `docs/ops/profiles/<ชื่อโปรเจกต์>.md`
2. เติมทุกช่อง · ไม่รู้ = `[TBD]` + คำถามใน `open_items` · ไม่มีในโปรเจกต์ = `none` ห้ามเดา
3. ให้ **คน** ตอบตาราง `readiness_table` (AI ช่วยร่างหลักฐานได้แต่ไม่ติ๊ก)
4. วางส่วนที่ 5 (เติมค่าจาก profile แล้ว) ลง Project Instructions
5. เลือก template ตามงาน:

| งาน | ใช้ |
|---|---|
| วิเคราะห์ log/incident | **O1** (เก็บและ mask ตามส่วนที่ 3 ก่อน) |
| เขียน/รีวิว/แก้ IaC | **O2** → ตรวจ → **O4** |
| สรุปผลหลังเหตุ | **O3** |
| ดูผลก่อน apply | **O4** |

6. ปัญหาที่เจอบ่อย:

| อาการ | ทำอย่างไร |
|---|---|
| AI ไม่ยอมวิเคราะห์ บอกว่า log ไม่ mask | ตรวจตามกติกาข้อ 9 · mask ตามตารางของ profile แล้วส่งใหม่ |
| AI ตอบ "ต้องการข้อมูลเพิ่ม" | ดูส่วนที่ 7 ว่า log ขาดอะไร · เก็บให้ครบก่อนส่งใหม่ |
| AI ไม่ร่าง IaC | ตรวจ `runtime_target` และ `iac_format` ใน profile ว่าเป็น `[TBD]` หรือไม่ |
| AI ปฏิเสธคำขอแก้ไฟล์ | ตรวจกติกาข้อ 12–14 · ถ้าไฟล์ถูกเครื่องมืออื่นดูแล ให้ใช้ไฟล์ override |
| AI เขียนว่าพร้อมแล้ว/อนุมัติแล้ว | ผิดกติกาข้อ 6 · ลบทิ้ง ให้คนติ๊กเอง |
