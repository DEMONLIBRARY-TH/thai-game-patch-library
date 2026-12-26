/**
 * Standards-compliant BPS (Beat Patch System v1) implementation.
 * Reference specification: byuu / near's BPS file format specification.
 *
 * Supports:
 * - Magic header "BPS1"
 * - Variable-length integers (safe up to Number.MAX_SAFE_INTEGER)
 * - Optional UTF-8 metadata
 * - All 4 BPS actions: SourceRead (0), TargetRead (1), SourceCopy (2), TargetCopy (3)
 * - IEEE 802.3 CRC32 verification for patch, source, and target
 */

export type BpsErrorCode =
  | 'INVALID_MAGIC'
  | 'PATCH_TOO_SMALL'
  | 'PATCH_CRC_MISMATCH'
  | 'SOURCE_SIZE_MISMATCH'
  | 'SOURCE_CRC_MISMATCH'
  | 'TARGET_CRC_MISMATCH'
  | 'CORRUPT_PATCH'
  | 'OUT_OF_MEMORY';

export class BpsError extends Error {
  readonly code: BpsErrorCode;
  readonly details?: Record<string, string | number>;

  constructor(code: BpsErrorCode, message: string, details?: Record<string, string | number>) {
    super(message);
    this.name = 'BpsError';
    this.code = code;
    this.details = details;
  }
}

export interface BpsHeader {
  sourceSize: number;
  targetSize: number;
  metadataSize: number;
  metadata: string;
  actionsOffset: number;
  footerOffset: number;
  sourceCRC: number;
  targetCRC: number;
  patchCRC: number;
}

export interface BpsApplyResult {
  target: Uint8Array;
  sourceCRC: number;
  targetCRC: number;
  patchCRC: number;
  metadata: string;
}

