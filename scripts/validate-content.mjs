/**
 * Validates /src/content/*.json before every build so a typo in the CMS or
 * a hand edit can never ship a broken catalog.   Run: npm run validate:content
 */
import { readFileSync, existsSync } from 'node:fs';

const load = (f) => JSON.parse(readFileSync(new URL(`../src/content/${f}.json`, import.meta.url), 'utf8'));
const { songs } = load('songs');
const { deities } = load('deities');
const { artists } = load('artists');
const { albums } = load('albums');
const { playlists } = load('playlists');
const { languages } = load('languages');

const errors = [];
const warn = [];
const deitySet = new Set(deities.map((d) => d.slug));
const artistSet = new Set(artists.map((a) => a.id));
const albumSet = new Set(albums.map((a) => a.id));
const langSet = new Set(languages.map((l) => l.code));
const categories = new Set(['song', 'bhajan', 'mantra', 'stotram', 'aarti', 'keerthanam', 'suprabhatam']);
const ids = new Set();
const videoIds = new Map();
const titleKeys = new Map();
const { aliases = {} } = existsSync(new URL('../src/content/song-aliases.json', import.meta.url)) ? load('song-aliases') : {};

for (const s of songs) {
  const where = `song "${s.id}"`;
  if (!/^[a-z0-9-]+$/.test(s.id ?? '')) errors.push(`${where}: id must be lowercase letters, numbers and dashes`);
  if (ids.has(s.id)) errors.push(`${where}: duplicate id`);
  ids.add(s.id);
  if (!s.title) errors.push(`${where}: missing title`);
  if (!deitySet.has(s.deity)) errors.push(`${where}: unknown deity "${s.deity}"`);
  if (!langSet.has(s.language)) errors.push(`${where}: unknown language "${s.language}"`);
  if (!categories.has(s.category)) errors.push(`${where}: unknown category "${s.category}"`);
  if (!Array.isArray(s.artistIds) || !s.artistIds.length) errors.push(`${where}: needs at least one artistId`);
  for (const a of s.artistIds ?? []) if (!artistSet.has(a)) errors.push(`${where}: unknown artist "${a}"`);
  if (s.albumId && !albumSet.has(s.albumId)) errors.push(`${where}: unknown album "${s.albumId}"`);
  if (!(s.durationSec > 0)) errors.push(`${where}: durationSec must be > 0`);
  if (s.youtubeId && !/^[A-Za-z0-9_-]{11}$/.test(s.youtubeId)) errors.push(`${where}: youtubeId must be the 11-character video ID (not a full URL)`);
  if (s.youtubeId) {
    if (videoIds.has(s.youtubeId)) errors.push(`${where}: same YouTube video as "${videoIds.get(s.youtubeId)}" (duplicate)`);
    videoIds.set(s.youtubeId, s.id);
  }
  if (aliases[s.id]) errors.push(`${where}: this id is an alias of "${aliases[s.id]}" in song-aliases.json – pick a new id`);
  if (/^\s*sung\s+by\b/i.test(s.title ?? '')) errors.push(`${where}: title "${s.title}" is a singer credit, not a song title`);
  const tk = `${(s.title ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}|${s.deity}`;
  const twin = titleKeys.get(tk);
  if (twin && Math.abs(twin.durationSec - s.durationSec) <= 12) warn.push(`${where}: looks like a duplicate of "${twin.id}" (same title, deity and length) – run npm run clean:catalog`);
  titleKeys.set(tk, s);
  if (!s.youtubeId && !s.audioUrl) warn.push(`${where}: no youtubeId or audioUrl – it will be hidden`);
  if (s.audioUrl && s.audioUrl.startsWith('/') && !existsSync(new URL(`../public${s.audioUrl}`, import.meta.url)))
    errors.push(`${where}: audio file public${s.audioUrl} not found`);
  if (!s.isDemo && !s.youtubeId && !s.license) warn.push(`${where}: self-hosted audio without a license note`);
}

for (const p of playlists) {
  if (!deitySet.has(p.theme)) errors.push(`playlist "${p.slug}": unknown theme deity "${p.theme}"`);
  for (const id of p.songIds ?? []) if (!ids.has(id)) errors.push(`playlist "${p.slug}": unknown song "${id}"`);
  if (!p.songIds?.length && !p.rule) errors.push(`playlist "${p.slug}": needs songIds or a rule`);
}

// Music rights register (scripts/rights/build-rights.py): every song needs a record, and a
// song whose review status is "disabled" must not be published.
if (existsSync(new URL('../src/content/rights.json', import.meta.url))) {
  const rights = new Map(load('rights').songs.map((r) => [r.id, r]));
  const PERM = new Set(['not-requested', 'requested', 'granted', 'refused', 'not-required']);
  const REVIEW = new Set(['needs-verification', 'questionable', 'verified', 'disabled']);
  let missing = 0;
  for (const s of songs) {
    const r = rights.get(s.id);
    if (!r) { missing++; continue; }
    if (!PERM.has(r.permissionStatus)) errors.push(`rights "${s.id}": unknown permissionStatus "${r.permissionStatus}"`);
    if (!REVIEW.has(r.reviewStatus)) errors.push(`rights "${s.id}": unknown reviewStatus "${r.reviewStatus}"`);
    if ((r.reviewStatus === 'disabled' || r.permissionStatus === 'refused') && s.published !== false)
      errors.push(`song "${s.id}": rights review says ${r.reviewStatus === 'disabled' ? 'disabled' : 'permission refused'} – set "published": false`);
    if (r.permissionStatus === 'granted' && !r.permissionReference) errors.push(`rights "${s.id}": "granted" needs a permissionReference`);
  }
  if (missing) warn.push(`${missing} song(s) have no rights record – run python3 scripts/rights/build-rights.py`);
} else {
  warn.push('no rights register (src/content/rights.json) – run python3 scripts/rights/build-rights.py');
}

warn.forEach((w) => console.warn('⚠', w));
if (errors.length) {
  errors.forEach((e) => console.error('✖', e));
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
const yt = songs.filter((s) => s.youtubeId).length;
console.log(`✔ Content OK – ${songs.length} songs (${yt} YouTube, ${songs.filter((s) => s.isDemo).length} demo), ${deities.length} deities, ${playlists.length} playlists`);
