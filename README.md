# Modern Physics 2027 (รายวิชา 4012920 ฟิสิกส์ยุคใหม่)

ระบบนิเวศการเรียนรู้ฟิสิกส์ยุคใหม่และห้องปฏิบัติการเสมือนจริง 3D AR Simulator  
สาขาวิชาฟิสิกส์ คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏรำไพพรรณี  
พัฒนาโดย: ผศ.ดร.ชีวะ ทัศนา

---

## โครงสร้างโฟลเดอร์ (Modular Architecture)

```text
modernphysics2027/
├── index.html               # หน้า Portal หลัก (โหลดข้อมูลจาก data/catalog.json)
├── manifest.json / sw.js    # PWA & Offline Cache
├── .htaccess / .gitignore   # ความปลอดภัยของฐานข้อมูลและไฟล์ต้นฉบับ
│
├── core/                    # ไฟล์ระบบกลาง (CSS Theme, Physics Constants, Sound FX, Cmd+K, AI Copilot)
├── api/                     # PHP REST API (submit.php, config.php, ai_grader.php)
├── data/
│   ├── catalog.json         # ศูนย์กลางข้อมูลตารางรายสัปดาห์และการ์ดทั้งหมดบนหน้าเว็บ
│   └── modernphysics2027.db # ฐานข้อมูล SQLite (บล็อกการเข้าถึงจากภายนอกด้วย .htaccess)
│
├── labs/                    # ห้องปฏิบัติการเสมือนจริงทั้งหมด
│   ├── 3d-lab/              # ศูนย์รวม 3D Lab 8 โมดูล
│   ├── ar-relativity/       # AR MediaPipe Hand Tracking Lab
│   ├── xr/                  # Quantum XR Spatial Studio (5 สถานี)
│   ├── special-relativity/  # Special Relativity 3D Suite (6 สถานี)
│   ├── intro-quantum/       # Quantum Theory of Light 3D Suite (5 สถานี)
│   ├── standalone/          # Standalone Simulations รายบท (Ch. 1–7)
│   ├── relativity-chapters/ # Special Relativity 3D Series (Ch. 1–10)
│   └── weekly/              # แล็บ 3D ประจำสัปดาห์ 1–15 (week-01.html .. week-15.html)
│
├── assessment/              # ระบบวัดผล OBE (worksheets.html, quizzes.html, gradebook.html)
├── downloads/               # เฉพาะไฟล์เผยแพร่สำหรับนักศึกษา (textbooks/, tqf/, worksheets/)
├── assets/                  # สื่อสำหรับหน้าเว็บ (covers/, infographics/ พร้อมแกลเลอรี)
└── _sources/                # ไฟล์ต้นฉบับ LaTeX, ร่างเอกสาร, .zip, ข้อสอบ และรายชื่อ นศ. (บล็อก public)
```

---

## วิธีพัฒนาต่อยอด (เพิ่มแล็บหรือเอกสารใหม่ใน 1 นาที)

1. **เพิ่ม Virtual Lab ใหม่**: วางโฟลเดอร์แล็บไว้ใน `labs/<ชื่อแล็บ>/` แล้วเพิ่มรายการใหม่ใน `data/catalog.json` — ทั้งหน้า Portal และปุ่มค้นหา `Cmd+K` จะอัปเดตให้อัตโนมัติ
2. **อัปเดตเอกสาร PDF / Word**: บันทึกทับไฟล์ชื่อเดิมใน `downloads/` (เช่น `downloads/textbooks/textbook-4012920-complete.pdf`) ลิงก์ทุกจุดในเว็บจะใช้งานได้ทันทีโดยไม่ต้องแก้ HTML
3. **ย้าย `_sources/` ออกนอก `htdocs` (แนะนำก่อนขึ้นเซิร์ฟเวอร์จริง)**: โฟลเดอร์ `_sources/` ถูกบล็อกด้วย `.htaccess` และ `.gitignore` แล้ว แต่ก่อนอัปโหลดขึ้นโฮสต์จริง แนะนำให้ย้าย `_sources/` ไปเก็บไว้ในเครื่องส่วนตัวหรือคลาวด์ เพื่อลดขนาดเว็บไซต์จาก ~530 MB เหลือเพียง ~110 MB (หรือ ~3 MB หากไม่รวม PDF ตำรา)
