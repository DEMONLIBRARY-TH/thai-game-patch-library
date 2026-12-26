import type { GameEntry } from './types';

/**
 * ฐานข้อมูลหลักของคลังเกมแปลภาษาไทย (ห้องสมุดปีศาจ / Thai Game Patch Library)
 *
 * แนวทางการเพิ่มเกมใหม่:
 * 1. เพิ่มอ็อบเจกต์ GameEntry ใหม่ลงในอาร์เรย์ GAMES ด้านล่าง
 * 2. เพิ่มรูปภาพ (ถ้ามี) ไว้ใน public/images/games/<slug>/
 * 3. ใส่ URL จริงจาก GitHub Releases ลงใน patchFiles หรือกำหนด webPatcher เมื่อแพตช์พร้อมเผยแพร่เท่านั้น
 *    (ห้ามสร้างลิงก์ปลอมหรือค่า Checksum ที่ยังไม่ได้ตรวจสอบ)
 *
 * อ่านขั้นตอนฉบับเต็มได้ที่ ADD_NEW_GAME.md
 */
export const GAMES: GameEntry[] = [
  {
    id: 'ps1-real-robot-battle-line',
    slug: 'real-robot-battle-line',
    title: 'Real Robot Battle Line',
    originalTitle: 'リアルロボット戦線 (Real Robot Sensen)',
    platform: 'PlayStation 1',
    originalLanguage: 'ภาษาญี่ปุ่น (Japanese)',
    targetLanguage: 'ภาษาไทย (Thai)',
    translationType: 'แฟนแปล (Fan Translation)',
    version: '1.1',
    status: 'playable_pending_patch',
    featured: true,
    description:
      'โปรเจกต์แฟนแปลภาษาไทยสำหรับเกม Real Robot Battle Line บนเครื่อง PlayStation 1 เกมแนววางแผนการรบที่รวมหุ่นยนต์สายเรียลโรบ็อตคลาสสิกหลายเรื่องเข้าไว้ด้วยกัน โปรเจกต์นี้มุ่งเน้นการแปลเนื้อเรื่อง ข้อมูลตัวละคร คำอธิบายหุ่นรบ และบทสนทนาในฉากต่อสู้ พร้อมระบบแสดงผลฟอนต์ภาษาไทยภายในเกม ปัจจุบันรองรับการแพตช์ภาษาไทย v1.1 ออนไลน์ผ่านเบราว์เซอร์ได้ทันทีจากหน้านี้',
    translationScope: [
      'บทสนทนาเนื้อเรื่องหลัก (Main story dialogue)',
      'ประวัติและข้อมูลตัวละคร (Character profiles)',
      'คำอธิบายหุ่นรบและโมบิลสูท (Mobile suit descriptions)',
      'บทสนทนาระหว่างการต่อสู้ (Battle dialogue)',
      'ระบบรองรับการแสดงผลฟอนต์ภาษาไทย (Thai font rendering support)',
    ],
    credits: [
      {
        role: 'เจ้าของโปรเจกต์และผู้แปลภาษาไทย',
        name: 'ห้องสมุดปีศาจ (Demon Library)',
      },
      {
        role: 'การตรวจสอบและจัดทำแพตช์',
        name: 'ห้องสมุดปีศาจ (v1.1 BPS Verified)',
      },
    ],
    coverImage: '/images/games/Real_Robot_Battle_Line_Box.webp',
    screenshots: [
      {
        src: '/images/games/real-robot-battle-line/screen-01.png',
        caption: 'ตัวอย่างภาษาไทยในเกม #1',
      },
      {
        src: '/images/games/real-robot-battle-line/screen-02.png',
        caption: 'ตัวอย่างภาษาไทยในเกม #2',
      },
      {
        src: '/images/games/real-robot-battle-line/screen-03.png',
        caption: 'ตัวอย่างภาษาไทยในเกม #3',
      },
      {
        src: '/images/games/real-robot-battle-line/screen-04.png',
        caption: 'ตัวอย่างภาษาไทยในเกม #4',
      },
    ],
    patchFiles: [],
    webPatcher: {
      enabled: true,
      format: 'BPS',
      patchVersion: '1.1',
      patchAssetUrl: 'https://raw.githubusercontent.com/DEMONLIBRARY-TH/thai-game-patch-library/main/patch-assets/real-robot-battle-line/thai-v1.1.bps',
      patchFileSizeBytes: 43645850,
      patchCrc32: 'B09E5B98',
      expectedSourceSizeBytes: 350640864,
      expectedSourceCrc32: '62136F9C',
      expectedTargetSizeBytes: 350640864,
      expectedTargetCrc32: 'A59CEBA9',
      outputBinFilename: 'Real Robot Battle Line (Thai v1.1).bin',
      outputCueFilename: 'Real Robot Battle Line (Thai v1.1).cue',
      sourceFileLabel: 'ไฟล์ BIN ต้นฉบับภาษาญี่ปุ่น (Track 1, ขนาด 350,640,864 ไบต์)',
      cueTrackMode: 'MODE2/2352',
      cueNote:
        'ไฟล์ .cue ที่สร้างขึ้นกำหนดโครงสร้าง Track 01 (MODE2/2352, 149,082 sectors) ให้ตรงกับไฟล์ .bin ภาษาไทยที่ดาวน์โหลด หากแผ่นเกมต้นฉบับของคุณมีแทร็กเสียง CDDA (Track 02 เป็นต้นไป) แยกไฟล์อยู่ ให้ใช้ไฟล์ .cue เดิมของคุณโดยเปลี่ยนเฉพาะชื่อไฟล์ในบรรทัด Track 01 ให้ตรงกับชื่อไฟล์ภาษาไทยที่ดาวน์โหลด',
    },
    originalRomRequirements: {
      region: 'Japan (NTSC-J)',
      serialNumber: null,
      revision: null,
      fileFormat: 'PlayStation 1 BIN (Track 1, MODE2/2352, ขนาด 350,640,864 ไบต์)',
      notes:
        'ต้องเป็นไฟล์ Track 1 ต้นฉบับภาษาญี่ปุ่นที่มีขนาด 350,640,864 ไบต์ และค่า CRC32 ตรงกับ 62136F9C ตามที่ยืนยันจากไฟล์แพตช์ v1.1',
    },
    checksums: {
      verified: true,
      crc32: '62136F9C',
      md5: null,
      sha1: null,
      sha256: null,
      note: 'ยืนยันค่า Source CRC32 (62136F9C), Target CRC32 (A59CEBA9) และ Patch CRC32 (B09E5B98) จากไฟล์ thai-v1.1.bps จริงแล้ว (MD5 / SHA-1 / SHA-256 ยังไม่ระบุ)',
    },
    installationGuide: [
      'เตรียมไฟล์อิมเมจ BIN ต้นฉบับภาษาญี่ปุ่น (Track 1, ขนาด 350,640,864 ไบต์) ของเกม Real Robot Battle Line ที่คุณครอบครองอย่างถูกกฎหมาย',
      'ใช้เครื่องมือ "แพตช์ภาษาไทยออนไลน์" ในหน้านี้ เลือกไฟล์ BIN ต้นฉบับจากเครื่องของคุณ (ไฟล์จะถูกประมวลผลในเบราว์เซอร์เท่านั้น ไม่มีการอัปโหลด)',
      'กดปุ่ม "ตรวจสอบและแพตช์ภาษาไทย" รอระบบตรวจสอบ CRC32 และประมวลผลแพตช์ v1.1 จนเสร็จสมบูรณ์',
      'ดาวน์โหลดไฟล์ .bin ภาษาไทย และไฟล์ .cue คู่กัน แล้วนำไปวางไว้ในโฟลเดอร์เดียวกัน',
      'เปิดโปรแกรม DuckStation (หรืออีมูเลเตอร์ PS1 ที่รองรับ) แล้วเลือกเปิดไฟล์ .cue เพื่อเริ่มเล่น',
    ],
    knownIssues: [
      'วิดีโอเปิดเกม (Opening Movie) ยังคงมีซับไตเติลภาษาอังกฤษฝังอยู่ในตัววิดีโอ และยังไม่ได้แทนที่ด้วยซับไตเติลภาษาไทย',
      'การแพตช์ไฟล์ขนาด ~350 MB บนเบราว์เซอร์แนะนำให้ใช้คอมพิวเตอร์ (เบราว์เซอร์ 64-bit เช่น Chrome, Edge หรือ Firefox) เพื่อหลีกเลี่ยงข้อจำกัดด้านหน่วยความจำ (RAM) ของอุปกรณ์พกพา',
    ],
    changelog: [
      {
        version: 'v1.1',
        date: '2026-12-26',
        changes: [
          'อัปเดตแพตช์ภาษาไทยเป็นเวอร์ชัน v1.1 (Target CRC32: A59CEBA9, Patch CRC32: B09E5B98)',
        ],
      },
      {
        version: 'v1.0 (In-Browser Web Patcher)',
        date: '2026-12-26',
        changes: [
          'เปิดใช้งานระบบ "แพตช์ภาษาไทยออนไลน์" ด้วยไฟล์แพตช์ BPS v1.0 (ประมวลผลในเบราว์เซอร์ 100% พร้อมตรวจสอบ Source/Patch/Target CRC32)',
          'เพิ่มภาพปกเกม Real Robot Battle Line และยืนยันค่า Source CRC32 (62136F9C) และ Target CRC32 (1DDFBFDD)',
        ],
      },
      {
        version: 'บันทึกเริ่มต้นในหอสมุด',
        date: '2026-12-26',
        changes: [
          'บันทึกข้อมูลโปรเจกต์ Real Robot Battle Line เข้าสู่หอสมุดเป็นรายการแรก',
          'ครอบคลุมเนื้อเรื่องหลัก ประวัติตัวละคร คำอธิบายหุ่นรบ บทสนทนาในฉากต่อสู้ และการแสดงผลฟอนต์ภาษาไทย',
        ],
      },
    ],
    releaseDate: '2026-12-26',
    lastUpdated: '2026-12-26',
  },
];

export function getGameBySlug(slug: string): GameEntry | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export function getAllPlatforms(): string[] {
  return Array.from(new Set(GAMES.map((game) => game.platform))).sort((a, b) =>
    a.localeCompare(b, 'en')
  );
}

export function getFeaturedGame(): GameEntry | undefined {
  return GAMES.find((game) => game.featured) ?? GAMES[0];
}
