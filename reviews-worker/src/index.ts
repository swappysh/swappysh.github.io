// Inbox for the "What people say" form. Anyone on the site may post a review;
// it waits in KV as pending until the owner approves it in the site editor,
// which commits it to data/reviews.json. Nothing here is ever public.

interface Env {
  REVIEWS: KVNamespace;
  SITE_ORIGINS: string;
  ADMIN_TOKEN: string;
}

interface PendingReview {
  id: string;
  name: string;
  anonymous: boolean;
  relation: string;
  text: string;
  workAgain: boolean;
  hangAgain: boolean;
  tags: string[];
  public: boolean;
  createdAt: string;
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const TAGS = ['work', 'school', 'friends', 'family', 'ideas', 'advice', 'humor'];
const MAX_BODY_BYTES = 8_000;
const MAX_NAME = 80;
const MAX_RELATION = 120;
const MAX_TEXT = 2_000;
const MAX_PENDING = 200;
const RATE_LIMIT = 3;
const RATE_WINDOW_SECONDS = 60 * 60;

function allowedOrigins(env: Env): string[] {
  return env.SITE_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean);
}

function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  if (!allowedOrigins(env).includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(request: Request, env: Env, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(request, env),
    },
  });
}

function cleanText(value: unknown, max: number, field: string, required = false): string {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be text.`);
  const text = value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  if (required && !text) throw new HttpError(400, `Please fill in ${field}.`);
  if (text.length > max) throw new HttpError(400, `${field} can be at most ${max} characters.`);
  return text;
}

function cleanTags(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new HttpError(400, 'tags must be a list.');
  return [...new Set(value.filter((tag): tag is string => typeof tag === 'string' && TAGS.includes(tag)))];
}

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Counts posts per hashed IP. KV is eventually consistent, so a burst from
// one address can slip a post or two past the limit; MAX_PENDING caps the rest.
async function checkRateLimit(request: Request, env: Env): Promise<void> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const key = `rate:${await sha256(ip)}`;
  const count = parseInt((await env.REVIEWS.get(key)) ?? '0', 10);
  if (count >= RATE_LIMIT) throw new HttpError(429, 'Too many posts from here. Try again in an hour.');
  await env.REVIEWS.put(key, String(count + 1), { expirationTtl: RATE_WINDOW_SECONDS });
}

async function pendingKeys(env: Env): Promise<string[]> {
  const keys: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await env.REVIEWS.list({ prefix: 'pending:', cursor });
    keys.push(...page.keys.map((key) => key.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

async function submit(request: Request, env: Env): Promise<Response> {
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
    throw new HttpError(413, 'That post is too long.');
  }
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    throw new HttpError(400, 'Invalid JSON body.');
  }
  if (!body || typeof body !== 'object') throw new HttpError(400, 'Invalid JSON body.');

  // Honeypot: people never see the "website" field, bots fill it. Answer as
  // if it worked so the bot learns nothing.
  if (typeof body.website === 'string' && body.website.trim()) {
    return json(request, env, { ok: true }, 201);
  }

  const review: PendingReview = {
    id: crypto.randomUUID().replace(/-/g, '').slice(0, 12),
    name: cleanText(body.name, MAX_NAME, 'your name'),
    anonymous: body.anonymous === true,
    relation: cleanText(body.relation, MAX_RELATION, 'how you know me', true),
    text: cleanText(body.text, MAX_TEXT, 'your review', true),
    workAgain: body.workAgain === true,
    hangAgain: body.hangAgain === true,
    tags: cleanTags(body.tags),
    public: body.public === true,
    createdAt: new Date().toISOString(),
  };

  await checkRateLimit(request, env);
  if ((await pendingKeys(env)).length >= MAX_PENDING) {
    throw new HttpError(503, 'The inbox is full right now. Try again later.');
  }
  await env.REVIEWS.put(`pending:${review.id}`, JSON.stringify(review));
  return json(request, env, { ok: true }, 201);
}

function isAdmin(request: Request, env: Env): boolean {
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '').trim();
  return Boolean(env.ADMIN_TOKEN) && token === env.ADMIN_TOKEN;
}

async function handleAdmin(request: Request, env: Env, url: URL): Promise<Response> {
  if (!isAdmin(request, env)) throw new HttpError(401, 'Unauthorized');

  // GET /api/pending
  if (url.pathname === '/api/pending' && request.method === 'GET') {
    const items = (await Promise.all(
      (await pendingKeys(env)).map((key) => env.REVIEWS.get<PendingReview>(key, 'json')),
    )).filter((item): item is PendingReview => item !== null);
    items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    return json(request, env, { items });
  }

  const itemMatch = url.pathname.match(/^\/api\/pending\/([a-f0-9]{12})$/);
  if (!itemMatch) throw new HttpError(404, 'Not found.');
  const key = `pending:${itemMatch[1]}`;

  // GET /api/pending/:id
  if (request.method === 'GET') {
    const item = await env.REVIEWS.get<PendingReview>(key, 'json');
    if (!item) throw new HttpError(404, 'Not found.');
    return json(request, env, item);
  }

  // DELETE /api/pending/:id (after approve or reject)
  if (request.method === 'DELETE') {
    await env.REVIEWS.delete(key);
    return json(request, env, { deleted: itemMatch[1] });
  }

  throw new HttpError(404, 'Not found.');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/api/reviews') {
        const origin = request.headers.get('Origin') ?? '';
        if (!allowedOrigins(env).includes(origin)) throw new HttpError(403, 'Origin not allowed.');
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request, env) });
        if (request.method === 'POST') return await submit(request, env);
        throw new HttpError(405, 'Method not allowed.');
      }
      if (url.pathname.startsWith('/api/pending')) return await handleAdmin(request, env, url);
      throw new HttpError(404, 'Not found.');
    } catch (error) {
      if (error instanceof HttpError) return json(request, env, { error: error.message }, error.status);
      return json(request, env, { error: 'Unexpected error.' }, 500);
    }
  },
};
