// Loaded as text and parsed once: a JSON string parses much faster than a large JS object literal.
import songsText from '../content/songs.json?raw';
import deitiesJson from '../content/deities.json';
import artistsJson from '../content/artists.json';
import albumsJson from '../content/albums.json';
import playlistsJson from '../content/playlists.json';
import languagesJson from '../content/languages.json';
import aliasesJson from '../content/song-aliases.json';
import type {
  Album, Artist, CollectionRule, Deity, DeitySlug, Language, LanguageCode, Playlist, Song,
} from '../types/catalog';

/**
 * Catalog service – the single access point for content.
 * Today it reads bundled JSON; tomorrow it can call an API.
 */
/** Imported songs omit fields that hold their default value to keep the bundle small. */
type RawSong = Partial<Song> & Pick<Song, 'id' | 'title' | 'deity' | 'artistIds' | 'language' | 'durationSec' | 'category'>;
const withDefaults = (s: RawSong): Song => ({
  featured: false, published: true, isDemo: false, plays: 0, tags: [], addedAt: '2026-12-01',
  ...s,
});
const songsJson = JSON.parse(songsText) as { songs: RawSong[] };
const allSongs = songsJson.songs.map(withDefaults).filter((s) => s.published && (s.youtubeId || s.audioUrl));
export const deities = (deitiesJson.deities as Deity[]).slice().sort((a, b) => a.order - b.order);
export const artists = artistsJson.artists as Artist[];
export const albums = albumsJson.albums as Album[];
export const playlists = playlistsJson.playlists as Playlist[];
export const languages = languagesJson.languages as Language[];

const songMap = new Map(allSongs.map((s) => [s.id, s]));
const deityMap = new Map(deities.map((d) => [d.slug, d]));
const artistMap = new Map(artists.map((a) => [a.id, a]));
const albumMap = new Map(albums.map((a) => [a.id, a]));

