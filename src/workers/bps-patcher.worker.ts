import {
  BpsError,
  applyBpsPatch,
  crc32Update,
  formatCrc32,
  parseBpsHeader,
  verifyBpsPatchCrc,
} from '../lib/bps';

export interface PatchWorkerRequest {
  type: 'verify' | 'patch';
  file: File;
  patchUrl: string;
  expectedSourceSize: number;
  expectedSourceCrc32: string;
  expectedTargetSize: number;
  expectedTargetCrc32: string;
}

export type PatchWorkerResponse =
  | {
      type: 'progress';
      stage: 'verifying' | 'downloading_patch' | 'patching' | 'verifying_target';
      percent: number;
      message: string;
    }
  | {
      type: 'verified';
      matched: boolean;
      actualSize: number;
      actualCrc32: string;
      expectedSize: number;
      expectedCrc32: string;
      reason?: string;
    }
  | {
      type: 'complete';
      buffer: ArrayBuffer;
      targetSize: number;
      sourceCrc32: string;
      targetCrc32: string;
      patchCrc32: string;
    }
  | {
      type: 'error';
      code: string;
      message: string;
    };

const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MiB streaming chunks for low-memory hashing

async function computeFileCrc32Streaming(
  file: File,
  onProgress: (percent: number) => void
): Promise<string> {
  let crc = 0xffffffff;
  let offset = 0;
  const total = file.size;

  while (offset < total) {
    const end = Math.min(offset + CHUNK_SIZE, total);
    const chunkBuffer = await file.slice(offset, end).arrayBuffer();
    crc = crc32Update(crc, new Uint8Array(chunkBuffer));
    offset = end;
    onProgress(Math.round((offset / total) * 100));
  }

  return formatCrc32((crc ^ 0xffffffff) >>> 0);
}

async function fetchPatchBytes(
  patchUrl: string,
  onProgress: (percent: number) => void
): Promise<Uint8Array> {
  let response: Response;
  try {
    response = await fetch(patchUrl, { cache: 'no-cache' });
  } catch {
    throw new BpsError(
      'CORRUPT_PATCH',
      'ไม่สามารถโหลดไฟล์แพตช์จากเว็บไซต์ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่'
    );
  }

  if (!response.ok) {
    throw new BpsError(
      'PATCH_TOO_SMALL',
      `ไม่พบไฟล์แพตช์บนเซิร์ฟเวอร์ (HTTP ${response.status}) — ยังไม่พร้อมให้บริการแพตช์ออนไลน์`
    );
  }

  const contentLengthHeader = response.headers.get('content-length');
  const totalLength = contentLengthHeader ? Number(contentLengthHeader) : 0;

  if (!response.body || !totalLength || !Number.isFinite(totalLength)) {
    const buffer = await response.arrayBuffer();
    onProgress(100);
    return new Uint8Array(buffer);
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(totalLength);
  } catch {
    throw new BpsError(
      'OUT_OF_MEMORY',
      'หน่วยความจำของเบราว์เซอร์ไม่เพียงพอสำหรับโหลดไฟล์แพตช์'
    );
  }

  const reader = response.body.getReader();
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (received + value.length > bytes.length) {
      // Fallback if server compressed or misreported content-length
      const grown = new Uint8Array(received + value.length);
      grown.set(bytes.subarray(0, received), 0);
      bytes = grown;
    }
    bytes.set(value, received);
    received += value.length;
    onProgress(Math.min(100, Math.round((received / totalLength) * 100)));
  }

  return received === bytes.length ? bytes : bytes.subarray(0, received);
}

function post(msg: PatchWorkerResponse, transfer?: Transferable[]) {
  if (transfer) {
    self.postMessage(msg, transfer);
  } else {
    self.postMessage(msg);
  }
}

