import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { byNewest, byPopularity, categoryLabel, deities, languages, songs } from '../services/catalog';
import { useSeo } from '../hooks/useSeo';
import { exploreMeta } from '../seo/meta';
import { PageHeader } from '../components/ui/PageHeader';
import { FilterChips } from '../components/music/FilterChips';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { EmptyState } from '../components/ui/EmptyState';

const meta = exploreMeta();
const categories = [...new Set(songs.map((s) => s.category))].map((c) => ({ value: c, label: categoryLabel[c] ?? c }));

export default function ExplorePage() {
  useSeo(meta);
  const [params, setParams] = useSearchParams();
  const deity = params.get('deity') ?? '';
  const lang = params.get('lang') ?? '';
  const cat = params.get('category') ?? '';
  const sort = params.get('sort') ?? 'popular';

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const filtered = songs.filter((s) => (!deity || s.deity === deity) && (!lang || s.language === lang) && (!cat || s.category === cat));
    const sorter = sort === 'newest' ? byNewest : sort === 'az' ? (a: typeof songs[0], b: typeof songs[0]) => a.title.localeCompare(b.title) : byPopularity;
    return filtered.slice().sort(sorter);
  }, [deity, lang, cat, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Explore Music" title="Explore Devotional Music" subtitle="Malayalam bhakti songs, bhajans, mantras and aartis – filter by deity, language and type." />
      <div className="space-y-3">
        <FilterChips label="Deity" value={deity} onChange={(v) => set('deity', v)} options={deities.map((d) => ({ value: d.slug, label: d.shortName }))} />
        <FilterChips label="Language" value={lang} onChange={(v) => set('lang', v)} options={languages.map((l) => ({ value: l.code, label: l.name }))} />
        <FilterChips label="Type" value={cat} onChange={(v) => set('category', v)} options={categories} />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <PlayAllBar songs={list} />
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort by
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)}
            className="rounded-full border border-sand-dark bg-ivory px-3 py-2 font-semibold text-brown outline-none focus:border-gold">
            <option value="popular">Most popular</option>
            <option value="newest">Recently added</option>
            <option value="az">A–Z</option>
          </select>
        </label>
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">{list.length} songs</p>
      <div className="mt-3">
        {list.length ? (
          <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list} /></div>
        ) : (
          <EmptyState icon={SearchX} title="No songs match these filters"
            action={<button onClick={() => setParams({}, { replace: true })} className="rounded-full bg-maroon px-5 py-2.5 text-sm font-semibold text-white">Clear filters</button>}>
            Try another deity or language – new songs are added regularly.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