export const songs = allSongs;
const aliases = aliasesJson.aliases as Record<string, string>;
/** Current id for a song id that may have been merged into another (duplicate clean-up). */
export const resolveSongId = (id: string) => (songMap.has(id) ? id : aliases[id] ?? id);
export const getSong = (id: string) => songMap.get(id) ?? songMap.get(aliases[id]);
export const getDeity = (slug: string) => deityMap.get(slug as DeitySlug);
export const getArtist = (id: string) => artistMap.get(id);
export const getAlbum = (id: string) => albumMap.get(id);
export const getLanguage = (code: string) => languages.find((l) => l.code === code);
export const getPlaylist = (slug: string) => playlists.find((p) => p.slug === slug);
/** The devotional collections (Morning Devotion, Vishu Special …) shown on the home page. */
export const collections = playlists.filter((p) => p.kind === 'collection');
/** Collections whose songs include this deity, most relevant first. */
export function collectionsForDeity(slug: string, limit = 6) {
  return collections
    .map((p) => ({ p, n: p.rule ? songsForRule(p.rule).filter((s) => s.deity === slug).length : 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || (a.p.theme === slug ? -1 : 0))
    .slice(0, limit)
    .map((x) => x.p);
}

let displayLocale: 'en' | 'ml' = 'en';
/** Set by LocaleProvider so singer names follow the language switch. */
export const setDisplayLocale = (l: 'en' | 'ml') => { displayLocale = l; };
const artistLabel = (id: string) => {
  const a = getArtist(id);
  return a ? (displayLocale === 'ml' && a.nativeName ? a.nativeName : a.name) : id;
};
export const artistNames = (song: Song) => song.artistIds.map(artistLabel).join(', ');

/** Malayalam first, then Sanskrit, then other languages – BhaktiSwaram is a Malayalam-first site. */
const LANG_RANK: Record<string, number> = { malayalam: 0, sanskrit: 1 };
const langRank = (s: Song) => LANG_RANK[s.language] ?? 2;
/** Editorial order: hand-picked weight (plays), Malayalam first, featured first; otherwise catalog order. */
export const byPopularity = (a: Song, b: Song) =>
  b.plays - a.plays || langRank(a) - langRank(b) || Number(b.featured) - Number(a.featured);
/** Position in songs.json: songs are appended as they are added, so a later position means newer. */
const catalogOrder = new Map(allSongs.map((s, i) => [s.id, i]));
export const byNewest = (a: Song, b: Song) =>
  b.addedAt.localeCompare(a.addedAt) || (catalogOrder.get(b.id) ?? 0) - (catalogOrder.get(a.id) ?? 0);

/** Length buckets used by the Explore filter. */
export type DurationBucket = 'short' | 'medium' | 'long';
export const durationBucket = (s: Song): DurationBucket =>
  s.durationSec < 300 ? 'short' : s.durationSec <= 600 ? 'medium' : 'long';

/** Named singers (not labels) with at least `min` songs, most songs first. */
export function singersByCount(min = 3): { artist: Artist; count: number }[] {
  const count = new Map<string, number>();
  for (const s of allSongs) for (const id of s.artistIds) count.set(id, (count.get(id) ?? 0) + 1);
  return [...count.entries()]
    .map(([id, n]) => ({ artist: getArtist(id)!, count: n }))
    .filter((x) => x.artist && !x.artist.label && x.count >= min)
    .sort((a, b) => b.count - a.count || a.artist.name.localeCompare(b.artist.name));
}

export function matchRule(song: Song, rule: CollectionRule): boolean {
  if (rule.deities?.length && !rule.deities.includes(song.deity)) return false;
  if (rule.languages?.length && !rule.languages.includes(song.language)) return false;
  // tags and categories are OR-ed together when both are given
  const hasTagRule = !!rule.tags?.length;
  const hasCatRule = !!rule.categories?.length;
  if (!hasTagRule && !hasCatRule) return true;
  const tagHit = hasTagRule && rule.tags!.some((t) => song.tags.includes(t));
  const catHit = hasCatRule && rule.categories!.includes(song.category);
  return tagHit || catHit;
}

export function songsForRule(rule: CollectionRule, pool: Song[] = allSongs) {
  return pool.filter((s) => matchRule(s, rule)).sort(byPopularity);
}

const deityCache = new Map<string, Song[]>();
export const songsByDeity = (slug: string) => {
  let list = deityCache.get(slug);
  if (!list) { list = allSongs.filter((s) => s.deity === slug).sort(byPopularity); deityCache.set(slug, list); }
  return list;
};

export const songsByLanguage = (code: LanguageCode | string) =>
  allSongs.filter((s) => s.language === code).sort(byPopularity);

export const songsByArtist = (id: string) =>
  allSongs.filter((s) => s.artistIds.includes(id)).sort(byPopularity);

export const songsByAlbum = (id: string) => allSongs.filter((s) => s.albumId === id);

const playlistCache = new Map<string, Song[]>();
export function playlistSongs(p: Playlist): Song[] {
  const hit = playlistCache.get(p.slug);
  if (hit) return hit;
  const list = computePlaylistSongs(p);
  playlistCache.set(p.slug, list);
  return list;
}
function computePlaylistSongs(p: Playlist): Song[] {
  const fixed = (p.songIds ?? []).map(getSong).filter(Boolean) as Song[];
  const ruled = p.rule ? songsForRule(p.rule).filter((s) => !fixed.includes(s)) : [];
  return [...fixed, ...ruled];
}

export const popularSongs = (n = 10) => allSongs.slice().sort(byPopularity).slice(0, n);
export const recentlyAdded = (n = 10) => allSongs.slice().sort(byNewest).slice(0, n);
export const featuredSongs = () => allSongs.filter((s) => s.featured);

/** Deterministic "song of the day" – same for every visitor on a given date (IST). */
export function dailySong(date = new Date()): Song {
  const ist = new Date(date.getTime() + 5.5 * 3600 * 1000);
  const key = ist.toISOString().slice(0, 10);
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = featuredSongs().length ? featuredSongs() : allSongs;
  return pool[h % pool.length];
}

export function relatedSongs(song: Song, n = 8): Song[] {
  return allSongs
    .filter((s) => s.id !== song.id)
    .map((s) => ({
      s,
      score: (s.deity === song.deity ? 3 : 0) + (s.language === song.language ? 1 : 0) +
        (s.category === song.category ? 1 : 0) + s.tags.filter((t) => song.tags.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score || b.s.plays - a.s.plays)
    .slice(0, n)
    .map((x) => x.s);
}

/** Artists that appear on a deity's songs, most frequent first. */
/** True when the song credits a named singer rather than only the uploading label. */
export const hasSinger = (song: Song) => song.artistIds.some((id) => !getArtist(id)?.label);

export function artistsForDeity(slug: string): Artist[] {
  const count = new Map<string, number>();
  for (const s of songsByDeity(slug)) for (const a of s.artistIds) count.set(a, (count.get(a) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => getArtist(id)).filter((a) => a && !a.label) as Artist[];
}

export const playlistsForDeity = (slug: string) =>
  playlists.filter((p) => p.theme === slug || p.rule?.deities?.includes(slug as DeitySlug));

/** Small deity picture for cards and covers (traditional painting, falling back to symbolic art). */
export const deityThumb = (d?: Deity | null) => d?.photo?.thumb ?? d?.image ?? '/images/deities/others.svg';
/** Large deity picture for banners. */
export const deityPhoto = (d?: Deity | null) => d?.photo?.src ?? d?.image ?? '/images/deities/others.svg';

/**
 * Song artwork is always BhaktiSwaram's own deity artwork (see artwork.json). YouTube
 * thumbnails are never shown: they often contain album covers or singer photographs we have
 * no licence for, and loading them would contact Google before the visitor chose to.
 */
export function coverFor(song: Song): string {
  return song.coverImage ?? deityThumb(getDeity(song.deity));
}
export const smallCoverFor = coverFor;

/**
 * Playback gate. A song may play inside BhaktiSwaram only when the music source database
 * marks it VERIFIED (written permission on file) and it has a source. Everything else is
 * shown with a link to the original upload instead. Songs disabled at runtime because of a
 * copyright complaint (services/contentStatus.ts) are not playable either.
 */
let disabledIds = new Set<string>();
export const setDisabledSongs = (ids: string[]) => { disabledIds = new Set(ids); };
export const isDisabled = (song: Song) => disabledIds.has(song.id);
export const isPlayable = (song: Song | null | undefined): song is Song =>
  !!song && song.rights === 'verified' && !disabledIds.has(song.id) && !!(song.youtubeId || (song.audioUrl && song.license));
/** Link to the original upload, for songs that are not played here. */
export const sourceUrl = (song: Song) => (song.youtubeId ? `https://www.youtube.com/watch?v=${song.youtubeId}` : undefined);

export const categoryLabel: Record<string, string> = {
  song: 'Song', bhajan: 'Bhajan', mantra: 'Mantra', stotram: 'Stotram', aarti: 'Aarti',
  keerthanam: 'Keerthanam', suprabhatam: 'Suprabhatam',
};
