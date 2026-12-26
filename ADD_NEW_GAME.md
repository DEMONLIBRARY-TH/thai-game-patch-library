# คู่มือการเพิ่มเกมใหม่และอัปเดตลิงก์แพตช์ (ADD_NEW_GAME.md)

เว็บไซต์ **Thai Game Patch Library** แยกข้อมูลเกมออกจากโค้ดหน้าเว็บอย่างชัดเจน
เมื่อต้องการเพิ่มเกมใหม่หรืออัปเดตลิงก์แพตช์ คุณ**ไม่จำเป็นต้องเขียนหน้า HTML/Astro ใหม่** ระบบจะสร้างหน้าเกม (`/games/<slug>/`), เพิ่มการ์ดในคลังเกม, และอัปเดตตัวกรองแพลตฟอร์มให้อัตโนมัติ

---

## ขั้นตอนที่ 1: เตรียมรูปภาพ (ถ้ามี)

> **ข้อควรระวัง:** ห้ามใช้ภาพปกเกมที่มีลิขสิทธิ์โดยไม่ได้รับอนุญาต หากยังไม่มีภาพที่เหมาะสม ให้ตั้งค่า `coverImage: null` ระบบจะแสดงภาพสัญลักษณ์แบบ Gothic × Modern แทนโดยอัตโนมัติ

หากมีรูปปกหรือภาพตัวอย่างที่ถูกต้องตามสิทธิ์แล้ว:
1. สร้างโฟลเดอร์ตาม `slug` ของเกมที่ `public/images/games/<slug>/`
   เช่น `public/images/games/real-robot-battle-line/`
2. วางไฟล์รูปภาพ เช่น `cover.webp`, `screen-01.webp`, `screen-02.webp`
3. อ้างอิงในข้อมูลเกมด้วยเส้นทางที่ขึ้นต้นด้วย `/` เช่น `"/images/games/real-robot-battle-line/cover.webp"`

---

## ขั้นตอนที่ 2: อัปโหลดไฟล์แพตช์ขึ้น GitHub Releases (เมื่อพร้อมเผยแพร่)

> **ห้าม commit ไฟล์แพตช์ขนาดใหญ่ หรือไฟล์ ROM/ISO ลงใน source repository โดยตรง**

1. ไปที่ GitHub Repository ของโปรเจกต์
2. เปิดแท็บ **Releases** → กด **Draft a new release**
3. สร้าง Tag เวอร์ชัน เช่น `rrbl-v1.0` หรือ `v1.0.0`
4. แนบไฟล์แพตช์ที่ตรวจสอบแล้ว (`.bps`, `.ppf`, `.ips`, `.ups`, หรือ `.zip`) ในส่วน **Attach binaries**
5. กด **Publish release**
6. คลิกขวาที่ลิงก์ไฟล์แพตช์ในหน้ารีลีสแล้วเลือก **Copy link address**
   จะได้ URL ในลักษณะ:
   ```text
   https://github.com/<username>/<repo>/releases/download/<tag>/<filename>.bps
   ```

---

## ขั้นตอนที่ 3: เพิ่มข้อมูลเกมใน `src/data/games.ts`

เปิดไฟล์ `src/data/games.ts` และเพิ่มอ็อบเจกต์ใหม่ลงในอาร์เรย์ `GAMES`:

