# Managing BhaktiSwaram content

All content is JSON in `src/content/`. The app reads it only through
`src/services/catalog.ts`, and `npm run build` refuses to build if anything is
inconsistent (`scripts/validate-content.mjs`).

## Song structure (`songs.json`)

One song per line. Fields that hold their default value can be left out.

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | URL slug, lowercase letters, numbers and dashes. Never reuse an old id. |
| `title` | yes | Song title as credited, without "Video Song", "with Lyrics", hashtags or the singer's name. |
| `titleNative` | – | Title in Malayalam script (shown when the site is in Malayalam, and searchable). |
| `deity` | yes | `ayyappa`, `ganapathi`, `krishna`, `shiva`, `devi`, `murugan`, `vishnu`, `rama`, `hanuman` or `others`. |
| `artistIds` | yes | Singers from `artists.json`. If the upload names no singer, use the label/channel artist (`"label": true`). |
| `albumId` | – | Album from `albums.json`, only when the album is actually known. |
| `language` | yes | `malayalam`, `sanskrit`, `tamil`, `hindi`, `telugu`, `kannada`. |
| `durationSec` | yes | The video's real length in seconds. |
| `category` | yes | `song`, `bhajan`, `mantra`, `stotram`, `aarti`, `keerthanam`, `suprabhatam`. |
| `tags` | – | Collection tags: `morning`, `evening`, `sabarimala`, `mandala`, `vishu`, `onam`, `navaratri`, `shivaratri`, `bhajan`, `harivarasanam`. |
| `youtubeId` | yes* | 11-character video id. Shown as a link unless the song is VERIFIED. |
| `sourceChannel` | yes* | Name of that YouTube channel (shown as attribution). |
| `audioUrl` | yes* | Alternative to `youtubeId`: a self-hosted file you have the rights to (add `license`). |
| `featured` | – | `true` to make it eligible for "Today's devotion". |
| `plays` | – | Optional editorial weight for ordering (not shown to visitors). |

Artwork is always the deity illustration; YouTube thumbnails are never used (`coverImage` must be listed in artwork.json).

## Rights rules (read before adding anything)

`src/content/rights.json` is the **music source database**: one record per song with singer,
composer, lyricist, album/producer, YouTube URL, channel name and URL, whether the channel is
confirmed as an authorised source, embedding status, permission/licence and a status:

- **VERIFIED** – `permissionStatus: "granted"` **and** `rightsHolder` **and** `permissionReference`
  (a letter, licence or contract on file). Only these songs play on the site.
- **NEEDS REVIEW** – listed with a link to the original upload; never played here.
- **REMOVE** – unpublished (404). Also used for disputed songs (`dispute`) and `manualStatus: "REMOVE"`.

Edit only the manual fields in rights.json, then run `python3 scripts/rights/build-rights.py`;
it copies the decision into songs.json (`rights: "verified"` / `published: false`).
The build refuses a playable song without documented permission, any image not listed in
`src/content/artwork.json`, and any audio/video file in `public/`.

YouTube availability, embedding, an "official" channel or a verified badge are **not** permission.

Copyright complaints arrive privately at `/admin` (set `ADMIN_TOKEN`, 24+ random characters, in
Netlify environment variables; on Hostinger put it in `bhaktiswaram-data/admin-token.txt`).
"Disable song now" hides it within a minute; record the final decision in rights.json.

## Adding songs

```bash
npm run add:song          # paste a YouTube link and answer a few questions
npm run validate:content  # check everything
```

Before adding a video, open `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=VIDEO_ID&format=json`.
It must return the video's details (HTTP 200). A 401 means the owner does not allow embedding, so it will not play on the site.

## Cleaning up after a bulk import

```bash
npm run clean:catalog     # python3 scripts/catalog/clean-catalog.py  (add --dry to preview)
```

This removes duplicate uploads of the same song, strips packaging words from titles,
moves "by <singer>" into the singer field, merges duplicate singers and applies the
reviewed corrections in `scripts/catalog/fixes.json`:

- `deity` – move a song to the right deity (`"song-id": "devi"`).
- `remove` – songs that should not be on the site (film songs, entries without a real title).
- `artistNative` – Malayalam names for singers.

Every removed duplicate is recorded in `song-aliases.json`. Old song links,
favourites and saved playlists follow the alias, and Netlify 301-redirects the old URL.

## Collections and playlists (`playlists.json`)

A collection is rule-based, so new songs join it automatically when they carry the right tag:

```json
{ "slug": "vishu-special", "kind": "collection", "title": "Vishu Special", "titleMl": "വിഷു സ്പെഷ്യൽ",
  "theme": "krishna", "rule": { "tags": ["vishu"] } }
```

Rule fields: `deities` and `languages` must all match; `tags` and `categories` match if any one does.
Use `songIds` for a hand-picked list. Add `seoTitle` and `seoDescription` for the page's Google listing.

## Deities (`deities.json`)

Each deity has English and Malayalam names, intro text (`intro`, `introMl`), SEO title and
description, a public-domain painting under `public/images/deity-photos/` and sub-collections.
A new deity also needs its slug added to `DeitySlug` in `src/types/catalog.ts`.

## Festival spotlight

`src/services/seasonal.ts` picks the collection shown on the home page by date
(Mandala–Makaravilakku, Shivaratri, Vishu, Karkidakam, Onam, Navaratri).
