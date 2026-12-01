# BhaktiSwaram · ഭക്തിസ്വരം

A premium, mobile-first devotional music streaming website for Kerala devotees – Malayalam devotional songs, Ayyappa and Sabarimala songs, bhajans and mantras for every deity, in one peaceful place.

Built with **React 19 + Vite + TypeScript + Tailwind CSS 4 + React Router + Lucide**, deployable on **Netlify**.

---

## Features

- **Premium home page** – “Let Devotion Fill Your Day.” hero with a **Listen Now** button, today’s devotion, continue listening, the 10 devotional collections, browse by deity, a seasonal spotlight, popular songs, Malayalam bhajans, languages and an English + Malayalam introduction.
- **Malayalam / English switch** – the EN ⇄ മലയാളം button in the header, mobile menu and footer changes navigation, buttons, headings, deity names and intros, collection names, player labels and song titles (where a Malayalam title exists). The choice is remembered on the device. Malayalam uses Noto Sans Malayalam with comfortable line height and safe wrapping.
- **Devotional collections** – Morning Devotion, Evening Prayer, Sabarimala Special, Malayalam Bhajans, Mantras, Vishu Special, Onam Special, Navaratri Special, Shivaratri Special and Mandala Kalam Special, plus deity playlists. Each is a rule over song tags, categories, deities and languages (`src/content/playlists.json`), so new songs join automatically.
- **Deity pages** – traditional public-domain painting, English and Malayalam introduction, popular songs, themed sub-collections, every song for that deity (paged), related collections, singers and other deities.
- **Persistent music player** – play/pause, previous/next, seek, volume/mute, repeat (off/all/one), shuffle, queue, **sleep timer** (15–90 minutes or end of song), keyboard shortcuts, lock-screen controls (Media Session), loading/error states with retry and auto-skip. Playback continues while you move between pages; on phones a mini player sits above the bottom navigation.
- **YouTube playback inside the site** – songs stream through YouTube’s official IFrame Player API from official label/artist channels. The video stays visible (≥ 200×200, as YouTube’s terms require); hiding it pauses playback.
- **Sharing** – **WhatsApp** share (wa.me link with the song name, singer and page link) from every song menu, song page and the full-screen player, plus native share / copy link.
- **Library without sign-up** – favourites, recently played, personal playlists, recent searches, all saved in `localStorage`.
- **Search** – songs, deities, singers, playlists and languages in English **or Malayalam** (e.g. അയ്യപ്പൻ, ഗുരുവായൂരപ്പൻ, ഹരിവരാസനം, ഭജന), typo-tolerant, with live suggestions.
- **SEO** – every route (3,800+) is prerendered with a unique title, description, canonical URL, Open Graph/Twitter tags, JSON-LD (WebSite, CollectionPage, MusicPlaylist, MusicRecording, BreadcrumbList) and crawlable content; `sitemap.xml` and `robots.txt` are generated.
- **Performance** – route-level code splitting, song data in its own long-cached chunk, search index built on first use, lazy images with smaller YouTube thumbnails in lists, WebP deity paintings, self-hosted fonts with `font-display: swap` and Malayalam loaded only when needed, long cache headers for hashed assets.

## Content & licensing

| What | Status |
| --- | --- |
| **3,767 YouTube songs** | Collected from an allowlist of official label and artist channels (MC Audios, T-Series Bhakti Sagar, Manorama Music, CL Records, Saregama, Sargam, Giri Bhakti, Rajshri Soul and others). Each video was checked to allow embedding. Deity, language, category and singer were assigned automatically from video titles, so a few may need correcting in `songs.json`. Singers are only credited when named in the upload; otherwise the uploading label is shown. |
| **Deity paintings** | Public-domain works (mostly Raja Ravi Varma and Ravi Varma Press prints) from Wikimedia Commons, credited on the About page. |
| **Demo tracks** | Removed. |

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # validate content → typecheck → build → prerender SEO pages
npm run preview      # serve the production build
```

Requires Node 20+ (Netlify uses Node 22).

## Deploying to Netlify

**Quickest (no build needed):** open [app.netlify.com/drop](https://app.netlify.com/drop) and drag the **`dist`** folder from this ZIP onto the page. It is already built and includes the `_redirects` routing rule.

**Recommended (automatic builds):**

1. Push this repository to GitHub (already done if you are reading this there).
2. In Netlify: **Add new site → Import an existing project → GitHub →** pick `BhaktiSwaram`.
3. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - SPA fallback: every unknown path is served `app.html` with status 200, while prerendered pages such as `/deities/ayyappa` are served directly – so direct links and refreshes work everywhere.
4. **Environment variable** (Site configuration → Environment variables): set `VITE_SITE_URL` to your live URL, e.g. `https://bhaktiswaram.com` (no trailing slash). It is used for canonical URLs, Open Graph tags and the sitemap. Redeploy after changing it.
5. After the first deploy, submit `https://<your-domain>/sitemap.xml` in Google Search Console.

## Deploying to Hostinger (shared / Single Web Hosting)

Shared hosting can't run `npm run build`, so the built site is published to a separate
branch, **`hostinger`**, that contains only ready-to-serve files plus an `.htaccess`
(page routing, 301s for merged songs, caching, compression and security headers – the
Apache/LiteSpeed equivalent of `netlify.toml`).

1. hPanel → **Websites → Manage → Advanced → Git**.
2. Repository: `https://github.com/note3tws-alt/BhaktiSwaram.git`, Branch: `hostinger`, Directory: leave empty (`public_html`, which must be empty the first time).
3. **Create**, then **Deploy**. Turn on **Auto Deployment** and add the webhook URL it shows to GitHub (repo → Settings → Webhooks) to update on every push.