```ts
  {
    id: 'snes-example-game',
    slug: 'example-game',
    title: 'Example Game Title',
    originalTitle: 'ชื่อภาษาญี่ปุ่นหรือชื่อต้นฉบับ',
    platform: 'Super Famicom',
    originalLanguage: 'ภาษาญี่ปุ่น (Japanese)',
    targetLanguage: 'ภาษาไทย (Thai)',
    translationType: 'แฟนแปล (Fan Translation)',
    version: 'v1.0',
    status: 'released', // 'released' | 'playable_pending_patch' | 'beta' | 'in_progress' | 'archived'
    featured: false,
    description: 'คำอธิบายสั้นๆ เกี่ยวกับเกมและโปรเจกต์แปลภาษาไทย...',
    translationScope: [
      'บทสนทนาเนื้อเรื่องหลัก',
      'เมนูและหน้าจอไอเท็ม',
      'ฟอนต์ภาษาไทย',
    ],
    credits: [
      { role: 'ผู้แปลและปรับแต่งข้อความ', name: 'ชื่อผู้แปล' },
    ],
    coverImage: null, // หรือ '/images/games/example-game/cover.webp'
    screenshots: [
      // { src: '/images/games/example-game/screen-01.webp', caption: 'คำอธิบายภาพ' },
    ],
    patchFiles: [
      {
        filename: 'example-game-th-v1.0.bps',
        format: 'BPS',
        version: 'v1.0',
        downloadUrl: 'https://github.com/<username>/<repo>/releases/download/example-v1.0/example-game-th-v1.0.bps',
        fileSize: '128 KB',
        releaseDate: '2026-12-26',
        notes: 'ใช้กับไฟล์ต้นฉบับโซนญี่ปุ่นเท่านั้น',
      },
    ],
    originalRomRequirements: {
      region: 'Japan (NTSC-J)',
      serialNumber: 'SHVC-XXXX', // หรือ null หากยังไม่ยืนยัน
      revision: 'Rev 0',         // หรือ null หากยังไม่ยืนยัน
      fileFormat: 'SFC (No-Intro, unheadered)',
      notes: 'หมายเหตุเพิ่มเติม (ถ้ามี)',
    },
    checksums: {
      verified: true, // ตั้งเป็น false หากยังไม่ตรวจสอบ
      crc32: 'XXXXXXXX',
      md5: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      sha1: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      sha256: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      note: 'ตรวจสอบกับไฟล์ต้นฉบับ No-Intro แล้ว',
    },
    installationGuide: [
      'เตรียมไฟล์เกมต้นฉบับที่คุณครอบครองอย่างถูกกฎหมาย',
      'ตรวจสอบค่า Checksum ให้ตรงกับที่ระบุในหน้านี้',
      'ใช้โปรแกรม Flips แพตช์ไฟล์ .bps เข้ากับไฟล์ต้นฉบับ',
    ],
    knownIssues: [
      'ระบุข้อจำกัดหรือปัญหาที่ทราบอย่างตรงไปตรงมา',
    ],
    changelog: [
      {
        version: 'v1.0',
        date: '2026-12-26',
        changes: ['เผยแพร่แพตช์ภาษาไทยเวอร์ชันแรก'],
      },
    ],
    releaseDate: '2026-12-26', // หรือ null หากยังไม่เผยแพร่
    lastUpdated: '2026-12-26',
  },
```

### กฎสำคัญในการกรอกข้อมูล
- **ห้ามสร้างลิงก์ปลอม:** หากยังไม่มี URL จริงจาก GitHub Releases ให้เว้น `patchFiles: []` หรือตั้ง `downloadUrl: null` เว็บไซต์จะแสดงสถานะ *"กำลังเตรียมแพตช์ดาวน์โหลด"* โดยอัตโนมัติ
- **ห้ามสมมติค่า Checksum:** หากยังไม่ได้ตรวจสอบไฟล์ต้นฉบับ ให้ตั้ง `verified: false` และใส่ `null` ในช่องแฮชที่ยังไม่ทราบ

---

## ขั้นตอนที่ 4: เพิ่มบันทึกอัปเดตใน `src/data/updates.ts` (แนะนำ)

เปิดไฟล์ `src/data/updates.ts` และเพิ่มรายการข่าวสารใหม่ไว้ด้านบนสุดของอาร์เรย์ `UPDATES` เพื่อให้ผู้เข้าชมเห็นการอัปเดตบนหน้าแรกและหน้า `/updates/`

---

## ขั้นตอนที่ 5: ทดสอบและเผยแพร่

```powershell
# ทดสอบ build ตรวจสอบความถูกต้องของ TypeScript และหน้าเว็บ
npm.cmd run build

# เปิดดูผลลัพธ์บนเครื่อง
npm.cmd run preview
```

เมื่อตรวจสอบเรียบร้อยแล้ว ให้ `git add`, `git commit`, และ `git push` ขึ้น GitHub — หากเชื่อมต่อกับ Cloudflare Pages ไว้แล้ว เว็บไซต์จะอัปเดตให้อัตโนมัติ
