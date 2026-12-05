/**
 * Shared SEO metadata. Used by pages at runtime (via useSeo) AND by the
 * build-time prerender script, so crawlers and users see identical tags.
 */
import {
  artistNames, collections, collectionsForDeity, deities, getDeity, getLanguage, hasSinger, languages, playlistSongs,
  playlists, popularSongs, relatedSongs, songs, songsByDeity, songsByLanguage, categoryLabel,
} from '../services/catalog';
import type { Deity, Language, Playlist, Song } from '../types/catalog';
import { SITE_NAME, SITE_URL, absUrl } from './site';
import { infoPages, type PageSlug } from '../content/pages';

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
  /** Extra crawlable sections (h2 + links) rendered into the static HTML. */
  sections?: { h2: string; links: SeoLink[]; text?: string[] }[];
  /** Visible breadcrumb trail for the static HTML. */
  crumbs?: [string, string][];
}

export interface SeoLink { href: string; label: string; meta?: string }

/** ISO 639-1 codes for structured data. */
export const LANG_ISO: Record<string, string> = { malayalam: 'ml', sanskrit: 'sa', tamil: 'ta', hindi: 'hi', telugu: 'te', kannada: 'kn' };
const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
const songLink = (s: Song): SeoLink => ({
  href: `/song/${s.id}`,
  label: s.titleNative && s.titleNative !== s.title ? `${s.title} (${s.titleNative})` : s.title,
  meta: [hasSinger(s) ? artistNames(s) : null, mmss(s.durationSec)].filter(Boolean).join(' · '),
});

const iso = (sec: number) => `PT${Math.floor(sec / 60)}M${Math.round(sec % 60)}S`;

const breadcrumb = (items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absUrl(path) })),
});

const recording = (s: Song) => ({
  '@type': 'MusicRecording', name: s.title, url: absUrl(`/song/${s.id}`), duration: iso(s.durationSec),
  // byArtist only for named singers: a label or channel name is not the performer.
  ...(hasSinger(s) ? { byArtist: { '@type': 'Person', name: artistNames(s) } } : {}), inLanguage: LANG_ISO[s.language] ?? s.language,
  genre: 'Devotional',
});

const songLinks = (list: Song[], n = 30) => list.slice(0, n).map(songLink);
const deityLinks = () => deities.filter((d) => d.slug !== 'others').map((d) => ({ href: `/deities/${d.slug}`, label: `${d.name} (${d.nativeName})` }));
const collectionLinks = (list: Playlist[] = collections) => list.map((p) => ({ href: `/playlists/${p.slug}`, label: p.titleMl ? `${p.title} (${p.titleMl})` : p.title }));

