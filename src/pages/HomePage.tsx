import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Flame, Play, Sparkles } from 'lucide-react';
import {
  artistNames, coverFor, dailySong, deities, deityPhoto, getDeity, getLanguage, getPlaylist, getSong, languages, playlists,
  popularSongs, recentlyAdded, songs, songsByLanguage, deityThumb } from '../services/catalog';
import { currentSeason } from '../services/seasonal';
import { usePlayer, usePlayerTime } from '../context/PlayerContext';
import { useLibrary } from '../context/LibraryContext';
import { useSeo } from '../hooks/useSeo';
import { homeMeta } from '../seo/meta';
import { formatTime, greeting } from '../lib/format';
import { Section } from '../components/ui/Section';
import { DeityCard } from '../components/music/DeityCard';
import { SongCard } from '../components/music/SongCard';
import { SongList } from '../components/music/SongRow';
import { PlaylistCard } from '../components/music/PlaylistCard';
import { Artwork } from '../components/ui/Artwork';
import { DemoBadge } from '../components/ui/DemoBadge';
import { buttonClass } from '../components/ui/Button';
import type { Song } from '../types/catalog';

const meta = homeMeta();

function Hero() {
  const g = greeting();
  return (
    <section className="relative overflow-hidden bg-maroon-night text-white">
      <img src="/images/hero-lamp.svg" alt="" width={1200} height={800} fetchPriority="high"
        className="absolute inset-0 size-full object-cover object-[70%_center] opacity-90 md:object-right" />
      <div className="absolute inset-0 bg-gradient-to-r from-maroon-night via-maroon-night/85 to-maroon-night/10 md:via-maroon-night/60" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-cream to-transparent" />
      <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-14 md:px-6 md:pb-36 md:pt-24">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-gold-pale backdrop-blur animate-fade-up">
          <Sparkles size={14} /> {g.label} · <span className="ml">{g.native}</span>
        </p>
        <h1 className="mt-5 max-w-2xl font-display text-[2.9rem] font-bold leading-[1.02] tracking-tight animate-fade-up md:text-7xl">
          Your Daily Dose of <span className="bg-gradient-to-r from-gold-pale via-gold-light to-gold bg-clip-text text-transparent">Devotion</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-white/75 animate-fade-up md:text-lg">
          Discover divine melodies, devotional songs and spiritual music from across Kerala and India.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 animate-fade-up">
          <Link to="/explore" className={buttonClass('gold', 'px-6 py-3 text-base')}><Play size={18} fill="currentColor" /> Explore Music</Link>
          <Link to="/deities" className={buttonClass('light', 'px-6 py-3 text-base')}>Browse Deities</Link>
        </div>
        <dl className="mt-10 flex gap-8 text-sm text-white/60">
          <div><dt className="sr-only">Songs</dt><dd><span className="font-display text-2xl font-bold text-white">{songs.length}+</span> songs</dd></div>
          <div><dt className="sr-only">Deities</dt><dd><span className="font-display text-2xl font-bold text-white">{deities.length}</span> deities</dd></div>
          <div><dt className="sr-only">Languages</dt><dd><span className="font-display text-2xl font-bold text-white">{languages.length}</span> languages</dd></div>
        </dl>
      </div>
    </section>
  );
}

