export type GameStatus =
  | 'released'
  | 'playable_pending_patch'
  | 'in_progress'
  | 'beta'
  | 'archived';

export interface PatchFile {
  /** ชื่อไฟล์แพตช์ เช่น real-robot-battle-line-th-v1.0.bps */
  filename: string;
  /** รูปแบบแพตช์ เช่น BPS, PPF, IPS, UPS, ZIP */
  format: 'BPS' | 'PPF' | 'IPS' | 'UPS' | 'ZIP' | string;
  /** เวอร์ชันของแพตช์ */
  version: string;
  /** URL จริงจาก GitHub Releases เท่านั้น (ห้ามใส่ลิงก์ปลอม) */
  downloadUrl: string | null;
  /** ขนาดไฟล์เมื่อทราบแล้ว เช่น "4.2 MB" หรือ null หากยังไม่ทราบ */
  fileSize: string | null;
  /** วันที่เผยแพร่ (YYYY-MM-DD) หรือ null หากยังไม่เผยแพร่ */
  releaseDate: string | null;
  /** หมายเหตุเพิ่มเติมสำหรับไฟล์นี้ */
  notes?: string;
}

export interface OriginalRomRequirements {
  /** โซน/รุ่นของเกมต้นฉบับ เช่น Japan (NTSC-J) */
  region: string;
  /** รหัสแผ่นหรือรหัสตลับเมื่อยืนยันแล้ว เช่น SLPS-XXXXX หรือ null */
  serialNumber: string | null;
  /** รุ่น/Revision เมื่อยืนยันแล้ว หรือ null */
  revision: string | null;
  /** รูปแบบไฟล์เกมต้นฉบับที่รองรับ เช่น BIN/CUE, ISO, SFC */
  fileFormat: string;
  /** หมายเหตุเพิ่มเติม */
  notes?: string;
}

export interface RomChecksums {
  verified: boolean;
  crc32: string | null;
  md5: string | null;
  sha1: string | null;
  sha256: string | null;
  /** คำอธิบายสถานะการตรวจสอบ Checksum */
  note?: string;
}

export interface CreditEntry {
  role: string;
  name: string;
}

export interface ChangelogEntry {
  version: string;
  date: string | null;
  changes: string[];
}

export interface ScreenshotItem {
  src: string;
  caption: string;
}

export interface WebPatcherConfig {
  /** เปิดใช้งานเครื่องมือแพตช์ออนไลน์หรือไม่ */
  enabled: boolean;
  /** รูปแบบแพตช์ (ปัจจุบันรองรับ BPS) */
  format: 'BPS';
  /** เวอร์ชันแพตช์ เช่น 1.0 */
  patchVersion: string;
  /** เส้นทางไฟล์แพตช์ใน public/ เช่น /patches/real-robot-battle-line/thai-v1.0.bps */
  patchAssetUrl: string;
  /** ขนาดไฟล์แพตช์ (ไบต์) */
  patchFileSizeBytes: number;
  /** ค่า Patch CRC32 ที่ยืนยันแล้วจากไฟล์ BPS จริง */
  patchCrc32: string;
  /** ขนาดไฟล์ต้นฉบับที่รองรับ (ไบต์) */
  expectedSourceSizeBytes: number;
  /** ค่า Source CRC32 ที่ยืนยันแล้วจากไฟล์ BPS จริง */
  expectedSourceCrc32: string;
  /** ขนาดไฟล์ผลลัพธ์ที่คาดหวัง (ไบต์) */
  expectedTargetSizeBytes: number;
  /** ค่า Target CRC32 ที่ยืนยันแล้วจากไฟล์ BPS จริง */
  expectedTargetCrc32: string;
  /** ชื่อไฟล์ BIN ที่ดาวน์โหลดออก */
  outputBinFilename: string;
  /** ชื่อไฟล์ CUE ที่ดาวน์โหลดออก */
  outputCueFilename: string;
  /** คำอธิบายไฟล์ต้นฉบับที่ผู้ใช้ต้องเลือก */
  sourceFileLabel: string;
  /** รูปแบบ Track ใน CUE สำหรับ Track 1 (เช่น MODE2/2352) */
  cueTrackMode: string;
  /** หมายเหตุเกี่ยวกับ CUE (เช่น กรณีแผ่นมีแทร็กเสียงเพิ่มเติม) */
  cueNote?: string;
}