self.onmessage = async (event: MessageEvent<PatchWorkerRequest>) => {
  const req = event.data;

  try {
    // 1. Quick size check before reading 350 MB
    if (req.file.size !== req.expectedSourceSize) {
      if (req.type === 'verify') {
        post({
          type: 'verified',
          matched: false,
          actualSize: req.file.size,
          actualCrc32: 'ไม่ตรงตามขนาดที่กำหนด',
          expectedSize: req.expectedSourceSize,
          expectedCrc32: req.expectedSourceCrc32,
          reason: `ขนาดไฟล์ไม่ตรงกัน (ไฟล์ที่เลือกมีขนาด ${req.file.size.toLocaleString()} ไบต์ แต่ระบบต้องการ ${req.expectedSourceSize.toLocaleString()} ไบต์ — กรุณาตรวจสอบว่าเป็นไฟล์ Track 1 ต้นฉบับภาษาญี่ปุ่นที่ถูกต้อง)`,
        });
        return;
      }
      throw new BpsError(
        'SOURCE_SIZE_MISMATCH',
        `ขนาดไฟล์ต้นฉบับไม่ตรงกับที่กำหนด (ได้รับ ${req.file.size.toLocaleString()} ไบต์ ต้องการ ${req.expectedSourceSize.toLocaleString()} ไบต์)`
      );
    }

    // 2. Streaming source CRC32 verification (uses only 4 MiB RAM)
    post({
      type: 'progress',
      stage: 'verifying',
      percent: 0,
      message: 'กำลังตรวจสอบค่า CRC32 ของไฟล์ต้นฉบับในเครื่องของคุณ...',
    });

    const actualSourceCrc = await computeFileCrc32Streaming(req.file, (percent) => {
      post({
        type: 'progress',
        stage: 'verifying',
        percent,
        message: `กำลังตรวจสอบไฟล์ต้นฉบับ (${percent}%)...`,
      });
    });

    const expectedCrcUpper = req.expectedSourceCrc32.toUpperCase();
    const matched = actualSourceCrc === expectedCrcUpper;

    if (req.type === 'verify') {
      post({
        type: 'verified',
        matched,
        actualSize: req.file.size,
        actualCrc32: actualSourceCrc,
        expectedSize: req.expectedSourceSize,
        expectedCrc32: expectedCrcUpper,
        reason: matched
          ? undefined
          : `ค่า CRC32 ของไฟล์ไม่ตรงกับต้นฉบับที่รองรับ (ไฟล์ของคุณคือ ${actualSourceCrc} แต่แพตช์ต้องการ ${expectedCrcUpper}) กรุณาตรวจสอบว่าเป็นเวอร์ชันภาษาญี่ปุ่นที่ถูกต้องและไฟล์ไม่เสียหาย`,
      });
      return;
    }

    if (!matched) {
      throw new BpsError(
        'SOURCE_CRC_MISMATCH',
        `ไฟล์ต้นฉบับไม่ตรงกับรุ่นที่รองรับ (CRC32 ที่ได้: ${actualSourceCrc} / ที่ต้องการ: ${expectedCrcUpper}) หยุดการแพตช์เพื่อความปลอดภัย`
      );
    }

    // 3. Download embedded BPS patch asset from this website
    post({
      type: 'progress',
      stage: 'downloading_patch',
      percent: 0,
      message: 'ไฟล์ต้นฉบับถูกต้อง! กำลังโหลดไฟล์แพตช์ภาษาไทยจากเว็บไซต์...',
    });

    let patchBytes: Uint8Array | null = await fetchPatchBytes(req.patchUrl, (percent) => {
      post({
        type: 'progress',
        stage: 'downloading_patch',
        percent,
        message: `กำลังโหลดข้อมูลแพตช์ภาษาไทย (${percent}%)...`,
      });
    });

    // Validate patch header & patch CRC32 before allocating 350 MB buffers
    const header = parseBpsHeader(patchBytes);
    verifyBpsPatchCrc(patchBytes, header);

    if (
      header.sourceSize !== req.expectedSourceSize ||
      formatCrc32(header.sourceCRC) !== expectedCrcUpper ||
      header.targetSize !== req.expectedTargetSize ||
      formatCrc32(header.targetCRC) !== req.expectedTargetCrc32.toUpperCase()
    ) {
      throw new BpsError(
        'CORRUPT_PATCH',
        'ข้อมูลหัวไฟล์แพตช์ไม่ตรงกับค่าตรวจสอบที่ตั้งค่าไว้บนเว็บไซต์'
      );
    }

    // 4. Load source file into single Uint8Array and apply BPS patch
    post({
      type: 'progress',
      stage: 'patching',
      percent: 0,
      message: 'กำลังประมวลผลแพตช์ภาษาไทยในเบราว์เซอร์ (ไม่ส่งไฟล์ออกนอกเครื่อง)...',
    });

    let sourceBytes: Uint8Array | null;
    try {
      const sourceBuffer = await req.file.arrayBuffer();
      sourceBytes = new Uint8Array(sourceBuffer);
    } catch {
      throw new BpsError(
        'OUT_OF_MEMORY',
        'หน่วยความจำ (RAM) ไม่เพียงพอสำหรับอ่านไฟล์ขนาด 350 MB แนะนำให้ใช้เบราว์เซอร์ 64-bit บนคอมพิวเตอร์'
      );
    }

    const result = applyBpsPatch(sourceBytes, patchBytes, {
      skipSourceCrcCheck: true, // Already verified via streaming CRC32 above
      skipPatchCrcCheck: true, // Already verified above
      onProgress: (percent) => {
        if (percent >= 100) {
          post({
            type: 'progress',
            stage: 'verifying_target',
            percent: 100,
            message: 'กำลังตรวจสอบความถูกต้อง (Target CRC32) ของไฟล์ภาษาไทยที่ได้...',
          });
        } else {
          post({
            type: 'progress',
            stage: 'patching',
            percent,
            message: `กำลังแพตช์ภาษาไทย (${percent}%)...`,
          });
        }
      },
    });

    // Release temporary buffers immediately before transferring result
    sourceBytes = null;
    patchBytes = null;

    const targetBuffer = result.target.buffer as ArrayBuffer;
    post(
      {
        type: 'complete',
        buffer: targetBuffer,
        targetSize: result.target.byteLength,
        sourceCrc32: formatCrc32(result.sourceCRC),
        targetCrc32: formatCrc32(result.targetCRC),
        patchCrc32: formatCrc32(result.patchCRC),
      },
      [targetBuffer]
    );
  } catch (err) {
    if (err instanceof BpsError) {
      post({ type: 'error', code: err.code, message: err.message });
    } else if (err instanceof RangeError) {
      post({
        type: 'error',
        code: 'OUT_OF_MEMORY',
        message:
          'หน่วยความจำ (RAM) ของเบราว์เซอร์ไม่เพียงพอสำหรับประมวลผลไฟล์ขนาดใหญ่ แนะนำให้ใช้เบราว์เซอร์บนคอมพิวเตอร์ (Chrome/Edge/Firefox 64-bit) และปิดแท็บอื่นที่ไม่จำเป็น',
      });
    } else {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุระหว่างการแพตช์';
      post({ type: 'error', code: 'UNKNOWN_ERROR', message: msg });
    }
  }
};
