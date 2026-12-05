/**
 * Copyright complaints and counter-notices (Netlify Functions + Netlify Blobs).
 *
 *   POST /api/copyright-complaint {...} → { ok: true, reference }
 *
 * Stored privately in the "copyright-complaints" store, one blob per complaint, with an
 * action log. Never published. Handled on /admin (needs ADMIN_TOKEN).
 */
import { getStore } from '@netlify/blobs';
import { clean, isEmail, json } from '../lib/common.mts';

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const raw = await req.text();
  if (raw.length > 20000) return json({ error: 'too large' }, 413);
  let d: Record<string, unknown>;
  try { d = JSON.parse(raw); } catch { return json({ error: 'bad json' }, 400); }

  const c = {
    name: clean(d.name, 160), organisation: clean(d.organisation, 200), email: clean(d.email, 200),
    contentUrl: clean(d.contentUrl, 500), work: clean(d.work, 3000), explanation: clean(d.explanation, 6000),
    goodFaith: d.goodFaith === true, authority: d.authority === true, counterNotice: d.counterNotice === true,
    locale: clean(d.locale, 5),
  };
  const missing = (['name', 'email', 'contentUrl', 'work', 'explanation'] as const).filter((k) => c[k].length < 2);
  if (missing.length || !c.goodFaith || !c.authority) return json({ error: 'invalid', missing }, 400);
  if (!isEmail(c.email)) return json({ error: 'email' }, 400);

  const songId = /\/song\/([a-z0-9-]+)/.exec(c.contentUrl)?.[1] ?? null;
  const now = new Date();
  const reference = `CR-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const record = {
    reference, receivedAt: now.toISOString(), kind: c.counterNotice ? 'counter-notice' : 'complaint',
    status: 'received', songId, ...c,
    actions: [{ at: now.toISOString(), action: 'received', note: '' }],
  };
  await getStore('copyright-complaints').setJSON(reference, record, { metadata: { status: 'received', receivedAt: record.receivedAt } });
  return json({ ok: true, reference });
};