// Precomputed IEEE 802.3 CRC32 lookup table
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32Update(crc: number, bytes: Uint8Array, start = 0, end = bytes.length): number {
  let c = crc >>> 0;
  for (let i = start; i < end; i++) {
    c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return c >>> 0;
}

export function crc32Compute(bytes: Uint8Array, start = 0, end = bytes.length): number {
  return (crc32Update(0xffffffff, bytes, start, end) ^ 0xffffffff) >>> 0;
}

export function formatCrc32(crc: number): string {
  return (crc >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

function readUInt32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

class BpsReader {
  private readonly bytes: Uint8Array;
  private readonly limit: number;
  offset: number;

  constructor(bytes: Uint8Array, startOffset: number, limit: number) {
    this.bytes = bytes;
    this.offset = startOffset;
    this.limit = limit;
  }

  readVarInt(): number {
    let data = 0;
    let shift = 1;
    while (true) {
      if (this.offset >= this.limit) {
        throw new BpsError('CORRUPT_PATCH', 'ข้อมูลแพตช์ไม่สมบูรณ์ (สิ้นสุดไฟล์ก่อนกำหนดขณะอ่านจำนวนเต็ม)');
      }
      const x = this.bytes[this.offset++];
      data += (x & 0x7f) * shift;
      if (x & 0x80) break;
      shift *= 128;
      data += shift;
      if (!Number.isSafeInteger(data)) {
        throw new BpsError('CORRUPT_PATCH', 'ค่าขนาดหรือตำแหน่งในแพตช์เกินขอบเขตที่รองรับ');
      }
    }
    return data;
  }
}

export function parseBpsHeader(patch: Uint8Array): BpsHeader {
  // Minimum valid BPS: 4 (BPS1) + 3 (varints) + 12 (3x CRC32) = 19 bytes
  if (patch.length < 19) {
    throw new BpsError('PATCH_TOO_SMALL', 'ไฟล์แพตช์มีขนาดเล็กเกินไปหรือไม่สมบูรณ์');
  }

  // Check "BPS1" magic
  if (patch[0] !== 0x42 || patch[1] !== 0x50 || patch[2] !== 0x53 || patch[3] !== 0x31) {
    throw new BpsError('INVALID_MAGIC', 'ไฟล์แพตช์ไม่ใช่รูปแบบ BPS1 ที่ถูกต้อง');
  }

  const footerOffset = patch.length - 12;
  const reader = new BpsReader(patch, 4, footerOffset);

  const sourceSize = reader.readVarInt();
  const targetSize = reader.readVarInt();
  const metadataSize = reader.readVarInt();

  if (reader.offset + metadataSize > footerOffset) {
    throw new BpsError('CORRUPT_PATCH', 'ส่วน Metadata ของไฟล์แพตช์เสียหาย');
  }

  let metadata = '';
  if (metadataSize > 0) {
    const decoder = new TextDecoder('utf-8');
    metadata = decoder.decode(patch.subarray(reader.offset, reader.offset + metadataSize));
    reader.offset += metadataSize;
  }

  const sourceCRC = readUInt32LE(patch, footerOffset);
  const targetCRC = readUInt32LE(patch, footerOffset + 4);
  const patchCRC = readUInt32LE(patch, footerOffset + 8);

  return {
    sourceSize,
    targetSize,
    metadataSize,
    metadata,
    actionsOffset: reader.offset,
    footerOffset,
    sourceCRC,
    targetCRC,
    patchCRC,
  };
}

export function verifyBpsPatchCrc(patch: Uint8Array, header?: BpsHeader): number {
  const h = header ?? parseBpsHeader(patch);
  const computed = crc32Compute(patch, 0, patch.length - 4);
  if (computed !== h.patchCRC) {
    throw new BpsError(
      'PATCH_CRC_MISMATCH',
      `ไฟล์แพตช์เสียหาย (Patch CRC32 ไม่ตรงกัน: คาดหวัง ${formatCrc32(h.patchCRC)} แต่ได้ ${formatCrc32(computed)})`,
      { expected: formatCrc32(h.patchCRC), actual: formatCrc32(computed) }
    );
  }
  return computed;
}

export function applyBpsPatch(
  source: Uint8Array,
  patch: Uint8Array,
  options?: {
    skipSourceCrcCheck?: boolean;
    skipPatchCrcCheck?: boolean;
    onProgress?: (percent: number) => void;
  }
): BpsApplyResult {
  const header = parseBpsHeader(patch);

  if (!options?.skipPatchCrcCheck) {
    verifyBpsPatchCrc(patch, header);
  }

  if (source.length !== header.sourceSize) {
    throw new BpsError(
      'SOURCE_SIZE_MISMATCH',
      `ขนาดไฟล์ต้นฉบับไม่ตรงกับที่แพตช์กำหนด (ต้องการ ${header.sourceSize.toLocaleString()} ไบต์ แต่ได้รับ ${source.length.toLocaleString()} ไบต์)`,
      { expected: header.sourceSize, actual: source.length }
    );
  }

  if (!options?.skipSourceCrcCheck) {
    const actualSourceCrc = crc32Compute(source);
    if (actualSourceCrc !== header.sourceCRC) {
      throw new BpsError(
        'SOURCE_CRC_MISMATCH',
        `ค่า CRC32 ของไฟล์ต้นฉบับไม่ตรงกัน (ต้องการ ${formatCrc32(header.sourceCRC)} แต่ไฟล์ของคุณคือ ${formatCrc32(actualSourceCrc)})`,
        { expected: formatCrc32(header.sourceCRC), actual: formatCrc32(actualSourceCrc) }
      );
    }
  }

  let target: Uint8Array;
  try {
    target = new Uint8Array(header.targetSize);
  } catch {
    throw new BpsError(
      'OUT_OF_MEMORY',
      'หน่วยความจำ (RAM) ของเบราว์เซอร์ไม่เพียงพอสำหรับสร้างไฟล์ขนาดใหญ่ แนะนำให้ใช้เบราว์เซอร์ 64-bit บนคอมพิวเตอร์และปิดแท็บอื่นที่ไม่จำเป็น'
    );
  }

  const reader = new BpsReader(patch, header.actionsOffset, header.footerOffset);
  let outputOffset = 0;
  let sourceRelativeOffset = 0;
  let targetRelativeOffset = 0;

  const progressStep = Math.max(1, Math.floor(header.targetSize / 80));
  let nextProgressMark = progressStep;

  while (reader.offset < header.footerOffset) {
    const data = reader.readVarInt();
    const command = data & 3;
    const length = Math.floor(data / 4) + 1;

    if (outputOffset + length > header.targetSize) {
      throw new BpsError('CORRUPT_PATCH', 'คำสั่งในแพตช์เขียนข้อมูลเกินขนาดไฟล์ปลายทาง');
    }

    if (command === 0) {
      // SourceRead
      if (outputOffset + length > source.length) {
        throw new BpsError('CORRUPT_PATCH', 'SourceRead อ่านข้อมูลเกินขอบเขตไฟล์ต้นฉบับ');
      }
      target.set(source.subarray(outputOffset, outputOffset + length), outputOffset);
      outputOffset += length;
    } else if (command === 1) {
      // TargetRead
      if (reader.offset + length > header.footerOffset) {
        throw new BpsError('CORRUPT_PATCH', 'TargetRead อ่านข้อมูลเกินขอบเขตไฟล์แพตช์');
      }
      target.set(patch.subarray(reader.offset, reader.offset + length), outputOffset);
      reader.offset += length;
      outputOffset += length;
    } else if (command === 2) {
      // SourceCopy
      const rel = reader.readVarInt();
      sourceRelativeOffset += (rel & 1 ? -1 : 1) * Math.floor(rel / 2);
      if (sourceRelativeOffset < 0 || sourceRelativeOffset + length > source.length) {
        throw new BpsError('CORRUPT_PATCH', 'SourceCopy อ้างอิงตำแหน่งนอกขอบเขตไฟล์ต้นฉบับ');
      }
      target.set(
        source.subarray(sourceRelativeOffset, sourceRelativeOffset + length),
        outputOffset
      );
      sourceRelativeOffset += length;
      outputOffset += length;
    } else {
      // TargetCopy (command === 3)
      const rel = reader.readVarInt();
      targetRelativeOffset += (rel & 1 ? -1 : 1) * Math.floor(rel / 2);
      if (targetRelativeOffset < 0 || targetRelativeOffset >= outputOffset) {
        throw new BpsError('CORRUPT_PATCH', 'TargetCopy อ้างอิงตำแหน่งที่ยังไม่ได้เขียนในไฟล์ปลายทาง');
      }
      if (targetRelativeOffset + length <= outputOffset) {
        // Non-overlapping: fast copyWithin
        target.copyWithin(outputOffset, targetRelativeOffset, targetRelativeOffset + length);
        targetRelativeOffset += length;
        outputOffset += length;
      } else {
        // Overlapping RLE-style copy: must copy byte-by-byte
        for (let i = 0; i < length; i++) {
          target[outputOffset++] = target[targetRelativeOffset++];
        }
      }
    }

    if (options?.onProgress && outputOffset >= nextProgressMark) {
      const pct = Math.min(99, Math.round((outputOffset / header.targetSize) * 100));
      options.onProgress(pct);
      nextProgressMark = outputOffset + progressStep;
    }
  }

  if (outputOffset !== header.targetSize) {
    throw new BpsError(
      'CORRUPT_PATCH',
      `ขนาดไฟล์ผลลัพธ์ไม่ตรงตามที่แพตช์กำหนด (${outputOffset} / ${header.targetSize} ไบต์)`
    );
  }

  options?.onProgress?.(100);

  const actualTargetCrc = crc32Compute(target);
  if (actualTargetCrc !== header.targetCRC) {
    throw new BpsError(
      'TARGET_CRC_MISMATCH',
      `ตรวจสอบไฟล์ผลลัพธ์ไม่ผ่าน (Target CRC32 ไม่ตรงกัน: คาดหวัง ${formatCrc32(header.targetCRC)} แต่ได้ ${formatCrc32(actualTargetCrc)})`,
      { expected: formatCrc32(header.targetCRC), actual: formatCrc32(actualTargetCrc) }
    );
  }

  return {
    target,
    sourceCRC: header.sourceCRC,
    targetCRC: header.targetCRC,
    patchCRC: header.patchCRC,
    metadata: header.metadata,
  };
}
