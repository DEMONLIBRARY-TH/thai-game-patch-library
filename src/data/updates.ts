import type { UpdateEntry } from './types';

export const UPDATES: UpdateEntry[] = [
  {
    id: 'upd-2027-01-02-london-seirei-v0-9',
    date: '2027-01-02',
    category: 'new_translation',
    title: 'เพิ่มเกมใหม่เข้าสู่คลัง: London Seirei Tanteidan (PlayStation 1) — แปลไทยสมบูรณ์ เล่นจบ EP 1',
    summary:
      'เปิดหน้าข้อมูลและระบบแพตช์ภาษาไทยออนไลน์สำหรับเกม London Seirei Tanteidan เวอร์ชัน 0.9 แปลภาษาไทยสมบูรณ์และเล่นจบ EP 1 ได้แล้ว (สถานะ: เล่นได้แล้ว / รอเจอบัค)',
    details: [
      'แปลไทยสมบูรณ์ในส่วน EP 1 สามารถเล่นจบ EP 1 ได้แล้ว',
      'รองรับการแพตช์ไฟล์ BIN ภาษาญี่ปุ่น (ขนาด 273,721,056 ไบต์) ออนไลน์ผ่านเบราว์เซอร์ได้ทันที',
      'เพิ่มภาพปกและภาพตัวอย่างภาษาไทยในเกม 3 ภาพ พร้อมกล่องแจ้งบัคส่วนตัวสำหรับผู้เล่น',
    ],
    relatedGameSlug: 'london-seirei-tanteidan',
    relatedGameTitle: 'London Seirei Tanteidan',
  },
  {
    id: 'upd-2026-12-28-rrbl-v1-11-hd',
    date: '2026-12-28',
    category: 'patch_update',
    title: 'อัปเดตแพตช์ภาษาไทย v1.11 + เปิดให้ดาวน์โหลด HD Remaster Pack สำหรับ Real Robot Battle Line',
    summary:
      'อัปเดตแพตช์ภาษาไทยบนระบบแพตช์ออนไลน์เป็นเวอร์ชัน 1.11 พร้อมเปิดให้ดาวน์โหลดชุดเสริม HD Remaster Pack (.zip, 94.2 MB) สำหรับ DuckStation แยกเพิ่มเติม',
    details: [
      'แพตช์ภาษาไทย v1.11 พร้อมใช้งานบนระบบแพตช์ออนไลน์ทันที (ใช้ไฟล์ BIN ต้นฉบับภาษาญี่ปุ่นชุดเดิม)',
      'เพิ่มส่วนดาวน์โหลดแยกสำหรับ RRBL_HD_Remaster_Pack.zip (ภาพ HD 4x 443 ไฟล์ + ตั้งค่าโหลดไว 8 เท่าสำหรับ DuckStation)',
      'อัปเดตภาพตัวอย่างในเกมชุดใหม่ครบทั้ง 4 ภาพ',
    ],
    relatedGameSlug: 'real-robot-battle-line',
    relatedGameTitle: 'Real Robot Battle Line',
  },
  {
    id: 'upd-2026-12-26-rrbl-v1-1',
    date: '2026-12-26',
    category: 'patch_update',
    title: 'อัปเดตแพตช์ภาษาไทย Real Robot Battle Line เวอร์ชัน 1.1',
    summary:
      'อัปเดตไฟล์แพตช์ภาษาไทยสำหรับ Real Robot Battle Line บนระบบแพตช์ออนไลน์เป็นเวอร์ชัน 1.1 พร้อมใช้งานทันทีผ่านเบราว์เซอร์',
    details: [
      'รองรับไฟล์ต้นฉบับภาษาญี่ปุ่นชุดเดิม (Source CRC32: 62136F9C)',
      'อัปเดตแพตช์เป็น v1.1 และยืนยันความถูกต้องของ Target CRC32 แล้ว',
    ],
    relatedGameSlug: 'real-robot-battle-line',
    relatedGameTitle: 'Real Robot Battle Line',
  },
  {
    id: 'upd-2026-12-26-rrbl-status',
    date: '2026-12-26',
    category: 'new_translation',
    title: 'เพิ่มรายการแรกเข้าสู่คลัง: Real Robot Battle Line (PlayStation 1)',
    summary:
      'เปิดหน้าข้อมูลโปรเจกต์แฟนแปลภาษาไทยของ Real Robot Battle Line บนเครื่อง PlayStation 1 ซึ่งปัจจุบันตัวเกมสามารถเล่นได้แล้ว และอยู่ระหว่างการตรวจสอบขั้นสุดท้ายก่อนปล่อยแพตช์สาธารณะ',
    details: [
      'ขอบเขตการแปลประกอบด้วยบทสนทนาเนื้อเรื่องหลัก ประวัติตัวละคร คำอธิบายหุ่นรบ บทสนทนาในฉากต่อสู้ และระบบแสดงผลฟอนต์ภาษาไทย',
      'หมายเหตุ: วิดีโอเปิดเกม (Opening Movie) ยังมีซับไตเติลภาษาอังกฤษฝังอยู่และยังไม่ได้แทนที่ด้วยภาษาไทย',
      'กำลังจัดแพ็กเกจไฟล์แพตช์และยืนยันค่า Checksum ของไฟล์ต้นฉบับก่อนอัปโหลดขึ้น GitHub Releases',
    ],
    relatedGameSlug: 'real-robot-battle-line',
    relatedGameTitle: 'Real Robot Battle Line',
  },
  {
    id: 'upd-2026-12-26-library-launch',
    date: '2026-12-26',
    category: 'announcement',
    title: 'เปิดตัวหอสมุดดิจิทัล Thai Game Patch Library',
    summary:
      'จัดตั้งคลังจัดเก็บแพตช์แปลภาษาไทยสำหรับเกมคลาสสิกในรูปแบบเว็บไซต์สแตติก เพื่อการอนุรักษ์ผลงานแฟนแปลอย่างเป็นระบบและโปร่งใส',
    details: [
      'เผยแพร่เฉพาะไฟล์แพตช์ภาษาไทย ข้อมูลการตรวจสอบไฟล์ต้นฉบับ และคู่มือการติดตั้งเท่านั้น ไม่มีการแจกจ่ายไฟล์ ROM หรือ ISO ที่มีลิขสิทธิ์',
      'ออกแบบโครงสร้างข้อมูลแยกจากหน้าเว็บเพื่อรองรับการเพิ่มเกมแปลในอนาคตได้ง่าย',
      'รองรับการค้นหา กรองตามแพลตฟอร์ม และติดตามประวัติเวอร์ชันของแต่ละโปรเจกต์',
    ],
  },
];
