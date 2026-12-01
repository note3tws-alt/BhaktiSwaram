import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Flame, Headphones, Play, Sparkles } from 'lucide-react';
import {
  artistNames, smallCoverFor, collections, collectionsForDeity, hasSinger, coverFor, dailySong, deities, deityPhoto, deityThumb, getDeity, getLanguage, getPlaylist,
  getSong, languages, playlistSongs, popularSongs, recentlyAdded, singersByCount, songs, songsByLanguage,
} from '../services/catalog';
import { currentSeason } from '../services/seasonal';
import { usePlayer, usePlayerTime } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { useLocale } from '../context/LocaleContext';
import { useSeo } from '../hooks/useSeo';
import { homeMeta } from '../seo/meta';
import { formatTime, greeting } from '../lib/format';
import { Section } from '../components/ui/Section';
import { DeityCard } from '../components/music/DeityCard';
import { SongCard } from '../components/music/SongCard';
import { SongList } from '../components/music/SongRow';
import { Artwork } from '../components/ui/Artwork';
import { buttonClass } from '../components/ui/Button';
import type { Playlist, Song } from '../types/catalog';
import { mostPlayed, usePlayCounts } from '../services/plays';

const meta = homeMeta();
const heroDeities = ['ayyappa', 'krishna', 'devi'].map((s) => getDeity(s)!);

