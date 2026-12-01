/**
 * Shared SEO metadata. Used by pages at runtime (via useSeo) AND by the
 * build-time prerender script, so crawlers and users see identical tags.
 */
import {
  artistNames, deities, getDeity, getLanguage, languages, playlistSongs, playlists, songs, songsByDeity,
  songsByLanguage, categoryLabel,
} from '../services/catalog';
import type { Deity, Language, Playlist, Song } from '../types/catalog';
import { SITE_NAME, SITE_URL, absUrl } from './site';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'music.song' | 'music.playlist';
  jsonLd?: Record<string, unknown>[];
  noindex?: boolean;
  /** Static, crawlable summary injected into the prerendered HTML. */
  h1?: string;
  intro?: string;
  links?: { href: string; label: string }[];
}

const iso = (sec: number) => `PT${Math.floor(sec / 60)}M${Math.round(sec % 60)}S`;

const breadcrumb = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
});

const recording = (s: Song) => ({
  '@type': 'MusicRecording', name: s.title, url: absUrl(`/song/${s.id}`), duration: iso(s.durationSec),
  byArtist: { '@type': 'MusicGroup', name: artistNames(s) }, inLanguage: s.language,
  genre: 'Devotional', ...(s.youtubeId ? { sameAs: `https://www.youtube.com/watch?v=${s.youtubeId}` } : {}),
});

const songLinks = (list: Song[]) => list.slice(0, 30).map((s) => ({ href: `/song/${s.id}`, label: s.title }));

export function homeMeta(): PageMeta {
  return {
    title: 'BhaktiSwaram – Malayalam Devotional Songs, Bhakti Songs & Bhajans',
    description: 'Let devotion fill your day. Malayalam devotional songs and bhakti songs – Ayyappa, Ganapathi, Krishna and Shiva songs, Malayalam bhajans, mantras and Harivarasanam from official channels.',
    path: '/',
    h1: 'Let Devotion Fill Your Day.',
    intro: 'Discover Malayalam devotional songs, bhajans and divine melodies. മലയാളം ഭക്തിഗാനങ്ങളും ഭജനകളും ഒരിടത്ത്.',
    links: [...deities.map((d) => ({ href: `/deities/${d.slug}`, label: `${d.shortName} devotional songs` })), ...playlists.map((p) => ({ href: `/playlists/${p.slug}`, label: p.title }))],
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/',
        inLanguage: ['en-IN', 'ml-IN'],
        potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
      },
      { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/', logo: absUrl('/favicon.svg') },
    ],
  };
}

