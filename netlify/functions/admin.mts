/**
 * Private administration for messages, copyright complaints and disabled content.
 *
 *   POST /api/admin  (Authorization: Bearer <ADMIN_TOKEN>)  {op, ...}
 *
 * ops: list | getComplaint {reference} | updateComplaint {reference, status?, note} |
 *      disable {songId, reference?, note?} | enable {songId, note?} |
 *      deleteFeedback {key} | deleteComplaint {reference} | findByEmail {email}
 *
 * Off (403) until ADMIN_TOKEN (24+ random characters) is set in Netlify → Site configuration
 * → Environment variables. Every change is written to the "admin-log" store.
 */
import { getStore } from '@netlify/blobs';
import { clean, isAdmin, json } from '../lib/common.mts';

type Complaint = { reference: string; status: string; songId: string | null; email: string; actions: { at: string; action: string; note: string }[]; closedAt?: string; [k: string]: unknown };
type Disabled = { songId: string; reference: string | null; since: string; note: string };
const STATUSES = new Set(['received', 'investigating', 'content-disabled', 'removed', 'rejected', 'restored', 'closed']);
const CLOSED = new Set(['removed', 'rejected', 'restored', 'closed']);

async function log(action: string, detail: Record<string, unknown>) {
  const now = new Date().toISOString();
  await getStore('admin-log').setJSON(`${now}-${crypto.randomUUID().slice(0, 6)}`, { at: now, action, ...detail });
}

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (!isAdmin(req)) return json({ error: 'forbidden' }, 403);
  let d: Record<string, unknown>;
  try { d = JSON.parse(await req.text()); } catch { return json({ error: 'bad json' }, 400); }
  const op = clean(d.op, 30);
  const feedback = getStore('feedback');
  const complaints = getStore({ name: 'copyright-complaints', consistency: 'strong' });
  const status = getStore({ name: 'content-status', consistency: 'strong' });
  const now = new Date().toISOString();
  const getDisabled = async () => ((await status.get('disabled', { type: 'json' })) as Disabled[] | null) ?? [];

  switch (op) {
    case 'list': {
      const [{ blobs: fb }, { blobs: cr }] = await Promise.all([feedback.list(), complaints.list()]);
      const msgs = await Promise.all(fb.slice(-300).map(async (b) => ({ key: b.key, ...((await feedback.get(b.key, { type: 'json' })) as object) })));
      const comps = await Promise.all(cr.map(async (b) => (await complaints.get(b.key, { type: 'json' })) as Complaint));
      return json({ messages: msgs.reverse(), complaints: comps.filter(Boolean).sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt))), disabled: await getDisabled() });
    }
    case 'updateComplaint': {
      const ref = clean(d.reference, 40);
      const c = (await complaints.get(ref, { type: 'json' })) as Complaint | null;
      if (!c) return json({ error: 'not found' }, 404);
      const st = clean(d.status, 30);
      if (st && !STATUSES.has(st)) return json({ error: 'status' }, 400);
      if (st) c.status = st;
      if (st && CLOSED.has(st)) c.closedAt = now;
      c.actions.push({ at: now, action: st ? `status: ${st}` : 'note', note: clean(d.note, 2000) });
      await complaints.setJSON(ref, c, { metadata: { status: c.status, receivedAt: String(c.receivedAt) } });
      await log('updateComplaint', { reference: ref, status: st });
      return json({ ok: true, complaint: c });
    }
    case 'disable': {
      const songId = clean(d.songId, 120);
      if (!/^[a-z0-9-]+$/.test(songId)) return json({ error: 'songId' }, 400);
      const list = (await getDisabled()).filter((x) => x.songId !== songId);
      const reference = clean(d.reference, 40) || null;
      list.push({ songId, reference, since: now, note: clean(d.note, 500) });
      await status.setJSON('disabled', list);
      if (reference) {
        const c = (await complaints.get(reference, { type: 'json' })) as Complaint | null;
        if (c) { c.status = 'content-disabled'; c.actions.push({ at: now, action: `disabled ${songId}`, note: clean(d.note, 500) }); await complaints.setJSON(reference, c, { metadata: { status: c.status, receivedAt: String(c.receivedAt) } }); }
      }
      await log('disable', { songId, reference });
      return json({ ok: true, disabled: list });
    }
    case 'enable': {
      const songId = clean(d.songId, 120);
      const list = (await getDisabled()).filter((x) => x.songId !== songId);
      await status.setJSON('disabled', list);
      await log('enable', { songId, note: clean(d.note, 500) });
      return json({ ok: true, disabled: list });
    }
    case 'deleteFeedback': {
      const key = clean(d.key, 200);
      await feedback.delete(key);
      await log('deleteFeedback', { key });
      return json({ ok: true });
    }
    case 'deleteComplaint': {
      const ref = clean(d.reference, 40);
      await complaints.delete(ref);
      await log('deleteComplaint', { reference: ref });
      return json({ ok: true });
    }
    case 'findByEmail': {
      const email = clean(d.email, 200).toLowerCase();
      if (!email) return json({ error: 'email' }, 400);
      const [{ blobs: fb }, { blobs: cr }] = await Promise.all([feedback.list(), complaints.list()]);
      const msgs = [];
      for (const b of fb) { const m = (await feedback.get(b.key, { type: 'json' })) as { email?: string } | null; if (m?.email?.toLowerCase() === email) msgs.push({ key: b.key, ...m }); }
      const comps = [];
      for (const b of cr) { const c = (await complaints.get(b.key, { type: 'json' })) as Complaint | null; if (c?.email?.toLowerCase() === email) comps.push(c); }
      return json({ messages: msgs, complaints: comps });
    }
    default:
      return json({ error: 'op' }, 400);
  }
};
