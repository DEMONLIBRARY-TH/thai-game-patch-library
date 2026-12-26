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

function sanitizeSlug(raw: string | null | undefined): string {
  if (!raw) return 'real-robot-battle-line';
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64) || 'real-robot-battle-line';
}

export async function onRequestGet(context: { request: Request; env: Record<string, unknown> }) {
  const url = new URL(context.request.url);
  const slug = sanitizeSlug(url.searchParams.get('slug'));
  const key = `patch-count:${slug}`;
  const kv = getKv(context.env);

  try {
    if (kv) {
      const stored = await kv.get(key);
      const count = stored ? Number.parseInt(stored, 10) || 0 : 0;
      return new Response(JSON.stringify({ slug, count, storage: 'kv' }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    return new Response(
      JSON.stringify({ slug, count: 0, storage: 'none', bindings: Object.keys(context.env ?? {}) }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch {
    return new Response(JSON.stringify({ slug, count: 0, storage: 'error' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }
}

export async function onRequestPost(context: { request: Request; env: Record<string, unknown> }) {
  try {
    const body = (await context.request.json().catch(() => ({}))) as { slug?: string };
    const slug = sanitizeSlug(body.slug);
    const key = `patch-count:${slug}`;
    const kv = getKv(context.env);

    if (kv) {
      const stored = await kv.get(key);
      const nextCount = (stored ? Number.parseInt(stored, 10) || 0 : 0) + 1;
      await kv.put(key, String(nextCount));
      return new Response(JSON.stringify({ slug, count: nextCount, storage: 'kv' }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    return new Response(JSON.stringify({ slug, count: 0, storage: 'none' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(JSON.stringify({ error: 'failed' }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }
}
