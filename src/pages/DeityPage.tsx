import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Mic, Sparkles } from 'lucide-react';
import {
  artistsForDeity, deities, deityPhoto, getDeity, playlistsForDeity, songsByArtist, songsByDeity, songsForRule,
} from '../services/catalog';
import { useSeo } from '../hooks/useSeo';
import { deityMeta } from '../seo/meta';
import { Section } from '../components/ui/Section';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { PlaylistCard } from '../components/music/PlaylistCard';
import { DeityCard } from '../components/music/DeityCard';
import { Breadcrumbs } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import NotFoundPage from './NotFoundPage';

export default function DeityPage() {
  const { slug = '' } = useParams();
  const deity = getDeity(slug);
  if (!deity) return <NotFoundPage />;
  return <DeityView key={deity.slug} slug={deity.slug} />;
}

function DeityView({ slug }: { slug: string }) {
  const deity = getDeity(slug)!;
  const meta = useMemo(() => deityMeta(deity), [deity]);
  useSeo(meta);
  const all = useMemo(() => songsByDeity(slug), [slug]);
  const lists = useMemo(() => playlistsForDeity(slug), [slug]);
  const singers = useMemo(() => artistsForDeity(slug), [slug]);
  const related = deities.filter((d) => d.slug !== slug).slice(0, 5);

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${deity.accent}, #2A070E)` }}>
        <img src={deityPhoto(deity)} alt={`${deity.name} – traditional devotional painting`} width={600} height={800} fetchPriority="high"
          className="absolute inset-y-0 right-0 h-full w-full object-cover object-top opacity-45 [mask-image:linear-gradient(to_left,black_35%,transparent_95%)] md:w-[55%] md:opacity-95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2A070E] via-[#2A070E]/80 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-8 md:px-6 md:pb-16 md:pt-12">
          <Breadcrumbs tone="dark" items={[{ to: '/', label: 'Home' }, { to: '/deities', label: 'Gods & Deities' }, { label: deity.name }]} />
          <p className="ml mt-8 text-lg text-gold-pale">{deity.nativeName}</p>
          <h1 className="font-display text-5xl font-bold leading-none md:text-7xl">{deity.name}</h1>
          <p className="mt-3 flex items-center gap-2 font-display text-xl italic text-gold-light"><Sparkles size={16} /> {deity.tagline}</p>
          <p className="mt-4 max-w-2xl text-white/75">{deity.intro}</p>
          <p className="mt-3 text-sm text-white/55">{all.length} devotional songs</p>
          <div className="mt-6"><PlayAllBar songs={all} tone="dark" /></div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
        <Section title={`Popular ${deity.shortName} Songs`} id="popular">
          {all.length ? (
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={all.slice(0, 10)} context={all} showDeity={false} /></div>
          ) : (
            <EmptyState icon={Sparkles} title="Songs coming soon">We’re adding licensed {deity.shortName} recordings. Check back soon.</EmptyState>
          )}
        </Section>

        {deity.collections.map((c) => {
          const list = songsForRule(c.match, all);
          return (
            <Section key={c.key} title={c.title} subtitle={c.description} id={`col-${c.key}`} as="h2">
              {list.length ? (
                <>
                  <div className="mb-3"><PlayAllBar songs={list} /></div>
                  <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list.slice(0, 8)} context={list} showDeity={false} /></div>
                </>
              ) : (
                <EmptyState icon={Sparkles} title="Coming soon">
                  This collection will be filled with properly licensed recordings. BhaktiSwaram only streams official or licensed music.
                </EmptyState>
              )}
            </Section>
          );
        })}

        {all.length > 10 && (
          <Section title={`All ${deity.shortName} Songs`} subtitle={`${all.length} songs from official YouTube channels`} id="all-songs" as="h2">
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={all} showDeity={false} pageSize={30} /></div>
          </Section>
        )}

        {lists.length > 0 && (
          <Section title={`${deity.shortName} Playlists`} id="playlists">
            <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">{lists.map((p) => <PlaylistCard key={p.slug} playlist={p} />)}</div>
          </Section>
        )}

        {singers.length > 0 && (
          <Section title="Popular Singers" id="singers">
            <ul className="flex flex-wrap gap-3">
              {singers.map((a) => (
                <li key={a.id}>
                  <Link to={`/search?q=${encodeURIComponent(a.name)}`} className="flex items-center gap-3 rounded-full bg-ivory py-2 pl-2 pr-5 shadow-card ring-1 ring-sand-dark/60 transition hover:ring-gold">
                    <span className="grid size-10 place-items-center rounded-full bg-maroon text-gold-light"><Mic size={18} /></span>
                    <span>
                      <span className="block text-sm font-semibold">{a.name}</span>
                      <span className="block text-xs text-muted">{songsByArtist(a.id).length} songs{a.isDemo ? ' · demo credit' : ''}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title="Related Devotional Collections" id="related" to="/deities" linkLabel="All deities">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{related.map((d) => <DeityCard key={d.slug} deity={d} />)}</div>
        </Section>
      </div>
    </>
  );
}
