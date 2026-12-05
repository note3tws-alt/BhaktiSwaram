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

// Music source database (scripts/rights/build-rights.py). Every song needs a record; only
// VERIFIED songs (documented permission) may carry rights:"verified" and play on the site;
// REMOVE songs must be unpublished.
if (existsSync(new URL('../src/content/rights.json', import.meta.url))) {
  const rights = new Map(load('rights').songs.map((r) => [r.id, r]));
  const PERM = new Set(['not-requested', 'requested', 'granted', 'refused']);
  const STATUS = new Set(['VERIFIED', 'NEEDS REVIEW', 'REMOVE']);
  for (const s of songs) {
    const r = rights.get(s.id);
    if (!r) { errors.push(`song "${s.id}": no record in the music source database – run python3 scripts/rights/build-rights.py`); continue; }
    if (!PERM.has(r.permissionStatus)) errors.push(`rights "${s.id}": unknown permissionStatus "${r.permissionStatus}"`);
    if (!STATUS.has(r.status)) errors.push(`rights "${s.id}": unknown status "${r.status}"`);
    const verified = r.status === 'VERIFIED' && r.permissionStatus === 'granted' && r.rightsHolder && r.permissionReference;
    if (s.rights === 'verified' && !verified) errors.push(`song "${s.id}": marked playable but permission is not documented in rights.json`);
    if (r.status === 'VERIFIED' && s.rights !== 'verified') errors.push(`song "${s.id}": VERIFIED in rights.json but not in songs.json – run build-rights.py`);
    if (r.status === 'REMOVE' && s.published !== false) errors.push(`song "${s.id}": status REMOVE – must be unpublished (run build-rights.py)`);
    if (s.rights && s.rights !== 'verified') errors.push(`song "${s.id}": rights must be "verified" or absent`);
  }
  for (const id of rights.keys()) if (!ids.has(id)) warn.push(`rights.json has a record for unknown song "${id}" – run build-rights.py`);
} else {
  errors.push('no music source database (src/content/rights.json) – run python3 scripts/rights/build-rights.py');
}
for (const s of songs) {
  if (s.coverImage && /ytimg|youtube|googleusercontent/i.test(s.coverImage)) errors.push(`song "${s.id}": coverImage must not be a YouTube/Google image`);
  if (s.audioUrl && s.rights !== 'verified') errors.push(`song "${s.id}": self-hosted audio needs documented permission (VERIFIED)`);
}

// Artwork register: every image served from public/ must be listed with its creator and licence.
{
  const { readdirSync, statSync } = await import('node:fs');
  const art = load('artwork');
  const listed = new Set(art.images.map((i) => i.file));
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const p = `${dir}/${f}`;
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  const root = new URL('../public', import.meta.url).pathname;
  for (const f of walk(root)) {
    const rel = f.slice(root.length);
    if (/\.(png|jpe?g|webp|gif|svg|ico|avif)$/i.test(rel) && !listed.has(rel)) errors.push(`image public${rel} is not in src/content/artwork.json (creator and licence required)`);
    if (/\.(mp3|m4a|aac|ogg|opus|wav|flac|mp4|webm|mov)$/i.test(rel)) errors.push(`media file public${rel}: audio/video files must not be hosted without documented rights`);
  }
  for (const i of art.images) {
    if (!existsSync(new URL(`../public${i.file}`, import.meta.url))) errors.push(`artwork.json lists missing file ${i.file}`);
    for (const k of ['creator', 'license', 'modifications']) if (!i[k]) errors.push(`artwork.json ${i.file}: missing ${k}`);
  }
  for (const d of deities) if (d.photo && !listed.has(d.photo.src)) errors.push(`deity "${d.slug}": photo not in artwork.json`);
}

warn.forEach((w) => console.warn('⚠', w));
if (errors.length) {
  errors.forEach((e) => console.error('✖', e));
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
const yt = songs.filter((s) => s.youtubeId).length;
const pub = songs.filter((s) => s.published !== false);
console.log(`✔ Content OK – ${songs.length} songs in the database: ${pub.length} listed (${pub.filter((s) => s.rights === 'verified').length} playable with documented permission), ${songs.length - pub.length} removed; ${deities.length} deities, ${playlists.length} playlists`);