To refresh the branch after changing content: `npm run build`, then copy `dist/` (including `.htaccess`) into the `hostinger` branch and push.
Set `VITE_SITE_URL` to your domain when building if Hostinger becomes the main address.

## Adding songs

> Full field reference, the clean-up script and collection rules are in **[CONTENT.md](CONTENT.md)**.

All content lives in `src/content/*.json`. Components never hard-code songs.

### Easiest: the helper script

```bash
npm run add:song
```

Paste a YouTube link, answer a few questions (title, Malayalam title, deity, singer, language, type, duration, tags, channel), and the song is added. New singers are created automatically. Then `npm run dev` to check, commit and push – Netlify redeploys.

### By hand

Add an object to `src/content/songs.json`:

```json
{
  "id": "harivarasanam-yesudas",
  "title": "Harivarasanam",
  "titleNative": "ഹരിവരാസനം",
  "deity": "ayyappa",
  "artistIds": ["kj-yesudas"],
  "albumId": "optional-album-id",
  "language": "sanskrit",
  "durationSec": 178,
  "category": "stotram",
  "tags": ["harivarasanam", "sabarimala", "evening"],
  "youtubeId": "GUWTs7JOAJc",
  "audioUrl": "",
  "coverImage": "",
  "featured": true,
  "published": true,
  "isDemo": false,
  "plays": 20000,
  "addedAt": "2026-12-01",
  "sourceChannel": "Saregama Malayalam",
  "license": "Streamed via YouTube's official embedded player from the Saregama Malayalam channel."
}
```

- `youtubeId` – the 11 characters after `v=` in the YouTube link. Use **official** uploads only (label, artist, temple devaswom). If an owner has disabled embedding, the player shows a friendly message and skips to the next song.
- `audioUrl` – alternatively, a licensed MP3 placed in `public/audio/…` (or a CDN URL). Used when there is no `youtubeId`.
- `deity` – one of `ayyappa, ganapathi, krishna, shiva, devi, murugan, vishnu, rama, hanuman, others`.
- `language` – `malayalam, tamil, hindi, sanskrit, telugu, kannada`. `category` – `song, bhajan, mantra, stotram, aarti, keerthanam, suprabhatam`.
- `tags` drive deity collections and playlists (e.g. `harivarasanam`, `sabarimala`, `morning`, `evening`, `navaratri`, `guruvayur`, `thaipooyam`).
- `featured` songs rotate as “Today’s devotion”. `plays` is a popularity score used for ordering. `published: false` hides a song.
- Singers go in `artists.json`, albums in `albums.json`.

`npm run build` runs `scripts/validate-content.mjs` first and stops on unknown deities/artists, malformed YouTube IDs, missing audio files or duplicate IDs.


### Playlists & deity collections

- Curated playlists (`playlists.json`) use either a fixed `songIds` list, a `rule` (by `tags`, `categories`, `deities`, `languages`), or both.
- Each deity in `deities.json` has `collections` with the same rule format – that is how the Ayyappa page builds its Harivarasanam, Sabarimala, bhajan and mantra sections automatically.

## Project structure

```
src/
  components/  layout/ (header, nav, footer, search) · player/ (bar, video dock, now playing, queue) · music/ · ui/
  content/     songs, deities, artists, albums, playlists, languages (JSON – the CMS)
  context/     PlayerContext (playback state machine), LibraryContext, UIContext, ToastContext
  services/    catalog (content API), search, library repository, seasonal, player/ engines (YouTube, HTML5 audio)
  seo/         shared page metadata used by both the app and the prerenderer
  pages/       one file per route (lazy-loaded)
  hooks/       useSeo
scripts/       content validation, SEO prerender, add-song helper, artwork and OG image generators, YouTube import classifier (`scripts/import/`)
public/        deity paintings, artwork, OG images, favicon, manifest
```

### Built for growth

- **Accounts & cloud sync** – implement `LibraryRepository` (`src/services/library.ts`) against Supabase/Firebase/your API and pass it to `<LibraryProvider repository={…}>`.
- **Headless CMS / API** – only `src/services/catalog.ts` reads content; swap the JSON imports for API calls.
- **More sources** – add another `PlaybackEngine` (`src/services/player/types.ts`), e.g. a licensed streaming CDN or podcasts.
- **Artist & album pages, temple content, festivals** – the data model already has artists, albums, tags and seasonal logic to build on.
- **Mobile apps** – the content JSON and service layer can be shared with a React Native app; a web manifest is included for “Add to Home Screen”.

## Known limitations

- On phones, YouTube may stop playback when the screen locks or the browser goes to the background – this is a YouTube restriction. Self-hosted licensed audio continues in the background where the browser allows.
- Library data is per device/browser until accounts are added.

## Bulk-importing songs from YouTube

`scripts/import/classify-youtube.py` turns a list of YouTube videos (`[id, title, channel, channelId, seconds, searchQuery]`) into catalog entries.
It keeps only uploads from an allowlist of official label and artist channels, drops film songs, remixes and non-matching content, and works out deity, language, category and singer from the title.
Every video was checked with YouTube's oEmbed endpoint first, so only videos that allow embedding are included.

```bash
python3 scripts/import/classify-youtube.py raw-videos.json out.json
```

Imported songs leave out fields that hold their default values (`featured`, `published`, `isDemo`, `plays`, `tags`, `addedAt`, `license`); `services/catalog.ts` fills them in at load time.
