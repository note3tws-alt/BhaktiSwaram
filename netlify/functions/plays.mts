/**
 * Play counter for BhaktiSwaram (Netlify Functions + Netlify Blobs).
 *
 *   GET  /api/plays          → { counts: { [songId]: number }, updatedAt }
 *   POST /api/plays {"id"}   → { id, count }
 *
 * All counts live in one JSON blob. Writes use the blob's ETag so two plays that
 * arrive at the same moment are both counted (the loser of the race retries).
 * Only ids of playable (VERIFIED) songs are accepted. Nothing about the visitor is stored. /api/plays is routed here
 * by public/_redirects.
 */
import { getStore } from '@netlify/blobs';
import songsText from '../../src/content/songs.json' with { type: 'json' };
import aliasesJson from '../../src/content/song-aliases.json' with { type: 'json' };

type Counts = Record<string, number>;
const KEY = 'counts';
// Only songs that may actually play on BhaktiSwaram (documented permission) are counted.
const ids = new Set((songsText as { songs: { id: string; rights?: string; published?: boolean }[] }).songs
  .filter((s) => s.rights === 'verified' && s.published !== false).map((s) => s.id));
const aliases = (aliasesJson as { aliases: Record<string, string> }).aliases;
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });

export default async (req: Request) => {
  const store = getStore({ name: 'plays', consistency: 'strong' });

  if (req.method === 'GET') {
    const counts = ((await store.get(KEY, { type: 'json' })) as Counts | null) ?? {};
    return json({ counts }, 200, {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    });
  }

  if (req.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'GET, POST' });
  const text = await req.text();
  if (text.length > 200) return json({ error: 'too large' }, 413);
  let id = '';
  try { id = String(JSON.parse(text).id ?? ''); } catch { return json({ error: 'bad json' }, 400); }
  id = ids.has(id) ? id : aliases[id] ?? '';
  if (!ids.has(id)) return json({ error: 'unknown song' }, 404);

  for (let attempt = 0; attempt < 8; attempt++) {
    const current = await store.getWithMetadata(KEY, { type: 'json' });
    const counts: Counts = (current?.data as Counts | undefined) ?? {};
    counts[id] = (counts[id] ?? 0) + 1;
    const res = current?.etag
      ? await store.setJSON(KEY, counts, { onlyIfMatch: current.etag })
      : await store.setJSON(KEY, counts, { onlyIfNew: true });
    if (res.modified) return json({ id, count: counts[id] }, 200, { 'Cache-Control': 'no-store' });
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  return json({ error: 'busy' }, 503);
};
