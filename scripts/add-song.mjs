/**
 * Interactive helper to add a song without editing JSON by hand.
 *   npm run add:song
 * Paste a YouTube link from an OFFICIAL channel (label, artist or temple), answer
 * a few questions, and the song is appended to src/content/songs.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const path = (f) => new URL(`../src/content/${f}.json`, import.meta.url);
const songsDoc = JSON.parse(readFileSync(path('songs'), 'utf8'));
const artistsDoc = JSON.parse(readFileSync(path('artists'), 'utf8'));
const deities = JSON.parse(readFileSync(path('deities'), 'utf8')).deities.map((d) => d.slug);
const languages = JSON.parse(readFileSync(path('languages'), 'utf8')).languages.map((l) => l.code);
const categories = ['song', 'bhajan', 'mantra', 'stotram', 'aarti', 'keerthanam', 'suprabhatam'];

const rl = createInterface({ input, output });
const ask = async (q, { choices, def, required = true } = {}) => {
  for (;;) {
    const hint = choices ? ` (${choices.join('/')})` : '';
    const a = (await rl.question(`${q}${hint}${def ? ` [${def}]` : ''}: `)).trim() || def || '';
    if (!a && !required) return '';
    if (!a) continue;
    if (choices && !choices.includes(a)) { console.log(`  Please choose one of: ${choices.join(', ')}`); continue; }
    return a;
  }
};
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');

const url = await ask('YouTube link or video ID');
const youtubeId = (url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) || [])[1] || (/^[A-Za-z0-9_-]{11}$/.test(url) ? url : '');
if (!youtubeId) { console.error('Could not find an 11-character video ID in that link.'); process.exit(1); }
const title = await ask('Song title (English)');
const titleNative = await ask('Title in Malayalam / native script', { required: false });
const deity = await ask('Deity', { choices: deities });
const singer = await ask('Singer(s), comma separated');
const language = await ask('Language', { choices: languages, def: 'malayalam' });
const category = await ask('Type', { choices: categories, def: 'song' });
const mins = await ask('Duration (m:ss)', { def: '5:00' });
const tags = (await ask('Tags, comma separated (e.g. sabarimala, morning)', { required: false })).split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
const channel = await ask('YouTube channel name (official uploader)');
const featured = (await ask('Feature on the home page?', { choices: ['y', 'n'], def: 'n' })) === 'y';
rl.close();

const artistIds = singer.split(',').map((n) => n.trim()).filter(Boolean).map((name) => {
  const existing = artistsDoc.artists.find((a) => a.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing.id;
  const id = slug(name);
  artistsDoc.artists.push({ id, name });
  return id;
});
const [m, s] = mins.split(':').map(Number);
let id = slug(`${title}-${singer.split(',')[0]}`);
while (songsDoc.songs.some((x) => x.id === id)) id += '-2';

songsDoc.songs.unshift({
  id, title, ...(titleNative ? { titleNative } : {}), deity, artistIds, language,
  durationSec: (m || 0) * 60 + (s || 0), category, tags, youtubeId, featured, published: true, isDemo: false,
  plays: 10000, addedAt: new Date().toISOString().slice(0, 10), sourceChannel: channel,
  license: `Streamed via YouTube's official embedded player from the ${channel} channel. All rights belong to the owner.`,
});
writeFileSync(path('songs'), JSON.stringify(songsDoc, null, 2) + '\n');
writeFileSync(path('artists'), JSON.stringify(artistsDoc, null, 2) + '\n');
console.log(`\n✔ Added "${title}" (${id}). Run "npm run dev" to check it, then commit and push.`);
