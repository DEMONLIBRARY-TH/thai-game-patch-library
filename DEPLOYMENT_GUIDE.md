# คู่มือการนำเว็บไซต์ขึ้น Cloudflare Pages ฟรี (DEPLOYMENT_GUIDE.md)

เอกสารนี้อธิบายขั้นตอนการเผยแพร่ **Thai Game Patch Library** บน **Cloudflare Pages (Free Plan)** โดยใช้การเชื่อมต่อกับ GitHub Repository

- ไม่ต้องเสียค่าโฮสติ้งรายเดือน
- ไม่ต้องเช่า VPS หรือจัดการเซิร์ฟเวอร์
- ไม่จำเป็นต้องซื้อโดเมนส่วนตัว (Cloudflare จะให้โดเมนฟรี `*.pages.dev` เช่น `thai-game-patch-library.pages.dev`)

---

## สิ่งที่ต้องเตรียม

1. บัญชี [GitHub](https://github.com/) (ฟรี)
2. บัญชี [Cloudflare](https://dash.cloudflare.com/) (ฟรี)
3. โค้ดเว็บไซต์ในโฟลเดอร์นี้ที่ผ่านการทดสอบ `npm.cmd run build` แล้ว

---

## ขั้นตอนที่ 1: นำโค้ดขึ้น GitHub Repository

1. สร้าง Repository ใหม่บน GitHub (เช่น `thai-game-patch-library`)
2. ในโฟลเดอร์โปรเจกต์บนเครื่องของคุณ รันคำสั่ง:

```powershell
git init
git add .
git commit -m "Initial commit: Thai Game Patch Library"
git branch -M main
git remote add origin https://github.com/<your-username>/thai-game-patch-library.git
git push -u origin main
```

> **ตรวจสอบก่อน Push:** ไฟล์ `.gitignore` ได้ตั้งค่าป้องกันการ commit ไฟล์ ROM, ISO, BIN และไฟล์แพตช์ขนาดใหญ่ไว้แล้ว แต่ควรตรวจสอบด้วย `git status` เสมอว่าไม่มีไฟล์เกมที่มีลิขสิทธิ์ติดเข้าไป

---

## ขั้นตอนที่ 2: เชื่อมต่อกับ Cloudflare Pages

1. เข้าสู่ระบบ [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. เลือกเมนู **Workers & Pages** → กด **Create** → เลือกแท็บ **Pages** → กด **Connect to Git**
3. เลือกบัญชี GitHub และเลือก Repository `thai-game-patch-library`
4. กด **Begin setup**

---

## ขั้นตอนที่ 3: ตั้งค่า Build Configuration

กรอกค่าตามตารางด้านล่าง:

| หัวข้อ | ค่าที่ต้องตั้ง |
| :--- | :--- |
| **Project name** | `thai-game-patch-library` (หรือชื่อที่ต้องการ) |
| **Production branch** | `main` |
| **Framework preset** | `Astro` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |

*(หากต้องการระบุเวอร์ชัน Node.js สามารถเพิ่ม Environment Variable: `NODE_VERSION` = `20` ได้ในส่วน Environment variables)*

5. กด **Save and Deploy**

---

## ขั้นตอนที่ 4: ตรวจสอบเว็บไซต์ออนไลน์

- Cloudflare Pages จะดึงโค้ดจาก GitHub รัน `npm run build` และเผยแพร่โฟลเดอร์ `dist/` ให้อัตโนมัติภายในประมาณ 1–2 นาที
- เมื่อเสร็จสิ้น คุณจะได้รับ URL ฟรี เช่น:
  `https://thai-game-patch-library.pages.dev`
- ในอนาคต ทุกครั้งที่คุณเพิ่มเกมใหม่หรืออัปเดตลิงก์แพตช์ใน `src/data/games.ts` แล้ว `git push` ขึ้น branch `main` ทาง Cloudflare Pages จะ build และอัปเดตเว็บไซต์ให้อัตโนมัติทันที

---

## การตั้งค่าโดเมนส่วนตัว (ตัวเลือกเพิ่มเติมในอนาคต)

ไม่จำเป็นต้องทำในขั้นเริ่มต้น แต่หากในอนาคตคุณมีโดเมนของตัวเอง สามารถเพิ่มได้ฟรีใน Cloudflare Pages → แท็บ **Custom domains** → **Set up a custom domain**
