import { useEffect, useState } from 'react';
import { useSeo } from '../hooks/useSeo';
import { getSong } from '../services/catalog';

/**
 * Private administration page (/admin, not indexed, not linked).
 * Needs the admin key: ADMIN_TOKEN in Netlify environment variables, or
 * bhaktiswaram-data/admin-token.txt on Hostinger. The key is kept only in this tab's
 * sessionStorage and sent to /api/admin.
 */
type Action = { at: string; action: string; note: string };
type Complaint = { reference: string; receivedAt: string; kind: string; status: string; songId: string | null; name: string; organisation: string; email: string; contentUrl: string; work: string; explanation: string; actions: Action[] };
type Message = { key: string; receivedAt: string; type: string; name?: string; email?: string; link?: string; message: string };
type Disabled = { songId: string; reference: string | null; since: string; note: string };
const STATUSES = ['received', 'investigating', 'content-disabled', 'removed', 'rejected', 'restored', 'closed'];

export default function AdminPage() {
  useSeo({ title: 'Admin', description: 'Private', path: '/admin', noindex: true });
  const [token, setToken] = useState(() => sessionStorage.getItem('bs-admin') ?? '');
  const [data, setData] = useState<{ messages: Message[]; complaints: Complaint[]; disabled: Disabled[] } | null>(null);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'complaints' | 'messages' | 'disabled'>('complaints');

  async function call(body: Record<string, unknown>) {
    setErr('');
    const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(r.status === 403 ? 'Wrong admin key, or admin is not set up yet.' : `Error ${r.status}: ${j.error ?? ''}`); throw new Error(String(r.status)); }
    return j;
  }
  const load = async () => { try { setData(await call({ op: 'list' })); sessionStorage.setItem('bs-admin', token); } catch { /* shown */ } };
  useEffect(() => { if (token) void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const box = 'rounded-2xl bg-ivory p-4 shadow-card ring-1 ring-sand-dark/60';
  const btn = 'rounded-full border border-maroon/30 px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-maroon/5';
  if (!data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <h1 className="font-display text-3xl font-bold text-maroon-deep">Admin</h1>
        <form onSubmit={(e) => { e.preventDefault(); void load(); }} className="mt-6 space-y-3">
          <input type="password" value={token} onChange={(e) => setToken(e.target.value)} placeholder="Admin key" autoComplete="current-password"
            className="w-full rounded-2xl border border-sand-dark bg-white px-4 py-3" />
          <button className="rounded-full bg-maroon px-5 py-2.5 font-semibold text-white">Open</button>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
        </form>
      </div>
    );
  }

  const update = async (c: Complaint, status: string) => {
    const note = prompt(`Note for ${c.reference} (${status || 'note only'}):`) ?? '';
    await call({ op: 'updateComplaint', reference: c.reference, status, note }); await load();
  };
  const disable = async (songId: string, reference?: string) => {
    const note = prompt(`Reason for disabling ${songId}:`) ?? '';
    await call({ op: 'disable', songId, reference, note }); await load();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-maroon-deep">Admin</h1>
      <p className="mt-1 text-sm text-muted">Private records. Never copy complainants’ personal details into the public site or the repository.</p>
      {err && <p role="alert" className="mt-3 text-sm text-red-700">{err}</p>}
      <div className="mt-5 flex gap-2">
        {(['complaints', 'messages', 'disabled'] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? 'bg-maroon text-white' : 'bg-sand text-brown'}`}>
            {k} ({k === 'complaints' ? data.complaints.length : k === 'messages' ? data.messages.length : data.disabled.length})
          </button>
        ))}
        <button onClick={() => void load()} className={btn}>Refresh</button>
      </div>

      {tab === 'complaints' && (
        <ul className="mt-5 space-y-4">
          {data.complaints.map((c) => (
            <li key={c.reference} className={box}>
              <p className="font-semibold">{c.reference} · {c.kind} · <span className="text-maroon">{c.status}</span> · {new Date(c.receivedAt).toLocaleString('en-IN')}</p>
              <p className="text-sm">{c.name}{c.organisation ? ` (${c.organisation})` : ''} · {c.email}</p>
              <p className="text-sm">Content: <a href={c.contentUrl} className="underline" target="_blank" rel="noreferrer">{c.contentUrl}</a>{c.songId ? ` → ${getSong(c.songId)?.title ?? c.songId}` : ''}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm"><strong>Work:</strong> {c.work}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm"><strong>Explanation:</strong> {c.explanation}</p>
              <details className="mt-2 text-xs"><summary>Action log ({c.actions.length})</summary>
                <ul className="mt-1 space-y-0.5">{c.actions.map((a, i) => <li key={i}>{a.at} – {a.action}{a.note ? `: ${a.note}` : ''}</li>)}</ul></details>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.songId && <button className={btn} onClick={() => void disable(c.songId!, c.reference)}>Disable song now</button>}
                {STATUSES.map((s) => <button key={s} className={btn} onClick={() => void update(c, s)}>{s}</button>)}
                <button className={btn} onClick={() => void update(c, '')}>add note</button>
              </div>
            </li>
          ))}
          {!data.complaints.length && <li className="text-sm text-muted">No complaints.</li>}
        </ul>
      )}

      {tab === 'messages' && (
        <ul className="mt-5 space-y-3">
          {data.messages.map((m) => (
            <li key={m.key} className={box}>
              <p className="text-sm font-semibold">{m.type} · {new Date(m.receivedAt).toLocaleString('en-IN')} {m.name ? `· ${m.name}` : ''} {m.email ? `· ${m.email}` : ''}</p>
              {m.link && <p className="text-xs">{m.link}</p>}
              <p className="mt-1 whitespace-pre-wrap text-sm">{m.message}</p>
              <button className={`${btn} mt-2`} onClick={async () => { if (confirm('Delete this message permanently?')) { await call({ op: 'deleteFeedback', key: m.key }); await load(); } }}>Delete</button>
            </li>
          ))}
          {!data.messages.length && <li className="text-sm text-muted">No messages.</li>}
        </ul>
      )}

      {tab === 'disabled' && (
        <div className="mt-5 space-y-3">
          <form className={box} onSubmit={async (e) => { e.preventDefault(); const id = new FormData(e.currentTarget).get('id') as string; if (id) await disable(id.trim()); }}>
            <label className="text-sm font-semibold">Disable a song by id <input name="id" className="ml-2 rounded-xl border border-sand-dark px-3 py-1.5" /></label>
            <button className={`${btn} ml-2`}>Disable</button>
          </form>
          <ul className="space-y-2">
            {data.disabled.map((d) => (
              <li key={d.songId} className={box}>
                <p className="text-sm"><strong>{getSong(d.songId)?.title ?? d.songId}</strong> ({d.songId}) since {new Date(d.since).toLocaleString('en-IN')} {d.reference ? `· ${d.reference}` : ''} {d.note ? `· ${d.note}` : ''}</p>
                <button className={`${btn} mt-2`} onClick={async () => { const note = prompt('Reason for restoring:') ?? ''; await call({ op: 'enable', songId: d.songId, note }); await load(); }}>Restore</button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted">Disabling takes effect on the site within a minute. For a permanent decision, also set "dispute" or "manualStatus" in src/content/rights.json and run the build script.</p>
        </div>
      )}
    </div>
  );
}
