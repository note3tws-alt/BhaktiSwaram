import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Disc3, Mic, Search as SearchIcon, SearchX } from 'lucide-react';
import { search, trendingSearches } from '../services/search';
import { getDeity, songsByAlbum, songsByArtist, deityThumb } from '../services/catalog';
import { useLibrary } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import { useSeo } from '../hooks/useSeo';
import { searchMeta } from '../seo/meta';
import { SongList } from '../components/music/SongRow';
import { DeityCard } from '../components/music/DeityCard';
import { PlaylistCard } from '../components/music/PlaylistCard';
import { Section } from '../components/ui/Section';
import { EmptyState } from '../components/ui/EmptyState';
import { useLocale } from '../context/LocaleContext';
import { PlayAllBar } from '../components/music/PlayAllBar';

const meta = searchMeta();

export default function SearchPage() {
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const lib = useLibrary();
  const player = usePlayer();
  useSeo({ ...meta, title: q ? `“${q}” – Search` : meta.title });
  useEffect(() => setInput(q), [q]);
  const r = useMemo(() => search(q), [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = input.trim();
    setParams(t ? { q: t } : {});
    if (t) lib.addRecentSearch(t);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-12">
      <h1 className="font-display text-4xl font-bold text-maroon-deep md:text-5xl">{q ? t('search.resultsFor', { q }) : t('search.title')}</h1>
      <form onSubmit={submit} role="search" className="mt-5 flex max-w-2xl items-center gap-2 rounded-full border border-sand-dark bg-ivory px-4 py-1.5 shadow-card focus-within:border-gold">
        <SearchIcon size={20} className="text-gold" aria-hidden />
        <label htmlFor="search-page" className="sr-only">Search songs, deities, singers, albums, languages or playlists</label>
        <input id="search-page" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('search.placeholder')} className="h-11 flex-1 bg-transparent outline-none" enterKeyHint="search" />
        <button className="rounded-full bg-maroon px-5 py-2 text-sm font-semibold text-white">{t('search.button')}</button>
      </form>

      {!q && (
        <div className="mt-8">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">{t('search.popular')}</h2>
          <ul className="flex flex-wrap gap-2">
            {trendingSearches.map((s) => <li key={s}><Link to={`/search?q=${encodeURIComponent(s)}`} className="rounded-full bg-ivory px-4 py-2 text-sm font-semibold ring-1 ring-sand-dark hover:ring-gold">{s}</Link></li>)}
          </ul>
        </div>
      )}

      {q && r.total === 0 && (
        <div className="mt-10">
          <EmptyState icon={SearchX} title={`No results for “${q}”`}>
            Check the spelling, or try a deity (<Link className="font-semibold text-maroon underline" to="/search?q=Ayyappa">Ayyappa</Link>), a language (<Link className="font-semibold text-maroon underline" to="/search?q=Malayalam">Malayalam</Link>) or a type of song (<Link className="font-semibold text-maroon underline" to="/search?q=mantra">mantra</Link>).
          </EmptyState>
        </div>
      )}

      {q && r.total > 0 && (
        <div className="mt-10">
          {r.deities.length > 0 && (
            <Section title={t('search.deities')} as="h2">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{r.deities.map((d) => <DeityCard key={d.slug} deity={d} />)}</div>
            </Section>
          )}
          {r.songs.length > 0 && (
            <Section title={`Songs (${r.songs.length})`} as="h2">
              <div className="mb-3"><PlayAllBar songs={r.songs} /></div>
              <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={r.songs} /></div>
            </Section>
          )}
          {(r.artists.length > 0 || r.albums.length > 0) && (
            <Section title={t('search.singersAlbums')} as="h2">
              <ul className="flex flex-wrap gap-3">
                {r.artists.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => player.playQueue(songsByArtist(a.id))} className="flex items-center gap-3 rounded-full bg-ivory py-2 pl-2 pr-5 text-left shadow-card ring-1 ring-sand-dark/60 hover:ring-gold">
                      <span className="grid size-10 place-items-center rounded-full bg-maroon text-gold-light"><Mic size={18} /></span>
                      <span><span className="block text-sm font-semibold">{a.name}</span><span className="text-xs text-muted">Singer · play {songsByArtist(a.id).length} songs</span></span>
                    </button>
                  </li>
                ))}
                {r.albums.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => player.playQueue(songsByAlbum(a.id))} className="flex items-center gap-3 rounded-full bg-ivory py-2 pl-2 pr-5 text-left shadow-card ring-1 ring-sand-dark/60 hover:ring-gold">
                      <img src={deityThumb(getDeity(a.deity))} alt="" className="size-10 rounded-full" />
                      <span><span className="block text-sm font-semibold">{a.title}</span><span className="flex items-center gap-1 text-xs text-muted"><Disc3 size={12} /> Album · play {songsByAlbum(a.id).length} songs</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {r.playlists.length > 0 && (
            <Section title={t('search.playlists')} as="h2">
              <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">{r.playlists.map((p) => <PlaylistCard key={p.slug} playlist={p} />)}</div>
            </Section>
          )}
          {r.languages.length > 0 && (
            <Section title={t('search.languages')} as="h2">
              <ul className="flex flex-wrap gap-2">{r.languages.map((l) => <li key={l.code}><Link to={`/language/${l.code}`} className="rounded-full bg-maroon px-4 py-2 text-sm font-semibold text-white">{l.name} devotional songs</Link></li>)}</ul>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}
