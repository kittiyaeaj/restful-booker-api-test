# Restful-booker – Test Cases

| | |
|---|---|
| ระบบที่ทดสอบ | https://restful-booker.herokuapp.com |
| เครื่องมือ | Playwright + TypeScript (request API), สำรวจด้วย Postman ก่อน |
| ข้อมูลเข้าสู่ระบบ | อ่านจาก environment variables (ดู `.env.example`) |
| ข้อมูลทดสอบ | เทสต์ที่ต้องมี booking อยู่ก่อนจะได้ booking ใหม่จาก fixture และลบทิ้งหลังจบ ส่วนเทสต์การสร้างปล่อยไว้ให้ server รีเซ็ตเอง |

Status code ในตารางเป็นค่าที่ API ตอบจริง ซึ่งบางตัวไม่ตรงกับมาตรฐานทั่วไป (ดูหัวข้อ API behaviour ใน README)

---

## Health check (HC)

| ID | Test case | Expected |
|---|---|---|
| HC-01 | GET /ping | 201 |

## Authentication (AUTH)

| ID | Test case | Expected |
|---|---|---|
| AUTH-01 | ขอ token ด้วย username และ password ที่ถูกต้อง | 200, ได้ token เป็นข้อความไม่ว่าง |
| AUTH-02 | ขอ token ด้วยรหัสผ่านผิด | 200, reason เป็น "Bad credentials", ไม่มี token |
| AUTH-03 | ขอ token ด้วย body ว่าง `{}` | 200, reason เป็น "Bad credentials", ไม่มี token |

## Create booking (CRT)

| ID | Test case | Expected |
|---|---|---|
| CRT-01 | สร้าง booking ด้วยข้อมูลครบ | 200, bookingid เป็นตัวเลข, ข้อมูลตรงกับที่ส่ง |
| CRT-02 | สร้าง booking ด้วย body ว่าง `{}` | 500 |
| CRT-03 | firstname มีช่องว่างหน้าและหลัง | 200, ระบบตัดช่องว่างออก |
| ERR-01 | ส่ง JSON ที่รูปแบบเสีย (ไม่มี `}` ปิดท้าย) | 400 |
| SEC-01 | firstname เป็น `<script>alert(1)</script>` | 200, เก็บเป็นข้อความตามที่ส่ง |

## Validation และ business rules (VAL, BL)

| ID | Test case | Expected |
|---|---|---|
| VAL-01 | สร้าง booking โดยไม่มี firstname | 500, ไม่มี booking ถูกสร้าง |
| VAL-02 | สร้าง booking โดยไม่มี lastname | 500, ไม่มี booking ถูกสร้าง |
| VAL-03 | สร้าง booking โดยไม่มี totalprice | 500, ไม่มี booking ถูกสร้าง |
| VAL-04 | สร้าง booking โดยไม่มี depositpaid | 500, ไม่มี booking ถูกสร้าง |
| VAL-05 | สร้าง booking โดยไม่มี checkin | 500, ไม่มี booking ถูกสร้าง |
| VAL-06 | สร้าง booking โดยไม่มี checkout | 500, ไม่มี booking ถูกสร้าง |
| VAL-07 | totalprice เป็นข้อความ "abc" | ควรได้ 400 (bug: ได้ 200 และ totalprice ถูกบันทึกเป็น null) |
| BL-01 | วัน checkout ก่อนวัน checkin | ควรได้ 400 (bug: ได้ 200 และบันทึกได้) |

VAL-07 และ BL-01 เทสต์เช็กพฤติกรรมของ bug ที่เป็นอยู่ตอนนี้ (ได้ 200) ถ้า API เปลี่ยน เทสต์จะ fail ให้รู้ รายละเอียดอยู่ใน [bug-reports.md](bug-reports.md)

## Read booking (GET, FLT, HDR)

| ID | Test case | Expected |
|---|---|---|
| GET-01 | ดึงรายการ booking ทั้งหมด | 200, ได้รายการไม่ว่าง, ทุกตัวมี bookingid เป็นตัวเลข |
| GET-02 | ค้นหาด้วย firstname และ lastname | 200, ผลลัพธ์มี booking ที่สร้างไว้ |
| GET-03 | ดึง booking ตาม id | 200, ข้อมูลตรงกับตอนสร้าง |
| GET-04 | ดึง booking id ที่ไม่มี | 404 |
| FLT-01 | ค้นหาด้วยชื่อที่ไม่มีในระบบ | 200, ได้รายการว่าง |
| HDR-01 | Content-Type ของ response | มี application/json |

## Update และ delete (PUT, PATCH, DEL, IDEM)

| ID | Test case | Expected |
|---|---|---|
| PUT-01 | แก้ทั้งก้อนด้วย token | 200, ทุก field เปลี่ยนตามที่ส่ง |
| PUT-02 | แก้ทั้งก้อนด้วย Basic auth | 200, ทุก field เปลี่ยนตามที่ส่ง |
| PUT-03 | แก้โดยไม่ส่ง token | 403, ข้อมูลเดิมไม่เปลี่ยน |
| PUT-04 | แก้ด้วย token ที่ไม่ถูกต้อง | 403, ข้อมูลเดิมไม่เปลี่ยน |
| PUT-05 | แก้ทั้งก้อนแต่ไม่มี lastname | 400, ข้อมูลเดิมไม่เปลี่ยน |
| PATCH-01 | แก้บาง field (firstname, totalprice) | 200, field ที่ส่งเปลี่ยน ที่เหลือเหมือนเดิม |
| PATCH-02 | แก้บาง field โดยไม่ส่ง token | 403, ข้อมูลเดิมไม่เปลี่ยน |
| DEL-01 | ลบ booking ด้วย token | 201, ดึงซ้ำได้ 404 |
| DEL-02 | ลบโดยไม่ส่ง token | 403, booking ยังอยู่ |
| DEL-03 | ลบ id ที่ไม่มี | 405 |
| IDEM-01 | PUT ข้อมูลเดิมซ้ำ 2 ครั้ง | 200 ทั้งสองครั้ง, ผลลัพธ์เหมือนกัน |
| IDEM-02 | DELETE id เดิมซ้ำ 2 ครั้ง | ครั้งแรก 201, ครั้งที่สอง 405 |

## Response schema (SCH)

| ID | Test case | Expected |
|---|---|---|
| SCH-01 | โครงสร้าง response ของ GET /booking/{id} | ตรงกับ schema: field ที่บังคับครบ, ชนิดข้อมูลถูก, วันที่เป็น YYYY-MM-DD |
| SCH-02 | โครงสร้าง response ของ POST /booking | ตรงกับ schema: มี bookingid และ booking |

## End-to-end (E2E)

| ID | Test case | Expected |
|---|---|---|
| E2E-01 | สร้าง, ดึง, แก้ firstname ด้วย PATCH, ดึงซ้ำ, ลบ, ดึงซ้ำ | ทุกขั้นผ่าน ขั้นสุดท้ายได้ 404 |

---

## ไม่ได้ทดสอบ

| หมวด | เหตุผล |
|---|---|
| Sorting, Pagination | API ไม่มีฟีเจอร์นี้ |
| Role-based authorization | มี user เดียว |
| Concurrency, Rate limiting, Performance | เป็น server สาธารณะที่ใช้ร่วมกัน ไม่ควรยิงหนัก ทำ performance แยกในอีกโปรเจคด้วย k6 |