/**
 * Core content model for BhaktiSwaram.
 * Content lives in /src/content/*.json (editable via the /admin CMS) and is
 * accessed only through src/services/catalog.ts so it can later be swapped
 * for an API or headless CMS without touching UI components.
 */
export type DeitySlug =
  | 'ayyappa' | 'ganapathi' | 'krishna' | 'shiva' | 'devi'
  | 'murugan' | 'vishnu' | 'rama' | 'hanuman' | 'others';

export type LanguageCode = 'malayalam' | 'tamil' | 'hindi' | 'sanskrit' | 'telugu' | 'kannada';

export type SongCategory =
  | 'song' | 'bhajan' | 'mantra' | 'stotram' | 'aarti' | 'keerthanam' | 'suprabhatam';

export interface Song {
  id: string;
  title: string;
  titleNative?: string;
  deity: DeitySlug;
  artistIds: string[];
  albumId?: string;
  language: LanguageCode;
  durationSec: number;
  /** Optional custom artwork (must be listed in artwork.json). Falls back to deity art; YouTube thumbnails are never used. */
  coverImage?: string;
  /** Preferred source: an official YouTube upload (11-char video ID). */
  youtubeId?: string;
  /** Fallback source: a self-hosted, licensed audio file. */
  audioUrl?: string;
  category: SongCategory;
  tags: string[];
  featured: boolean;
  published: boolean;
  /** True for placeholder content that must be replaced before launch. */
  isDemo: boolean;
  plays: number;
  addedAt: string;
  /** YouTube channel that uploaded the video (prefer official label/artist channels). */
  sourceChannel?: string;
  license?: string;
  description?: string;
  /** Why an unpublished song is waiting for a human check (not shown to visitors). */
  review?: string;
  /**
   * Set to 'verified' by scripts/rights/build-rights.py ONLY when written permission is on file
   * (music source database status VERIFIED). Every other published song is NEEDS REVIEW:
   * listed with a link to its original upload and never played on BhaktiSwaram.
   */
  rights?: 'verified';
}

export interface CollectionRule {
  tags?: string[];
  categories?: SongCategory[];
  deities?: DeitySlug[];
  languages?: LanguageCode[];
}

export interface DeityCollection {
  key: string;
  title: string;
  description: string;
  match: CollectionRule;
}

export interface Deity {
  slug: DeitySlug;
  name: string;
  shortName: string;
  nativeName: string;
  aliases: string[];
  tagline: string;
  intro: string;
  /** Malayalam intro and tagline for the language switcher. */
  taglineMl?: string;
  introMl?: string;
  seoTitle: string;
  seoDescription: string;
  /** Symbolic artwork (original). */
  image: string;
  /** Traditional devotional painting (public domain), shown on cards, banners and covers. */
  photo?: { src: string; thumb: string; credit: string; license: string; sourceUrl: string };
  accent: string;
  order: number;
  collections: DeityCollection[];
}

export interface Artist {
  id: string;
  name: string;
  /** Name in Malayalam script, for display and search. */
  nativeName?: string;
  /** A record label or channel, used when the singer isn't named in the upload. */
  label?: boolean;
  bio?: string;
  isDemo?: boolean;
}

export interface Album {
  id: string;
  title: string;
  deity: DeitySlug;
  year?: number;
  artistIds: string[];
  isDemo?: boolean;
}

export interface Playlist {
  slug: string;
  title: string;
  description: string;
  titleMl?: string;
  descriptionMl?: string;
  /** 'collection' = one of the devotional collections shown on the home page. */
  kind?: 'collection' | 'playlist';
  seoTitle?: string;
  seoDescription?: string;
  theme: DeitySlug;
  mood?: string;
  /** Either a fixed song list, a rule, or both (fixed songs first). */
  songIds?: string[];
  rule?: CollectionRule;
  featured?: boolean;
}

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
  description: string;
}
