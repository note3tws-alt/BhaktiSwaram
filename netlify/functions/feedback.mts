/**
 * Contact / suggestion / data-request messages (Netlify Functions + Netlify Blobs).
 *
 *   POST /api/feedback {type, name?, email?, link?, message, page?, locale?, adult} → { ok: true }
 *
 * Each message is stored privately as its own blob in the "feedback" store. Messages are
 * deleted automatically after FEEDBACK_RETENTION_DAYS (netlify/functions/purge.mts).
 * Copyright complaints use /api/copyright-complaint instead. No IP address is stored.
 */
import { getStore } from '@netlify/blobs';
import { clean, isEmail, json } from '../lib/common.mts';

const TYPES = new Set(['general', 'correction', 'suggestion', 'not-playing', 'deletion', 'copyright']);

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
  if (data.adult !== true) return json({ error: 'adult' }, 400);
  if (email && !isEmail(email)) return json({ error: 'email' }, 400);
  if (type === 'deletion' && !email) return json({ error: 'email' }, 400);

  const now = new Date();
  const key = `${now.toISOString().slice(0, 10)}/${type}/${now.getTime()}-${crypto.randomUUID().slice(0, 8)}`;
  const record = {
    receivedAt: now.toISOString(), type, message, email,
    name: clean(data.name, 120), link: clean(data.link, 500), page: clean(data.page, 300), locale: clean(data.locale, 5),
  };
  await getStore('feedback').setJSON(key, record, { metadata: { type, receivedAt: record.receivedAt } });
  return json({ ok: true });
};
