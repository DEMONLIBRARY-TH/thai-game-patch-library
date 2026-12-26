interface Env {
  LIBRARY_DATA?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function sanitizeSlug(raw: string | null | undefined): string {
  if (!raw) return 'real-robot-battle-line';
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64) || 'real-robot-battle-line';
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const url = new URL(context.request.url);
  const slug = sanitizeSlug(url.searchParams.get('slug'));
  const key = `patch-count:${slug}`;

  try {
    if (context.env.LIBRARY_DATA) {
      const stored = await context.env.LIBRARY_DATA.get(key);
      const count = stored ? Number.parseInt(stored, 10) || 0 : 0;
      return new Response(JSON.stringify({ slug, count, storage: 'kv' }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // Fallback free counter when KV binding is not attached yet
    const res = await fetch(`https://api.counterapi.dev/v1/demonlibrary-th/patch-${slug}`);
    if (res.ok) {
      const data = (await res.json()) as { count?: number };
      return new Response(
        JSON.stringify({ slug, count: typeof data.count === 'number' ? data.count : 0, storage: 'counterapi' }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    return new Response(JSON.stringify({ slug, count: 0, storage: 'none' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(JSON.stringify({ slug, count: 0, storage: 'error' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const body = (await context.request.json().catch(() => ({}))) as { slug?: string };
    const slug = sanitizeSlug(body.slug);
    const key = `patch-count:${slug}`;

    if (context.env.LIBRARY_DATA) {
      const stored = await context.env.LIBRARY_DATA.get(key);
      const nextCount = (stored ? Number.parseInt(stored, 10) || 0 : 0) + 1;
      await context.env.LIBRARY_DATA.put(key, String(nextCount));
      return new Response(JSON.stringify({ slug, count: nextCount, storage: 'kv' }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }

    // Fallback free counter when KV binding is not attached yet
    const res = await fetch(`https://api.counterapi.dev/v1/demonlibrary-th/patch-${slug}/up`);
    if (res.ok) {
      const data = (await res.json()) as { count?: number };
      return new Response(
        JSON.stringify({ slug, count: typeof data.count === 'number' ? data.count : 1, storage: 'counterapi' }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    return new Response(JSON.stringify({ slug, count: 1, storage: 'none' }), {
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