export function homeMeta(): PageMeta {
  return {
    title: 'BhaktiSwaram – Malayalam Devotional Songs, Bhakti Songs & Bhajans',
    description: 'Let devotion fill your day. Malayalam devotional songs and bhakti songs – Ayyappa, Ganapathi, Krishna and Shiva songs, Malayalam bhajans, mantras and Harivarasanam.',
    path: '/',
    h1: 'Let Devotion Fill Your Day.',
    intro: 'Discover Malayalam devotional songs, bhajans and divine melodies. മലയാളം ഭക്തിഗാനങ്ങളും ഭജനകളും ഒരിടത്ത്.',
    sections: [
      { h2: 'Devotional songs by deity', links: deityLinks() },
      { h2: 'Devotional collections', links: collectionLinks() },
      { h2: 'Popular devotional songs', links: songLinks(popularSongs(20)) },
    ],
    jsonLd: [
      {
        '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/',
        inLanguage: ['en-IN', 'ml-IN'],
        potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
      },
      { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/', logo: absUrl('/brand/app-icon-512.png') },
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
    crumbs: [['Home', '/'], ['Gods & Deities', '/deities'], [d.name, `/deities/${d.slug}`]],
    sections: [
      { h2: `Popular ${d.shortName} songs`, links: songLinks(list, 40) },
      { h2: `${d.shortName} collections`, links: collectionLinks(collectionsForDeity(d.slug)) },
      { h2: 'Other deities', links: deityLinks().filter((l) => l.href !== `/deities/${d.slug}`) },
    ],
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
    crumbs: [['Home', '/'], ['Gods & Deities', '/deities']],
    sections: [{ h2: 'Deities', links: deityLinks() }],
    jsonLd: [breadcrumb([['Home', '/'], ['Gods & Deities', '/deities']])],
  };
}

export function exploreMeta(): PageMeta {
  return {
    title: 'Explore Devotional Music – Malayalam Bhakti Songs, Bhajans & Mantras',
    description: 'Explore Malayalam bhakti songs, Hindu devotional songs, bhajans, mantras and aartis. Filter by deity, language and category to find the perfect devotional music.',
    path: '/explore', h1: 'Explore Devotional Music',
    intro: 'Filter devotional songs by deity, language and type – bhajans, mantras, stotrams, aartis and keerthanams.',
    sections: [
      { h2: 'Languages', links: languages.map((l) => ({ href: `/language/${l.code}`, label: `${l.name} devotional songs` })) },
      { h2: 'Deities', links: deityLinks() },
      { h2: 'Songs', links: songLinks(songs, 40) },
    ],
  };
}

export function playlistsMeta(): PageMeta {
  return {
    title: 'Devotional Collections – Sabarimala, Vishu, Onam, Navaratri & Mantras',
    description: 'Malayalam devotional collections: Morning Devotion, Evening Prayer, Sabarimala and Mandala Kalam specials, Malayalam bhajans, mantras, Vishu, Onam, Navaratri and Shivaratri songs.',
    path: '/playlists', h1: 'Devotional Collections',
    intro: 'Hand-built collections for every part of the devotional year, from daily prayer to Sabarimala, Vishu, Onam, Navaratri and Shivaratri.',
    crumbs: [['Home', '/'], ['Collections', '/playlists']],
    sections: [
      { h2: 'Collections', links: collectionLinks() },
      { h2: 'Playlists', links: collectionLinks(playlists.filter((p) => p.kind !== 'collection')) },
    ],
  };
}

export function playlistMeta(p: Playlist): PageMeta {
  const list = playlistSongs(p);
  return {
    title: p.seoTitle ?? `${p.title} – Devotional Songs`,
    description: `${p.seoDescription ?? p.description} ${list.length} songs on BhaktiSwaram.`,
    path: `/playlists/${p.slug}`, image: `/og/${p.theme}.jpg`, type: 'music.playlist',
    h1: p.title, intro: `${p.description}${p.descriptionMl ? ` ${p.descriptionMl}` : ''}`,
    crumbs: [['Home', '/'], ['Collections', '/playlists'], [p.title, `/playlists/${p.slug}`]],
    sections: [
      { h2: `Songs in ${p.title}`, links: songLinks(list, 50) },
      { h2: 'More collections', links: collectionLinks().filter((l) => l.href !== `/playlists/${p.slug}`) },
    ],
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'MusicPlaylist', name: p.title, description: p.description, url: absUrl(`/playlists/${p.slug}`), numTracks: list.length, track: list.slice(0, 20).map(recording) },
      breadcrumb([['Home', '/'], ['Collections', '/playlists'], [p.title, `/playlists/${p.slug}`]]),
    ],
  };
}

export function languageMeta(l: Language): PageMeta {
  return {
    title: `${l.name} Devotional Songs – ${l.name} Bhakti Songs & Bhajans`,
    description: `${l.description} Discover ${l.name} devotional songs for Ayyappa, Ganapathi, Krishna, Shiva, Devi and more on BhaktiSwaram.`,
    path: `/language/${l.code}`, h1: `${l.name} Devotional Songs`, intro: l.description,
    crumbs: [['Home', '/'], ['Explore', '/explore'], [l.name, `/language/${l.code}`]],
    sections: [{ h2: `${l.name} songs`, links: songLinks(songsByLanguage(l.code), 50) }, { h2: 'Deities', links: deityLinks() }],
    jsonLd: [breadcrumb([['Home', '/'], ['Explore', '/explore'], [l.name, `/language/${l.code}`]])],
  };
}

