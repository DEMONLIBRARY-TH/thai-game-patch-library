interface KvNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function getKv(env: Record<string, unknown> | undefined): KvNamespace | null {
  if (!env) return null;
  const direct = env.LIBRARY_DATA as Partial<KvNamespace> | undefined;
  if (direct && typeof direct.get === 'function' && typeof direct.put === 'function') {
    return direct as KvNamespace;
  }
  for (const [k, v] of Object.entries(env)) {
    if (k === 'ASSETS' || !v || typeof v !== 'object') continue;
    const candidate = v as Partial<KvNamespace>;
    if (typeof candidate.get === 'function' && typeof candidate.put === 'function') {
      return candidate as KvNamespace;
    }
  }
  return null;
}

interface BugReportPayload {
  slug?: string;
  gameTitle?: string;
  category?: string;
  message?: string;
  contact?: string;
  website?: string; // Honeypot field for bots
}

export async function onRequestPost(context: { request: Request; env: Record<string, unknown> }) {
  try {
    const body = (await context.request.json().catch(() => null)) as BugReportPayload | null;
    if (!body) {
      return new Response(JSON.stringify({ ok: false, error: 'ข้อมูลไม่ถูกต้อง' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    // Silently accept if honeypot is filled (bot)
    if (body.website && body.website.trim().length > 0) {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    const message = (body.message ?? '').trim();
    if (message.length < 4 || message.length > 2000) {
      return new Response(
        JSON.stringify({ ok: false, error: 'กรุณากรอกรายละเอียดบัคระหว่าง 4 ถึง 2,000 ตัวอักษร' }),
        { status: 400, headers: JSON_HEADERS }
      );
    }

    const kv = getKv(context.env);
    if (!kv) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: 'KV_NOT_BOUND',
          error: 'ระบบกล่องรับแจ้งบัคยังไม่ได้เชื่อมต่อพื้นที่จัดเก็บหลังบ้าน (Cloudflare KV: LIBRARY_DATA)',
        }),
        { status: 503, headers: JSON_HEADERS }
      );
    }

    const slug = (body.slug ?? 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64);
    const now = new Date();
    const id = crypto.randomUUID().slice(0, 8);
    const key = `bug:${slug}:${now.toISOString()}:${id}`;

    const record = {
      id,
      slug,
      gameTitle: (body.gameTitle ?? slug).slice(0, 120),
      category: (body.category ?? 'อื่นๆ').slice(0, 60),
      message,
      contact: (body.contact ?? '').trim().slice(0, 120) || null,
      submittedAt: now.toISOString(),
    };

    await kv.put(key, JSON.stringify(record, null, 2));

    return new Response(JSON.stringify({ ok: true, id }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'ไม่สามารถส่งรายงานได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