function Hero({ onListen }: { onListen: () => void }) {
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const g = greeting();
  const quick = ['sabarimala-special', 'malayalam-bhajans', 'mantras', 'morning-devotion'].map((s) => getPlaylist(s)).filter(Boolean) as Playlist[];
  return (
    <section className="relative isolate overflow-hidden bg-maroon-night text-white">
      {/* layered background: saffron glow, kolam dots, lamp art */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_35%,rgb(224_123_36/0.35),transparent_55%),radial-gradient(ellipse_at_10%_100%,rgb(201_149_43/0.22),transparent_50%)]" />
      <div aria-hidden className="bg-kolam absolute inset-0 -z-10 opacity-25" />
      {/* mobile: one painting behind the text */}
      <img src={deityPhoto(heroDeities[0])} alt="" width={600} height={800} fetchPriority="high"
        className="absolute inset-y-0 right-0 -z-10 h-full w-3/4 object-cover object-top opacity-35 [mask-image:linear-gradient(to_left,black_30%,transparent)] md:hidden" />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-28 pt-12 md:grid-cols-[1.15fr_1fr] md:px-6 md:pb-36 md:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-gold-pale backdrop-blur animate-fade-up">
            <Sparkles size={14} /> {ml ? g.native : g.label} · <span className={ml ? '' : 'ml'}>{t('home.badge')}</span>
          </p>
          <h1 className={`mt-5 font-bold tracking-tight animate-fade-up ${ml ? 'ml text-[2.3rem] leading-[1.25] md:text-6xl' : 'font-display text-[3.1rem] leading-[0.98] md:text-[5.5rem]'}`}>
            <span className="block">{t('home.title1')}</span>
            <span className="block bg-gradient-to-r from-gold-pale via-gold-light to-saffron bg-clip-text pb-1 text-transparent">{t('home.title2')}</span>
          </h1>
          <p className={`mt-5 max-w-xl text-white/80 animate-fade-up ${ml ? 'ml text-base leading-relaxed md:text-lg' : 'text-lg md:text-xl'}`}>{t('home.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3 animate-fade-up">
            <button onClick={onListen} className={buttonClass('gold', 'px-7 py-3.5 text-base shadow-[0_12px_30px_-10px_rgb(231_194_107/0.8)]')}>
              <Headphones size={19} /> {t('action.listenNow')}
            </button>
            <Link to="/deities" className={buttonClass('light', 'px-6 py-3.5 text-base')}>{t('action.browseDeities')}</Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-2" aria-label={t('nav.collections')}>
            {quick.map((p) => (
              <li key={p.slug}>
                <Link to={`/playlists/${p.slug}`} className={`inline-flex rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white/80 transition hover:border-gold-light hover:text-gold-pale ${ml ? 'ml' : ''}`}>
                  {L.playlistTitle(p)}
                </Link>
              </li>
            ))}
          </ul>
          <dl className="mt-9 flex gap-8 text-sm text-white/60">
            <div><dt className="sr-only">{t('home.stat.songs')}</dt><dd><span className="font-display text-3xl font-bold text-white">{songs.length.toLocaleString('en-IN')}+</span> {t('home.stat.songs')}</dd></div>
            <div><dt className="sr-only">{t('home.stat.deities')}</dt><dd><span className="font-display text-3xl font-bold text-white">{deities.length - 1}</span> {t('home.stat.deities')}</dd></div>
            <div><dt className="sr-only">{t('home.stat.collections')}</dt><dd><span className="font-display text-3xl font-bold text-white">{collections.length}</span> {t('home.stat.collections')}</dd></div>
          </dl>
        </div>
        {/* desktop: three paintings in temple-arch frames */}
        <div aria-hidden className="relative hidden h-[30rem] md:block">
          {heroDeities.map((d, i) => (
            <div key={d.slug}
              className={`absolute overflow-hidden rounded-t-[999px] rounded-b-3xl border-[3px] border-gold/60 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] ${
                i === 0 ? 'left-1/2 top-0 z-10 h-[27rem] w-60 -translate-x-1/2' : i === 1 ? 'left-0 top-20 h-80 w-48 opacity-90' : 'right-0 top-20 h-80 w-48 opacity-90'}`}>
              <img src={deityPhoto(d)} alt="" width={600} height={800} fetchPriority={i === 0 ? 'high' : 'auto'} className="size-full object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-night/60 via-transparent to-transparent" />
            </div>
          ))}
          <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-light/70 to-transparent" />
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cream to-transparent" />
    </section>
  );
}

function DailyDevotion({ song }: { song: Song }) {
  const player = usePlayer();
  const L = useLocale();
  const { t } = L;
  const deity = getDeity(song.deity);
  const playing = player.current?.id === song.id && player.status === 'playing';
  const today = new Date().toLocaleDateString(L.locale === 'ml' ? 'ml-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const lang = getLanguage(song.language);
  return (
    <section aria-labelledby="daily-title" className="relative -mt-20 md:-mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-ivory p-4 shadow-lift ring-1 ring-gold/25 md:flex md:items-center md:gap-8 md:p-6">
        <div aria-hidden className="bg-kolam pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-saffron via-gold to-maroon" />
        <Artwork src={coverFor(song)} alt={`${song.title} artwork`} fallback={deityThumb(deity)} eager className="relative float-left mr-4 aspect-square w-[7.5rem] rounded-2xl shadow-card sm:w-32 md:float-none md:mr-0 md:w-52" size={416} />
        <div className="relative min-w-0 md:flex-1">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-saffron"><Flame size={14} /> {t('home.today')} · {today}</p>
          <h2 id="daily-title" className={`mt-1 font-bold leading-tight text-maroon-deep ${L.locale === 'ml' && song.titleNative ? 'ml text-2xl md:text-4xl' : 'font-display text-[1.7rem] md:text-5xl'}`}>{L.songTitle(song)}</h2>
          <dl className="clear-left mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted md:clear-none">
            <div className="flex gap-1"><dt className="sr-only">{t('song.deity')}</dt><dd><Link to={`/deities/${song.deity}`} className="font-semibold text-maroon hover:underline">{L.deityName(deity)}</Link></dd></div>
            <div className="flex gap-1">{hasSinger(song) ? <dt>{t('home.singer')}:</dt> : <dt className="sr-only">Label</dt>}<dd>{artistNames(song)}</dd></div>
            <div className="flex items-center gap-1"><dt className="sr-only">{t('song.duration')}</dt><dd className="flex items-center gap-1"><Clock size={14} /> {formatTime(song.durationSec)}</dd></div>
            <div><dt className="sr-only">{t('song.language')}</dt><dd>{L.locale === 'ml' ? lang?.nativeName : lang?.name}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={() => player.playSong(song, [song, ...popularSongs(20).filter((s) => s.id !== song.id)])} className={buttonClass('primary', 'px-6 py-3')}>
              <Play size={18} fill="currentColor" /> {playing ? t('home.playingNow') : t('home.playToday')}
            </button>
            <Link to={`/deities/${song.deity}`} className={buttonClass('outline', 'py-3')}>{t('home.moreOf', { deity: L.deityShort(deity) })}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContinueListening() {
  const player = usePlayer();
  const { currentTime } = usePlayerTime();
  const lib = useLibrary();
  const L = useLocale();
  const { t } = L;
  const last = lib.recent.length ? getSong(lib.recent[0].songId) : undefined;
  const paused = player.current && player.status !== 'playing' && player.status !== 'loading' ? player.current : null;
  // Nothing loaded yet in this visit: offer the last song this device played.
  const song = paused ?? (!player.current ? last : undefined);
  if (!song) return null;
  const resume = () => (paused ? player.play() : player.playSong(song, [song]));
  return (
    <Section title={t('home.continue')} eyebrow={t('home.welcomeBack')} to="/library?tab=recent" linkLabel={t('home.history')} id="continue">
      <button onClick={resume} className="flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-maroon-deep to-maroon p-3 text-left text-white shadow-lift transition hover:brightness-110 md:max-w-xl">
        <Artwork src={smallCoverFor(song)} alt="" fallback={deityThumb(getDeity(song.deity))} className="size-16 rounded-xl" size={128} />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wider text-gold-light">{t('home.resume')}</span>
          <span className="block truncate font-semibold">{L.songTitle(song)}</span>
          <span className="block text-xs text-white/60">{paused && currentTime > 1 ? `${formatTime(currentTime)} / ${formatTime(song.durationSec)}` : artistNames(song)}</span>
        </span>
        <span className="grid size-12 place-items-center rounded-full bg-gold-light text-maroon-night"><Play size={20} fill="currentColor" className="ml-0.5" /></span>
      </button>
    </Section>
  );
}

/** Songs this device played before (kept only in the visitor's browser). */
function RecentlyPlayed() {
  const lib = useLibrary();
  const { t } = useLocale();
  const recent = useMemo(() => lib.recent.map((r) => getSong(r.songId)).filter(Boolean) as Song[], [lib.recent]);
  if (recent.length < 2) return null;
  return (
    <Section title={t('home.recentlyPlayed')} subtitle={t('home.recentlyPlayedSub')} to="/library?tab=recent" linkLabel={t('action.seeAll')} id="recently-played">
      <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
        {recent.slice(0, 12).map((s) => <SongCard key={s.id} song={s} context={recent} />)}
      </div>
    </Section>
  );
}

/** Singers with the most songs; each card opens Explore filtered to that singer. */
function BrowseBySinger() {
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const top = useMemo(() => singersByCount(5).slice(0, 12), []);
  if (!top.length) return null;
  return (
    <Section title={t('home.singers')} subtitle={t('home.singersSub')} eyebrow={t('home.singersEyebrow')} to="/explore" linkLabel={t('action.seeAll')} id="singers">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {top.map(({ artist, count }) => {
          const name = (ml && artist.nativeName) || artist.name;
          const initials = artist.name.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
          return (
            <li key={artist.id}>
              <Link to={`/explore?singer=${artist.id}`}
                className="group flex h-full flex-col items-center rounded-2xl bg-ivory p-4 text-center shadow-card ring-1 ring-sand-dark/70 transition hover:-translate-y-1 hover:shadow-lift hover:ring-gold">
                <span aria-hidden className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-maroon to-maroon-deep font-display text-xl font-bold text-gold-pale ring-2 ring-gold/50">{initials}</span>
                <span className={`mt-3 block font-semibold leading-tight text-maroon-deep ${ml && artist.nativeName ? 'ml' : ''}`}>{name}</span>
                <span className="mt-1 block text-xs text-muted">{t('unit.songs', { n: count })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** Collections suggested from what this listener plays and saves most (stored only in their browser). */
function SuggestedForYou() {
  const lib = useLibrary();
  const L = useLocale();
  const { t } = L;
  const picks = useMemo(() => {
    const count = new Map<string, number>();
    const add = (id: string, w: number) => { const s = getSong(id); if (s && s.deity !== 'others') count.set(s.deity, (count.get(s.deity) ?? 0) + w); };
    lib.recent.slice(0, 30).forEach((r) => add(r.songId, 1));
    lib.favourites.slice(0, 30).forEach((id) => add(id, 2));
    const top = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => getDeity(slug)!).filter(Boolean);
    if (!top.length) return null;
    const lists: Playlist[] = [];
    for (const d of top.slice(0, 3)) for (const p of collectionsForDeity(d.slug, 3)) if (!lists.includes(p)) lists.push(p);
    return { deity: top[0], lists: lists.slice(0, 4) };
  }, [lib.recent, lib.favourites]);
  if (!picks || !picks.lists.length) return null;
  return (
    <Section title={t('home.suggested')} subtitle={t('home.suggestedSub', { deity: L.deityShort(picks.deity) })} eyebrow={t('home.forYou')} id="suggested">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4">
        {picks.lists.map((p) => <CollectionTile key={p.slug} p={p} />)}
      </div>
    </Section>
  );
}

/** Large artwork tile for one devotional collection. */
function CollectionTile({ p, big, className = '' }: { p: Playlist; big?: boolean; className?: string }) {
  const L = useLocale();
  const player = usePlayer();
  const deity = getDeity(p.theme);
  const list = playlistSongs(p);
  const ml = L.locale === 'ml';
  return (
    <article className={`group relative overflow-hidden rounded-3xl shadow-card ring-1 ring-gold/25 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${big ? 'col-span-2 row-span-2' : ''} ${className}`}>
      <Link to={`/playlists/${p.slug}`} className="block h-full">
        <div className={big ? 'aspect-square sm:aspect-auto sm:h-full' : 'aspect-[4/5]'}>
          <img src={big ? deityPhoto(deity) : deityThumb(deity)} alt="" width={big ? 600 : 300} height={big ? 800 : 400} loading="lazy" decoding="async"
            className="size-full object-cover object-top transition duration-700 group-hover:scale-105" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-night via-maroon-night/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
          <h3 className={`font-bold leading-tight text-white ${ml ? 'ml text-base md:text-lg' : `font-display ${big ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'}`}`}>{L.playlistTitle(p)}</h3>
          {!ml && p.titleMl && <p className="ml mt-0.5 text-xs text-gold-pale/85">{p.titleMl}</p>}
          {big && <p className={`mt-2 line-clamp-2 max-w-sm text-sm text-white/75 ${ml ? 'ml' : ''}`}>{L.playlistDescription(p)}</p>}
          <p className="mt-1 text-xs text-white/60">{L.t('unit.songs', { n: list.length })}</p>
        </div>
      </Link>
      {list.length > 0 && (
        <button onClick={() => player.playQueue(list)} aria-label={`Play ${p.title}`}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-maroon-night shadow-lift transition hover:scale-105 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
          <Play size={17} fill="currentColor" className="ml-0.5" />
        </button>
      )}
    </article>
  );
}

function SeasonalBanner() {
  const L = useLocale();
  const season = currentSeason();
  const pl = getPlaylist(season.playlistSlug);
  const deity = getDeity(season.deity);
  if (!pl) return null;
  const ml = L.locale === 'ml';
  return (
    <section className="mt-14">
      <Link to={`/playlists/${pl.slug}`} className="group relative block overflow-hidden rounded-3xl bg-maroon-night p-6 text-white shadow-lift md:p-10">
        <img src={deityPhoto(deity)} alt="" width={600} height={800} loading="lazy" className="absolute inset-y-0 right-0 h-full w-full object-cover object-top opacity-40 transition duration-700 [mask-image:linear-gradient(to_left,black_40%,transparent_95%)] group-hover:scale-105 md:w-1/2 md:opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-night via-maroon-night/90 to-transparent" />
        <div aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-saffron to-gold" />
        <div className="relative max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">{L.t('home.season')}</p>
          <h2 className={`mt-2 font-bold leading-tight ${ml ? 'ml text-3xl md:text-4xl' : 'font-display text-4xl md:text-5xl'}`}>{ml ? season.native : season.title}</h2>
          {!ml && <p className="ml mt-1 text-gold-pale/90">{season.native}</p>}
          <p className={`mt-3 text-white/75 ${ml ? 'ml' : ''}`}>{ml ? season.descriptionMl : season.description}</p>
          <span className="mt-5 inline-flex items-center gap-2 font-semibold text-gold-light">{L.t('home.listenTo', { title: L.playlistTitle(pl) })} <ArrowRight size={18} className="transition group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </section>
  );
}

/** Original, keyword-relevant intro text in English and Malayalam with internal links. */
function AboutBlock() {
  const L = useLocale();
  return (
    <section aria-labelledby="about-home" className="mt-16 grid gap-8 rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60 md:grid-cols-2 md:p-10">
      <div>
        <h2 id="about-home" className="font-display text-3xl font-bold leading-tight text-maroon-deep">{L.t('home.about.title')}</h2>
        <p className="mt-3 text-muted">
          BhaktiSwaram brings together <Link to="/language/malayalam" className="font-semibold text-maroon hover:underline">Malayalam devotional songs</Link> and
          Malayalam bhakti songs from official label and artist channels. Listen to <Link to="/deities/ayyappa" className="font-semibold text-maroon hover:underline">Ayyappa devotional songs</Link>,
          the <Link to="/song/harivarasanam-yesudas" className="font-semibold text-maroon hover:underline">Harivarasanam song</Link>, <Link to="/deities/ganapathi" className="font-semibold text-maroon hover:underline">Ganapathi songs</Link>,
          {' '}<Link to="/deities/krishna" className="font-semibold text-maroon hover:underline">Krishna</Link> and <Link to="/deities/shiva" className="font-semibold text-maroon hover:underline">Shiva devotional songs</Link>,
          and <Link to="/playlists/malayalam-bhajans" className="font-semibold text-maroon hover:underline">Malayalam bhajans</Link> for morning prayer, evening namajapam and every festival.
        </p>
      </div>
      <div lang="ml" className="ml leading-relaxed text-muted">
        <h3 className="text-xl font-bold text-maroon-deep">ഭക്തിസ്വരം – മലയാളം ഭക്തിഗാനങ്ങളുടെ ഇടം</h3>
        <p className="mt-3">
          അയ്യപ്പ ഭക്തിഗാനങ്ങൾ, ഗുരുവായൂരപ്പൻ ഗാനങ്ങൾ, ദേവീ സ്തുതികൾ, ശിവ ഭജനകൾ, മന്ത്രങ്ങൾ – ഔദ്യോഗിക ചാനലുകളിൽ നിന്നുള്ള മലയാളം ഹിന്ദു ഭക്തിഗാനങ്ങൾ ഒരിടത്ത്.
          മണ്ഡലകാലത്തിനും വിഷുവിനും ഓണത്തിനും നവരാത്രിക്കും ശിവരാത്രിക്കും പ്രത്യേക ശേഖരങ്ങളും കേൾക്കാം.
        </p>
      </div>
    </section>
  );
}

export default function HomePage() {
  useSeo(meta);
  const L = useLocale();
  const { t } = L;
  const player = usePlayer();
  const daily = useMemo(() => dailySong(), []);
  const { counts } = usePlayCounts();
  // Each song appears in only one home-page section: earlier sections take precedence.
  const { top, popular, bhajans, fresh } = useMemo(() => {
    const used = new Set<string>([daily.id]);
    const take = (list: Song[], n: number) => {
      const out: Song[] = [];
      for (const s of list) { if (out.length >= n) break; if (!used.has(s.id)) { used.add(s.id); out.push(s); } }
      return out;
    };
    const mp = mostPlayed(counts, 10).map((x) => x.song);
    const topList = mp.length >= 3 ? take(mp, 10) : [];
    return {
      top: topList,
      popular: take(popularSongs(60), 14),
      bhajans: take(playlistSongs(getPlaylist('malayalam-bhajans')!), 8),
      fresh: take(recentlyAdded(60), 12),
    };
  }, [daily, counts]);
  const featured = collections.find((c) => c.slug === currentSeason().playlistSlug) ?? collections[0];
  const rest = collections.filter((c) => c !== featured);
  // two deity playlists round the grid out to full rows
  const extras = ['krishna-devotional-collection', 'ganapathi-bhajans'].map((s) => getPlaylist(s)!).filter(Boolean);
  const listenNow = () => player.playSong(daily, [daily, ...popular.filter((s) => s.id !== daily.id)]);

  return (
    <>
      <Hero onListen={listenNow} />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <DailyDevotion song={daily} />
        <ContinueListening />
        <RecentlyPlayed />
        <SuggestedForYou />

        <Section title={t('home.collections')} subtitle={t('home.collectionsSub')} eyebrow={t('nav.collections')} to="/playlists" linkLabel={t('action.seeAll')} id="collections">
          <div className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
            <CollectionTile p={featured} big />
            {rest.map((p) => <CollectionTile key={p.slug} p={p} />)}
            {extras.map((p, i) => <CollectionTile key={p.slug} p={p} className={i === 1 ? 'max-sm:hidden' : ''} />)}
          </div>
        </Section>

        <Section title={t('home.deities')} subtitle={t('home.deitiesSub')} eyebrow={t('nav.deities')} to="/deities" linkLabel={t('action.seeAll')} id="deities">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {deities.map((d) => <DeityCard key={d.slug} deity={d} />)}
          </div>
        </Section>

        <SeasonalBanner />

        <MostPlayed top={top} />

        <Section title={t('home.popular')} subtitle={t('home.popularSub')} eyebrow={t('home.trending')} to="/explore" linkLabel={t('action.seeAll')} id="popular">
          <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
            {popular.map((s) => <SongCard key={s.id} song={s} context={popular} />)}
          </div>
        </Section>

        <Section title={t('home.malayalamBhajans')} subtitle={t('home.malayalamBhajansSub')} eyebrow={t('home.malayalamEyebrow')} to="/playlists/malayalam-bhajans" linkLabel={t('action.seeAll')} id="bhajans">
          <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
            <SongList songs={bhajans} context={bhajans} pageSize={8} />
          </div>
        </Section>

        <Section title={t('home.recent')} subtitle={t('home.recentSub')} eyebrow={t('home.recentEyebrow')} to="/explore?sort=newest" linkLabel={t('action.seeAll')} id="new-additions">
          <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
            {fresh.map((s) => <SongCard key={s.id} song={s} context={fresh} />)}
          </div>
        </Section>

        <BrowseBySinger />

        <Section title={t('home.languages')} subtitle={t('home.languagesSub')} eyebrow={t('song.language')} id="languages">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {languages.map((l, i) => (
              <Link key={l.code} to={`/language/${l.code}`}
                className={`group relative overflow-hidden rounded-2xl p-5 shadow-card ring-1 transition hover:-translate-y-1 hover:shadow-lift ${i === 0 ? 'bg-gradient-to-br from-maroon to-maroon-deep text-white ring-gold/30' : 'bg-ivory ring-sand-dark/70'}`}>
                <span className={`block font-display text-3xl font-bold ${i === 0 ? 'text-gold-pale' : 'text-maroon-deep'}`} lang={l.code === 'malayalam' ? 'ml' : undefined}>{l.nativeName}</span>
                <span className="mt-2 block font-semibold">{l.name}</span>
                <span className={`text-xs ${i === 0 ? 'text-white/60' : 'text-muted'}`}>{t('unit.songs', { n: songsByLanguage(l.code).length })}</span>
              </Link>
            ))}
          </div>
        </Section>

        <AboutBlock />
      </div>
    </>
  );
}

/** Songs listeners actually play most on BhaktiSwaram (real counts; hidden until there are a few). */
function MostPlayed({ top }: { top: Song[] }) {
  const { t } = useLocale();
  if (top.length < 3) return null;
  return (
    <Section title={t('home.mostPlayed')} subtitle={t('home.mostPlayedSub')} eyebrow={t('home.mostPlayedEyebrow')} id="most-played">
      <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
        <SongList songs={top} context={top} pageSize={10} />
      </div>
    </Section>
  );
}