function DailyDevotion({ song }: { song: Song }) {
  const player = usePlayer();
  const deity = getDeity(song.deity);
  const playing = player.current?.id === song.id && player.status === 'playing';
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <section aria-labelledby="daily-title" className="relative -mt-20 md:-mt-24">
      <div className="relative overflow-hidden rounded-3xl bg-ivory p-4 shadow-lift ring-1 ring-gold/25 md:flex md:items-center md:gap-8 md:p-6">
        <div className="bg-kolam pointer-events-none absolute inset-0 opacity-60" />
        <Artwork src={coverFor(song)} alt={`${song.title} artwork`} fallback={deityThumb(deity)} eager className="relative float-left mr-4 aspect-square w-24 rounded-2xl shadow-card sm:w-32 md:float-none md:mr-0 md:w-56" size={448} />
        <div className="relative md:flex-1">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold"><Flame size={14} /> Today’s devotion · {today}</p>
          <h2 id="daily-title" className="mt-1 font-display text-[1.7rem] font-bold leading-tight text-maroon-deep md:text-5xl">{song.title}</h2>
          <dl className="clear-left mt-3 flex flex-wrap md:clear-none gap-x-5 gap-y-1 text-sm text-muted">
            <div className="flex gap-1"><dt className="sr-only">Deity</dt><dd><Link to={`/deities/${song.deity}`} className="font-semibold text-maroon hover:underline">{deity?.name}</Link></dd></div>
            <div className="flex gap-1"><dt>Singer:</dt><dd>{artistNames(song)}</dd></div>
            <div className="flex items-center gap-1"><dt className="sr-only">Duration</dt><dd className="flex items-center gap-1"><Clock size={14} /> {formatTime(song.durationSec)}</dd></div>
            <div><dt className="sr-only">Language</dt><dd>{getLanguage(song.language)?.name}</dd></div>
          </dl>
          {song.isDemo && <p className="mt-2 flex items-center gap-2 text-xs text-muted"><DemoBadge /> Placeholder audio until licensed recordings are added.</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={() => player.playSong(song, [song, ...popularSongs(20).filter((s) => s.id !== song.id)])} className={buttonClass('primary', 'px-6 py-3')}>
              <Play size={18} fill="currentColor" /> {playing ? 'Playing now' : 'Play today’s song'}
            </button>
            <Link to={`/deities/${song.deity}`} className={buttonClass('outline', 'py-3')}>More {deity?.shortName} songs</Link>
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
  const recent = useMemo(() => lib.recent.map((r) => getSong(r.songId)).filter(Boolean) as Song[], [lib.recent]);
  const resumable = player.current && player.status !== 'playing' && player.status !== 'loading' ? player.current : null;
  if (!resumable && !recent.length) return null;
  return (
    <Section title="Continue listening" eyebrow="Welcome back" to="/library?tab=recent" linkLabel="History" id="continue">
      {resumable && (
        <button onClick={player.play} className="mb-5 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-maroon-deep to-maroon p-3 text-left text-white shadow-lift transition hover:brightness-110 md:max-w-xl">
          <Artwork src={coverFor(resumable)} alt="" fallback={deityThumb(getDeity(resumable.deity))} className="size-16 rounded-xl" size={128} />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wider text-gold-light">Resume</span>
            <span className="block truncate font-semibold">{resumable.title}</span>
            <span className="block text-xs text-white/60">{currentTime > 1 ? `${formatTime(currentTime)} of ${formatTime(resumable.durationSec)}` : artistNames(resumable)}</span>
          </span>
          <span className="grid size-12 place-items-center rounded-full bg-gold-light text-maroon-night"><Play size={20} fill="currentColor" className="ml-0.5" /></span>
        </button>
      )}
      {recent.length > 0 && (
        <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
          {recent.slice(0, 12).map((s) => <SongCard key={s.id} song={s} context={recent} />)}
        </div>
      )}
    </Section>
  );
}

function SeasonalBanner() {
  const season = currentSeason();
  const pl = getPlaylist(season.playlistSlug);
  const deity = getDeity(season.deity);
  if (!pl) return null;
  return (
    <section className="mt-12">
      <Link to={`/playlists/${pl.slug}`} className="group relative block overflow-hidden rounded-3xl bg-maroon-night p-6 text-white shadow-lift md:p-10">
        <img src={deityPhoto(deity)} alt="" width={600} height={800} loading="lazy" className="absolute inset-y-0 right-0 h-full w-full object-cover object-top opacity-40 transition duration-700 [mask-image:linear-gradient(to_left,black_40%,transparent_95%)] group-hover:scale-105 md:w-1/2 md:opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-night via-maroon-night/90 to-transparent" />
        <div className="relative max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Seasonal collection</p>
          <h2 className="mt-2 font-display text-4xl font-bold leading-tight md:text-5xl">{season.title}</h2>
          <p className="ml mt-1 text-gold-pale/90">{season.native}</p>
          <p className="mt-3 text-white/75">{season.description}</p>
          <span className="mt-5 inline-flex items-center gap-2 font-semibold text-gold-light">Listen to {pl.title} <ArrowRight size={18} className="transition group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </section>
  );
}

export default function HomePage() {
  useSeo(meta);
  const daily = useMemo(() => dailySong(), []);
  const popular = useMemo(() => popularSongs(8), []);
  const fresh = useMemo(() => recentlyAdded(12), []);

  return (
    <>
      <Hero />
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <DailyDevotion song={daily} />
        <ContinueListening />

        <Section title="Browse by Deity" subtitle="A dedicated home for every god and goddess" eyebrow="Gods & Deities" to="/deities" id="deities">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
            {deities.map((d) => <DeityCard key={d.slug} deity={d} />)}
          </div>
        </Section>

        <Section title="Popular Devotional Songs" subtitle="Most-loved by devotees this week" eyebrow="Trending" to="/explore?sort=popular" id="popular">
          <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
            <SongList songs={popular} />
          </div>
        </Section>

        <Section title="Devotional Playlists" subtitle="Curated for every moment of prayer" eyebrow="Curated" to="/playlists" id="playlists">
          <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
            {playlists.map((p) => <PlaylistCard key={p.slug} playlist={p} />)}
          </div>
        </Section>

        <SeasonalBanner />

        <Section title="Recently Added" subtitle="Fresh additions to the BhaktiSwaram library" eyebrow="New" to="/explore?sort=newest" id="recent">
          <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">
            {fresh.map((s) => <SongCard key={s.id} song={s} context={fresh} />)}
          </div>
        </Section>

        <Section title="Explore by Language" subtitle="Malayalam first, and the languages of all of India" eyebrow="Languages" id="languages">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {languages.map((l, i) => (
              <Link key={l.code} to={`/language/${l.code}`}
                className={`group relative overflow-hidden rounded-2xl p-5 shadow-card ring-1 transition hover:-translate-y-1 hover:shadow-lift ${i === 0 ? 'bg-maroon text-white ring-gold/30' : 'bg-ivory ring-sand-dark/70'}`}>
                <span className={`block font-display text-3xl font-bold ${i === 0 ? 'text-gold-pale' : 'text-maroon-deep'}`} lang={l.code === 'malayalam' ? 'ml' : undefined}>{l.nativeName}</span>
                <span className="mt-2 block font-semibold">{l.name}</span>
                <span className={`text-xs ${i === 0 ? 'text-white/60' : 'text-muted'}`}>{songsByLanguage(l.code).length} songs</span>
              </Link>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
