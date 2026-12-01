/**
 * Contact / suggestion / copyright-request messages (Netlify Functions + Netlify Blobs).
 *
 *   POST /api/feedback {type, name?, email?, link?, message, page?, locale?} → { ok: true }
 *
 * Each message is stored as its own blob in the "feedback" store, keyed by date and a
 * random id, so nothing is ever overwritten. Read them in the Netlify dashboard under
 * Project → Blobs → feedback. /api/feedback is routed here by public/_redirects.
 */
import { getStore } from '@netlify/blobs';

const TYPES = new Set(['general', 'correction', 'suggestion', 'copyright', 'not-playing']);
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : '');

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const raw = await req.text();
  if (raw.length > 12000) return json({ error: 'too large' }, 413);
  let data: Record<string, unknown>;
  try { data = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400); }

  const type = clean(data.type, 20);
  const message = clean(data.message, 5000);
  const email = clean(data.email, 200);
  if (!TYPES.has(type) || message.length < 5) return json({ error: 'invalid' }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'email' }, 400);

  const now = new Date();
  const key = `${now.toISOString().slice(0, 10)}/${type}/${now.getTime()}-${crypto.randomUUID().slice(0, 8)}`;
  const record = {
    receivedAt: now.toISOString(), type, message, email,
    name: clean(data.name, 120), link: clean(data.link, 500), page: clean(data.page, 300), locale: clean(data.locale, 5),
  };
  await getStore('feedback').setJSON(key, record, { metadata: { type } });
  return json({ ok: true });
};