export function deityMeta(d: Deity): PageMeta {
  const list = songsByDeity(d.slug);
  return {
    title: d.seoTitle,
    description: d.seoDescription,
    path: `/deities/${d.slug}`,
    image: `/og/${d.slug}.jpg`,
    h1: `${d.name} Devotional Songs`,
    intro: `${d.intro}${d.introMl ? ` ${d.introMl}` : ''}`,
    links: songLinks(list),
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${d.name} Devotional Songs`, description: d.seoDescription,
        url: absUrl(`/deities/${d.slug}`),
        mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 20).map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: recording(s) })) },
      },
      breadcrumb([['Home', '/'], ['Gods & Deities', '/deities'], [d.name, `/deities/${d.slug}`]]),
    ],
  };
}

export function deitiesMeta(): PageMeta {
  return {
    title: 'Gods & Deities – Devotional Songs for Every Deity',
    description: 'Browse devotional songs by deity: Lord Ayyappa, Ganapathi, Krishna, Shiva, Devi, Murugan, Vishnu, Rama, Hanuman and more. Malayalam bhakti songs, bhajans and mantras.',
    path: '/deities', h1: 'Gods & Deities',
    intro: 'Every deity has a dedicated home for songs, bhajans, mantras and curated playlists.',
    links: deities.map((d) => ({ href: `/deities/${d.slug}`, label: d.name })),
    jsonLd: [breadcrumb([['Home', '/'], ['Gods & Deities', '/deities']])],
  };
}

export function exploreMeta(): PageMeta {
  return {
    title: 'Explore Devotional Music – Malayalam Bhakti Songs, Bhajans & Mantras',
    description: 'Explore Malayalam bhakti songs, Hindu devotional songs, bhajans, mantras and aartis. Filter by deity, language and category to find the perfect devotional music.',
    path: '/explore', h1: 'Explore Devotional Music', links: songLinks(songs),
  };
}

export function playlistsMeta(): PageMeta {
  return {
    title: 'Devotional Collections – Sabarimala, Vishu, Onam, Navaratri & Mantras',
    description: 'Malayalam devotional collections: Morning Devotion, Evening Prayer, Sabarimala and Mandala Kalam specials, Malayalam bhajans, mantras, Vishu, Onam, Navaratri and Shivaratri songs.',
    path: '/playlists', h1: 'Devotional Playlists',
    links: playlists.map((p) => ({ href: `/playlists/${p.slug}`, label: p.title })),
  };
}

export function playlistMeta(p: Playlist): PageMeta {
  const list = playlistSongs(p);
  return {
    title: p.seoTitle ?? `${p.title} – Devotional Songs`,
    description: `${p.seoDescription ?? p.description} ${list.length} songs on BhaktiSwaram.`,
    path: `/playlists/${p.slug}`, image: `/og/${p.theme}.jpg`, type: 'music.playlist',
    h1: p.title, intro: `${p.description}${p.descriptionMl ? ` ${p.descriptionMl}` : ''}`, links: songLinks(list),
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'MusicPlaylist', name: p.title, description: p.description, url: absUrl(`/playlists/${p.slug}`), numTracks: list.length, track: list.slice(0, 20).map(recording) },
      breadcrumb([['Home', '/'], ['Playlists', '/playlists'], [p.title, `/playlists/${p.slug}`]]),
    ],
  };
}

export function languageMeta(l: Language): PageMeta {
  return {
    title: `${l.name} Devotional Songs – ${l.name} Bhakti Songs & Bhajans`,
    description: `${l.description} Listen to ${l.name} devotional songs for Ayyappa, Ganapathi, Krishna, Shiva, Devi and more on BhaktiSwaram.`,
    path: `/language/${l.code}`, h1: `${l.name} Devotional Songs`, intro: l.description, links: songLinks(songsByLanguage(l.code)),
    jsonLd: [breadcrumb([['Home', '/'], ['Explore', '/explore'], [l.name, `/language/${l.code}`]])],
  };
}

export function songMeta(s: Song): PageMeta {
  const d = getDeity(s.deity);
  const lang = getLanguage(s.language)?.name ?? s.language;
  return {
    title: `${s.title}${s.titleNative && s.titleNative !== s.title ? ` (${s.titleNative})` : ''} – ${d?.shortName ?? ''} Devotional ${categoryLabel[s.category] ?? 'Song'}, ${lang}`,
    description: `Listen to ${s.title}, a ${lang} ${d?.shortName ?? ''} devotional ${(categoryLabel[s.category] ?? 'song').toLowerCase()} by ${artistNames(s)}, streamed from the official ${s.sourceChannel ?? 'YouTube'} channel on BhaktiSwaram.`,
    path: `/song/${s.id}`, image: s.youtubeId ? `https://i.ytimg.com/vi/${s.youtubeId}/hqdefault.jpg` : `/og/${s.deity}.jpg`, type: 'music.song',
    h1: s.title, intro: `${d?.name} · ${artistNames(s)} · ${lang}`,
    noindex: false,
    jsonLd: [
      { '@context': 'https://schema.org', ...recording(s) },
      breadcrumb([['Home', '/'], [d?.name ?? 'Deities', `/deities/${s.deity}`], [s.title, `/song/${s.id}`]]),
    ],
  };
}

export const aboutMeta = (): PageMeta => ({
  title: 'About BhaktiSwaram – Kerala Devotional Music Platform',
  description: 'BhaktiSwaram is a peaceful home for Malayalam and Indian devotional music. Learn about our mission, how songs are streamed and our content and licensing policy.',
  path: '/about', h1: 'About BhaktiSwaram',
});

export const searchMeta = (): PageMeta => ({
  title: 'Search Devotional Songs', description: 'Search devotional songs by name, deity, singer, album, language or playlist.', path: '/search', noindex: true,
});

export const libraryMeta = (): PageMeta => ({
  title: 'Your Library – Favourites, Playlists & Recently Played', description: 'Your favourite devotional songs, custom playlists and recently played songs.', path: '/library', noindex: true,
});

/** Every indexable route, used for prerendering and the sitemap. */
export function allRouteMeta(): PageMeta[] {
  return [
    homeMeta(), deitiesMeta(), exploreMeta(), playlistsMeta(), aboutMeta(),
    ...deities.map(deityMeta),
    ...playlists.map(playlistMeta),
    ...languages.map(languageMeta),
    ...songs.map(songMeta),
  ];
}
export { SITE_NAME, SITE_URL, DEFAULT_IMAGE, absUrl } from './site';
