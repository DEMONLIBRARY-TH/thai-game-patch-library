# Thai Game Patch Library

หอสมุดดิจิทัลรวบรวมแพตช์แปลภาษาไทยสำหรับวิดีโอเกมคลาสสิก ในสไตล์ **Hybrid Gothic × Modern** พัฒนาด้วย **Astro (Static Site Generation)** เพื่อรองรับการโฮสต์ฟรีบน **Cloudflare Pages** โดยไม่ต้องใช้เซิร์ฟเวอร์หลังบ้านหรือฐานข้อมูล

> **นโยบายสำคัญ:** เว็บไซต์นี้แจกจ่าย **เฉพาะไฟล์แพตช์เท่านั้น (Patch Files Only)** ไม่จัดเก็บ ไม่โฮสต์ และไม่เชื่อมโยงไปยังไฟล์ ROM, ISO, BIN หรือไฟล์เกมที่มีลิขสิทธิ์ใดๆ

## ฟีเจอร์หลัก

- **หน้าแรก (`/`)**: แนะนำหอสมุด ค้นหาด่วน โปรเจกต์แปลแนะนำ รายการเกมล่าสุด เลือกดูตามเครื่องเล่นเกม และข่าวสารล่าสุด
- **คลังเกมแปล (`/library/`)**: ค้นหาตามชื่อเกม กรองตามแพลตฟอร์มและสถานะการแปล เรียงลำดับตามอัปเดตล่าสุดหรือตัวอักษร A–Z / Z–A (ทำงานในเบราว์เซอร์ทั้งหมด)
- **หน้าข้อมูลเกม (`/games/<slug>/`)**: สร้างแบบอัตโนมัติจากฐานข้อมูลใน `src/data/games.ts` แสดงขอบเขตการแปล ข้อจำกัดที่ทราบ ข้อกำหนดไฟล์ต้นฉบับ Checksum ประวัติเวอร์ชัน เครดิต และส่วนดาวน์โหลดแพตช์จาก GitHub Releases (ซ่อนปุ่มดาวน์โหลดโดยอัตโนมัติหากยังไม่มี URL จริง)
- **ข่าวสารและอัปเดต (`/updates/`)**: ติดตามโปรเจกต์ใหม่ อัปเดตแพตช์ แก้ไขบั๊ก และประกาศสำคัญ
- **คู่มือติดตั้งแพตช์ (`/guide/`)**: ขั้นตอนการแพตช์ 8 ขั้นตอน คู่มือเฉพาะสำหรับแพตช์ BPS และวิธีตรวจสอบ Checksum
- **เกี่ยวกับหอสมุด (`/about/`)**: เป้าหมาย ปรัชญาการแปล เครดิต และนโยบายลิขสิทธิ์

## โครงสร้างโปรเจกต์

```text
c:\Thai game patch Library\
├── astro.config.mjs         # การตั้งค่า Astro (Static output)
├── package.json             # สคริปต์และ dependencies
├── tsconfig.json            # การตั้งค่า TypeScript
├── public/
│   ├── favicon.svg          # ไอคอนประจำหอสมุด
│   └── images/
│       └── games/           # เก็บรูปปกและภาพตัวอย่างของแต่ละเกมแยกตาม slug
├── src/
│   ├── components/
│   │   ├── BrandEmblem.astro       # สัญลักษณ์ SVG ประจำเว็บไซต์
│   │   ├── CoverPlaceholder.astro  # ภาพปกเกมหรือภาพสัญลักษณ์แทนปก
│   │   └── GameCard.astro          # การ์ดแสดงผลเกมในคลัง
│   ├── data/
│   │   ├── types.ts         # โครงสร้างข้อมูล TypeScript และ helper
│   │   ├── games.ts         # ฐานข้อมูลรายการเกมทั้งหมด
│   │   └── updates.ts       # ฐานข้อมูลข่าวสารและประกาศ
│   ├── layouts/
│   │   └── BaseLayout.astro # โครงสร้างหน้าเว็บ เมนูนำทาง และส่วนท้าย
│   ├── pages/
│   │   ├── index.astro             # หน้าแรก
│   │   ├── 404.astro               # หน้าไม่พบข้อมูล
│   │   ├── library/index.astro     # คลังเกมแปล
│   │   ├── games/[slug].astro      # เทมเพลตหน้าเกมรายเกม
│   │   ├── updates/index.astro     # ข่าวสารและอัปเดต
│   │   ├── guide/index.astro       # คู่มือติดตั้งแพตช์
│   │   └── about/index.astro       # เกี่ยวกับหอสมุดและนโยบาย
│   └── styles/
│       └── global.css       # ระบบออกแบบ Hybrid Gothic × Modern
├── ADD_NEW_GAME.md          # คู่มือการเพิ่มเกมใหม่และการอัปเดตลิงก์แพตช์
├── DEPLOYMENT_GUIDE.md      # คู่มือการนำขึ้น Cloudflare Pages ฟรี
└── COPYRIGHT_POLICY.md      # นโยบายลิขสิทธิ์และการแจ้งขอลบเนื้อหา
```

## การรันเว็บไซต์บนเครื่อง (Local Development)

ต้องมี [Node.js](https://nodejs.org/) (แนะนำเวอร์ชัน 20 ขึ้นไป)

```powershell
# 1. ติดตั้ง dependencies
npm.cmd install

# 2. เปิดเซิร์ฟเวอร์สำหรับพัฒนา (http://localhost:4321)
npm.cmd run dev

# 3. สร้างไฟล์เว็บไซต์สแตติก (dist/)
npm.cmd run build

# 4. ทดลองเปิดดูผลลัพธ์หลัง build
npm.cmd run preview
```

*(หมายเหตุ: บน Windows หาก PowerShell ไม่อนุญาตให้รัน `npm.ps1` ให้ใช้ `npm.cmd` แทน)*

## เอกสารเพิ่มเติม

- [ADD_NEW_GAME.md](./ADD_NEW_GAME.md) — วิธีเพิ่มเกมแปลใหม่และตั้งค่าลิงก์ดาวน์โหลดจาก GitHub Releases
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — วิธีนำเว็บไซต์ขึ้น Cloudflare Pages ฟรีผ่าน GitHub
- [COPYRIGHT_POLICY.md](./COPYRIGHT_POLICY.md) — นโยบายลิขสิทธิ์และการติดต่อขอลบเนื้อหา