export interface HdRemasterPackConfig {
  title: string;
  version: string;
  filename: string;
  downloadUrl: string;
  fileSize: string;
  releaseDate: string;
  summary: string;
  highlights: string[];
  installSteps: string[];
  compatibilityNote?: string;
}

export interface GameEntry {
  id: string;
  slug: string;
  title: string;
  originalTitle: string;
  platform: string;
  originalLanguage: string;
  targetLanguage: string;
  translationType: string;
  version: string;
  status: GameStatus;
  featured?: boolean;
  description: string;
  translationScope: string[];
  credits: CreditEntry[];
  /** เส้นทางรูปปกใน public/ เช่น "/images/games/slug/cover.webp" หรือ null เพื่อใช้ภาพ Placeholder */
  coverImage: string | null;
  screenshots: ScreenshotItem[];
  patchFiles: PatchFile[];
  /** การตั้งค่าระบบแพตช์ในเบราว์เซอร์ (ถ้ามี) */
  webPatcher?: WebPatcherConfig;
  /** แพ็กเสริม HD Remaster แยกดาวน์โหลดเป็น .zip (ถ้ามี) */
  hdRemasterPack?: HdRemasterPackConfig;
  originalRomRequirements: OriginalRomRequirements;
  checksums: RomChecksums;
  installationGuide: string[];
  knownIssues: string[];
  changelog: ChangelogEntry[];
  /** วันที่เผยแพร่แพตช์สาธารณะ (YYYY-MM-DD) หรือ null หากยังไม่เผยแพร่ */
  releaseDate: string | null;
  /** วันที่อัปเดตข้อมูลล่าสุด (YYYY-MM-DD) */
  lastUpdated: string;
}

export type UpdateCategory = 'new_translation' | 'patch_update' | 'bug_fix' | 'announcement';

export interface UpdateEntry {
  id: string;
  date: string;
  category: UpdateCategory;
  title: string;
  summary: string;
  details: string[];
  relatedGameSlug?: string;
  relatedGameTitle?: string;
}

export const STATUS_META: Record<
  GameStatus,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  released: {
    label: 'เผยแพร่แพตช์แล้ว',
    shortLabel: 'พร้อมดาวน์โหลด',
    badgeClass: 'badge-ready',
  },
  playable_pending_patch: {
    label: 'เล่นได้แล้ว / รอเจอบัค',
    shortLabel: 'เล่นได้แล้ว / รอเจอบัค',
    badgeClass: 'badge-ready',
  },
  beta: {
    label: 'เวอร์ชันทดสอบ (Beta)',
    shortLabel: 'ทดสอบ (Beta)',
    badgeClass: 'badge-wip',
  },
  in_progress: {
    label: 'กำลังดำเนินการแปล',
    shortLabel: 'กำลังแปล',
    badgeClass: 'badge-wip',
  },
  archived: {
    label: 'จัดเก็บถาวร',
    shortLabel: 'จัดเก็บถาวร',
    badgeClass: 'badge',
  },
};

export const UPDATE_CATEGORY_META: Record<
  UpdateCategory,
  { label: string; badgeClass: string }
> = {
  new_translation: { label: 'โปรเจกต์แปลใหม่', badgeClass: 'badge-copper' },
  patch_update: { label: 'อัปเดตแพตช์', badgeClass: 'badge-ready' },
  bug_fix: { label: 'แก้ไขบั๊ก', badgeClass: 'badge-wip' },
  announcement: { label: 'ประกาศจากหอสมุด', badgeClass: 'badge-platform' },
};

export function hasAvailableDownload(game: GameEntry): boolean {
  const hasFileUrl = game.patchFiles.some(
    (file) => typeof file.downloadUrl === 'string' && file.downloadUrl.trim().length > 0
  );
  const hasWebPatcher = Boolean(game.webPatcher?.enabled && game.webPatcher?.patchAssetUrl);
  return hasFileUrl || hasWebPatcher;
}

export function formatThaiDate(isoDate: string | null): string {
  if (!isoDate) return 'ยังไม่กำหนดวันเผยแพร่';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed);
}
