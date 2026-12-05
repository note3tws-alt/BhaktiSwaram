import {
  albums, artists, deities, getAlbum, getArtist, getDeity, languages, playlists, songs,
} from './catalog';
import { phoneticKey } from './phonetic';
import type { Album, Artist, Deity, Language, Playlist, Song } from '../types/catalog';

export interface SearchResults {
  songs: Song[];
  deities: Deity[];
  playlists: Playlist[];
  artists: Artist[];
  albums: Album[];
  languages: Language[];
  total: number;
}

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ').trim();

const tokenize = (s: string) => normalize(s).split(' ').filter(Boolean);

function editDistanceAtMost1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** Score how well query tokens match a field's tokens (prefix > exact-ish fuzzy). */
function fieldScore(qTokens: string[], text: string): number {
  if (!text) return 0;
  const tokens = tokenize(text);
  const full = normalize(text);
  let score = 0;
  for (const q of qTokens) {
    let best = 0;
    for (const t of tokens) {
      if (t === q) best = Math.max(best, 3);
      else if (t.startsWith(q)) best = Math.max(best, 2);
      else if (q.length >= 4 && editDistanceAtMost1(q, t.slice(0, q.length + 1))) best = Math.max(best, 1);
      else if (q.length >= 4 && editDistanceAtMost1(q, t)) best = Math.max(best, 1);
    }
    if (!best && q.length >= 3 && full.includes(q)) best = 1;
    if (!best) return 0; // every query token must match somewhere in this field
    score += best;
  }
  return score;
}

/** Malayalam words for categories, languages and festival tags so Malayalam queries find them. */
const ML_WORDS: Record<string, string> = {
  song: 'ഗാനം ഭക്തിഗാനം പാട്ട്', bhajan: 'ഭജന ഭജൻ', mantra: 'മന്ത്രം ജപം', stotram: 'സ്തോത്രം സ്തുതി', aarti: 'ആരതി',
  keerthanam: 'കീർത്തനം', suprabhatam: 'സുപ്രഭാതം', malayalam: 'മലയാളം', tamil: 'തമിഴ്', hindi: 'ഹിന്ദി', sanskrit: 'സംസ്കൃതം',
  telugu: 'തെലുങ്ക്', kannada: 'കന്നഡ', sabarimala: 'ശബരിമല', mandala: 'മണ്ഡലകാലം മണ്ഡലം', vishu: 'വിഷു വിഷുക്കണി',
  onam: 'ഓണം തിരുവോണം', navaratri: 'നവരാത്രി', shivaratri: 'ശിവരാത്രി', morning: 'പ്രഭാതം രാവിലെ', evening: 'സന്ധ്യ നാമജപം',
  harivarasanam: 'ഹരിവരാസനം', guruvayur: 'ഗുരുവായൂർ', attukal: 'ആറ്റുകാൽ', chottanikkara: 'ചോറ്റാനിക്കര', mookambika: 'മൂകാംബിക',
};

const deityText = (d: Deity) => [d.name, d.shortName, d.nativeName, ...d.aliases].join(' ');

function songHaystack(s: Song) {
  const d = getDeity(s.deity);
  return {
    title: [s.title, s.titleNative ?? ''].join(' '),
    deity: d ? deityText(d) : s.deity,
    artist: s.artistIds.map((id) => { const a = getArtist(id); return a ? `${a.name} ${a.nativeName ?? ''}` : id; }).join(' '),
    album: s.albumId ? getAlbum(s.albumId)?.title ?? '' : '',
    meta: [s.language, s.category, ML_WORDS[s.category] ?? '', ML_WORDS[s.language] ?? '', ...s.tags, ...s.tags.map((t) => ML_WORDS[t] ?? '')].join(' '),
  };
}
// Built on first search, not at startup, so the home page doesn't pay for it.
let songIndexCache: { s: Song; h: ReturnType<typeof songHaystack>; phon: string; phonTitle: string }[] | null = null;
const getSongIndex = () => (songIndexCache ??= songs.map((s) => {
  const h = songHaystack(s);
  // Phonetic form of title, deity and singer, so Malayalam-script queries find English titles and vice versa.
  return { s, h, phon: phoneticKey([h.title, h.deity, h.artist].join(' ')), phonTitle: phoneticKey(h.title) };
}));

export function search(query: string, limit = 50): SearchResults {
  const q = tokenize(query);
  const qPhon = phoneticKey(query).split(' ').filter((t) => t.length > 1);
  const empty = { songs: [], deities: [], playlists: [], artists: [], albums: [], languages: [], total: 0 };
  if (!q.length) return empty;

  // Song scoring: a song matches if *all* query tokens appear across its fields.
  const scored = getSongIndex()
    .map(({ s, h, phon, phonTitle }) => {
      const all = [h.title, h.deity, h.artist, h.album, h.meta].join(' ');
      const any = fieldScore(q, all);
      if (!any) {
        // fall back to sound-alike matching (Malayalam ↔ Manglish spellings)
        const p = qPhon.length ? fieldScore(qPhon, phon) : 0;
        return p ? { s, score: p + fieldScore(qPhon, phonTitle) * 3 + s.plays / 100000 } : null;
      }
      const score = fieldScore(q, h.title) * 5 + fieldScore(q, h.deity) * 4 + fieldScore(q, h.artist) * 3 +
        fieldScore(q, h.album) * 3 + fieldScore(q, h.meta) * 2 + any + s.plays / 100000;
      return { s, score };
    })
    .filter(Boolean) as { s: Song; score: number }[];
  scored.sort((a, b) => b.score - a.score);

  const rank = <T,>(items: T[], text: (t: T) => string) =>
    items.map((it) => ({ it, sc: fieldScore(q, text(it)) })).filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc).map((x) => x.it);

  const res: SearchResults = {
    songs: scored.slice(0, limit).map((x) => x.s),
    deities: rank(deities, deityText),
    playlists: rank(playlists, (p) => `${p.title} ${p.titleMl ?? ''} ${p.description} ${p.descriptionMl ?? ''} ${p.mood ?? ''} ${(p.rule?.tags ?? []).join(' ')}`),
    artists: rank(artists, (a) => `${a.name} ${a.nativeName ?? ''}`),
    albums: rank(albums, (a) => a.title),
    languages: rank(languages, (l) => `${l.name} ${l.nativeName}`),
    total: 0,
  };
  res.total = res.songs.length + res.deities.length + res.playlists.length + res.artists.length +
    res.albums.length + res.languages.length;
  return res;
}

export const trendingSearches = [
  'Ayyappa', 'Harivarasanam', 'Sabarimala', 'Ganapathi', 'Guruvayur', 'Om Namah Shivaya', 'Devi', 'Mantra',
];
