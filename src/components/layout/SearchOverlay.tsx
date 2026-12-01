import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, ListMusic, Search, TrendingUp, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useLibrary } from '../../context/LibraryContext';
import { usePlayer } from '../../context/PlayerContext';
import { search, trendingSearches } from '../../services/search';
import { artistNames, smallCoverFor, getDeity, deityThumb } from '../../services/catalog';
import { useLocale } from '../../context/LocaleContext';
import { Artwork } from '../ui/Artwork';

type Item = { key: string; label: string; sub: string; img?: string; icon?: typeof ListMusic; action: () => void };

export function SearchOverlay() {
  const L = useLocale();
  const { t } = L;
  const { searchOpen, closeSearch } = useUI();
  const lib = useLibrary();
  const player = usePlayer();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dq = useDeferredValue(q);

  useEffect(() => {
    if (!searchOpen) return;
    setQ(''); setActive(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 10);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.clearTimeout(t); document.body.style.overflow = prev; };
  }, [searchOpen]);

  const go = (path: string) => { closeSearch(); navigate(path); };
  const submit = (query: string) => {
    if (!query.trim()) return;
    lib.addRecentSearch(query);
    go(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const items: Item[] = useMemo(() => {
    if (!dq.trim()) return [];
    const r = search(dq, 6);
    return [
      ...r.deities.slice(0, 2).map((d) => ({ key: `d-${d.slug}`, label: L.deityName(d), sub: t('search.kind.deity'), img: deityThumb(d), action: () => go(`/deities/${d.slug}`) })),
      ...r.songs.slice(0, 6).map((s) => ({
        key: `s-${s.id}`, label: L.songTitle(s), sub: `${t('search.kind.song')} · ${artistNames(s)} · ${L.deityShort(getDeity(s.deity))}`, img: smallCoverFor(s),
        action: () => { lib.addRecentSearch(dq); player.playSong(s, r.songs); closeSearch(); },
      })),
      ...r.playlists.slice(0, 2).map((p) => ({ key: `p-${p.slug}`, label: L.playlistTitle(p), sub: t('search.kind.collection'), icon: ListMusic, img: deityThumb(getDeity(p.theme)), action: () => go(`/playlists/${p.slug}`) })),
      ...r.artists.slice(0, 2).map((a) => ({ key: `a-${a.id}`, label: L.locale === 'ml' && a.nativeName ? a.nativeName : a.name, sub: t('search.kind.singer'), icon: ListMusic, action: () => submit(a.name) })),
      ...r.albums.slice(0, 2).map((a) => ({ key: `al-${a.id}`, label: a.title, sub: t('search.kind.album'), icon: ListMusic, action: () => submit(a.title) })),
      ...r.languages.slice(0, 1).map((l) => ({ key: `l-${l.code}`, label: L.locale === 'ml' ? `${l.nativeName} ഭക്തിഗാനങ്ങൾ` : `${l.name} devotional songs`, sub: t('search.kind.language'), icon: ListMusic, action: () => go(`/language/${l.code}`) })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, L.locale]);

  useEffect(() => setActive(0), [dq]);

  if (!searchOpen) return null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') closeSearch();
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (active > 0 && items[active - 1]) items[active - 1].action();
      else submit(q);
    }
  };

  return (
    <div className="fixed inset-0 z-[75] bg-maroon-night/60 backdrop-blur-sm" onClick={closeSearch}>
      <div
        role="dialog" aria-modal="true" aria-label="Search"
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex h-full w-full max-w-2xl flex-col bg-ivory shadow-lift animate-fade-up md:mt-[8vh] md:h-auto md:max-h-[78vh] md:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-sand-dark px-4 py-3" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
          <Search size={20} className="shrink-0 text-gold" aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder={t('search.placeholder')}
            className="h-11 flex-1 bg-transparent text-lg outline-none placeholder:text-muted/70"
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls="search-suggestions"
            aria-activedescendant={active > 0 ? `sugg-${active}` : undefined}
            aria-label="Search"
            enterKeyHint="search"
          />
          {q && <button onClick={() => setQ('')} aria-label="Clear search" className="grid size-8 place-items-center rounded-full text-muted hover:bg-sand"><X size={16} /></button>}
          <button onClick={closeSearch} className="rounded-full px-3 py-1.5 text-sm font-semibold text-maroon hover:bg-sand">{t('search.close')}</button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {!q.trim() ? (
            <div className="space-y-6 p-2">
              {lib.recentSearches.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-muted">{t('search.recent')}</h2>
                    <button onClick={lib.clearRecentSearches} className="text-xs font-semibold text-maroon hover:underline">{t('search.clear')}</button>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {lib.recentSearches.map((s) => (
                      <li key={s}><button onClick={() => submit(s)} className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3.5 py-1.5 text-sm hover:bg-sand-dark"><Clock size={13} /> {s}</button></li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">{t('search.popular')}</h2>
                <ul className="flex flex-wrap gap-2">
                  {trendingSearches.map((s) => (
                    <li key={s}><button onClick={() => setQ(s)} className="inline-flex items-center gap-1.5 rounded-full border border-sand-dark px-3.5 py-1.5 text-sm hover:border-gold hover:text-maroon"><TrendingUp size={13} /> {s}</button></li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <ul id="search-suggestions" role="listbox" aria-label="Suggestions">
              {items.map((it, i) => (
                <li key={it.key} id={`sugg-${i + 1}`} role="option" aria-selected={active === i + 1}>
                  <button onClick={it.action} onMouseEnter={() => setActive(i + 1)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${active === i + 1 ? 'bg-sand' : ''}`}>
                    {it.img ? <Artwork src={it.img} alt="" className="size-11 shrink-0 rounded-lg" size={88} /> : <span className="grid size-11 place-items-center rounded-lg bg-sand text-maroon"><ListMusic size={18} /></span>}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{it.label}</span>
                      <span className="block truncate text-xs text-muted">{it.sub}</span>
                    </span>
                  </button>
                </li>
              ))}
              {items.length === 0 && dq === q && (
                <li className="px-4 py-10 text-center text-sm text-muted">
                  No matches for “{q}”. Try a deity like <button className="font-semibold text-maroon underline" onClick={() => setQ('Ayyappa')}>Ayyappa</button> or a language like <button className="font-semibold text-maroon underline" onClick={() => setQ('Malayalam')}>Malayalam</button>.
                </li>
              )}
              <li>
                <button onClick={() => submit(q)} className={`mt-1 flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold text-maroon ${active === 0 ? 'bg-sand/60' : ''}`}>
                  See all results for “{q}” <ArrowRight size={16} />
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
