# Restful-booker – Test Cases

| | |
|---|---|
| ระบบที่ทดสอบ | https://restful-booker.herokuapp.com |
| เครื่องมือ | Playwright + TypeScript (request API), สำรวจด้วย Postman ก่อน |
| ข้อมูลเข้าสู่ระบบ | อ่านจาก environment variables (ดู `.env.example`) |
| ข้อมูลทดสอบ | ทุกเทสต์สร้าง booking ของตัวเองและลบทิ้งหลังจบ เพราะ server รีเซ็ตข้อมูลเป็นระยะและมีคนอื่นใช้ร่วมด้วย |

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
| VAL-04 | สร้าง booking โดยไม่มี