export function songMeta(s: Song): PageMeta {
  const d = getDeity(s.deity);
  const lang = getLanguage(s.language)?.name ?? s.language;
  return {
    title: `${s.title}${s.titleNative && s.titleNative !== s.title ? ` (${s.titleNative})` : ''} – ${d?.shortName ?? ''} Devotional ${categoryLabel[s.category] ?? 'Song'}, ${lang}`,
    description: `${s.title}: a ${lang} ${d?.shortName ?? ''} devotional ${(categoryLabel[s.category] ?? 'song').toLowerCase()}${hasSinger(s) ? ` sung by ${artistNames(s)}` : ''}. Song details on BhaktiSwaram, with a link to the original recording.`,
    path: `/song/${s.id}`, image: `/og/${s.deity}.jpg`, type: 'music.song', // own artwork; YouTube thumbnails stay with the player
    h1: s.titleNative && s.titleNative !== s.title ? `${s.title} (${s.titleNative})` : s.title,
    intro: [
      `${s.title} is a ${lang} devotional ${(categoryLabel[s.category] ?? 'song').toLowerCase()} for ${d?.name ?? 'the Divine'}${hasSinger(s) ? `, sung by ${artistNames(s)}` : ''}.`,
      `Length ${mmss(s.durationSec)}. ${s.rights === 'verified' ? `Played on BhaktiSwaram with documented permission from ${s.license}.` : `Published on YouTube by the ${s.sourceChannel ?? 'uploader\'s'} channel; BhaktiSwaram links to that upload. The recording belongs to its rights holders.`}`,
      d ? d.intro : '',
    ].join(' '),
    crumbs: [['Home', '/'], [d?.name ?? 'Deities', `/deities/${s.deity}`], [s.title, `/song/${s.id}`]],
    sections: [
      { h2: 'Related devotional songs', links: songLinks(relatedSongs(s, 12)) },
      ...(d ? [{ h2: `More from ${d.name}`, links: [{ href: `/deities/${d.slug}`, label: `All ${d.shortName} devotional songs` }, ...collectionLinks(collectionsForDeity(d.slug, 3))] }] : []),
    ],
    noindex: false,
    jsonLd: [
      { '@context': 'https://schema.org', ...recording(s) },
      breadcrumb([['Home', '/'], [d?.name ?? 'Deities', `/deities/${s.deity}`], [s.title, `/song/${s.id}`]]),
    ],
  };
}

/** About, Contact, Privacy, Terms, Copyright and Suggest-a-song pages (text in src/content/pages.ts). */
export const infoMeta = (slug: PageSlug): PageMeta => {
  const p = infoPages[slug];
  return {
    title: p.seoTitle, description: p.seoDescription, path: p.path, h1: p.en.title, intro: p.en.intro,
    sections: p.en.blocks.map((b) => ({ h2: b.heading, links: [], text: [...(b.paragraphs ?? []), ...(b.list ?? [])] })),
    crumbs: [['Home', '/'], [p.en.title, p.path]],
    jsonLd: [breadcrumb([['Home', '/'], [p.en.title, p.path]])],
  };
};
export const aboutMeta = () => infoMeta('about');

export const searchMeta = (): PageMeta => ({
  title: 'Search Devotional Songs', description: 'Search devotional songs by name, deity, singer, album, language or playlist.', path: '/search', noindex: true,
});

export const libraryMeta = (): PageMeta => ({
  title: 'Your Library – Favourites, Playlists & Recently Played', description: 'Your favourite devotional songs, custom playlists and recently played songs.', path: '/library', noindex: true,
});

/** Every indexable route, used for prerendering and the sitemap. */
export function allRouteMeta(): PageMeta[] {
  return [
    homeMeta(), deitiesMeta(), exploreMeta(), playlistsMeta(),
    ...(Object.keys(infoPages) as PageSlug[]).map(infoMeta),
    ...deities.map(deityMeta),
    ...playlists.map(playlistMeta),
    ...languages.map(languageMeta),
    ...songs.map(songMeta),
  ];
}
export { SITE_NAME, SITE_URL, DEFAULT_IMAGE, absUrl } from './site';
