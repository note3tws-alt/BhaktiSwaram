import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Mic, Sparkles } from 'lucide-react';
import {
  artistsForDeity, collectionsForDeity, deities, deityPhoto, getDeity, playlistsForDeity, songsByArtist, songsByDeity, songsForRule,
} from '../services/catalog';
import { useLocale } from '../context/LocaleContext';
import { totalDuration } from '../lib/format';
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
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const all = songsByDeity(slug);
  const related = useMemo(() => {
    const c = collectionsForDeity(slug);
    const p = playlistsForDeity(slug).filter((x) => !c.includes(x));
    return [...p, ...c];
  }, [slug]);
  const singers = useMemo(() => artistsForDeity(slug).slice(0, 12), [slug]);
  const others = deities.filter((d) => d.slug !== slug);
  const name = L.deityShort(deity);
  const mlLines = all.filter((s) => s.language === 'malayalam').length;

  return (
    <>
      <section className="relative isolate overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${deity.accent}, #2A070E)` }}>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_30%,rgb(224_123_36/0.28),transparent_55%)]" />
        <img src={deityPhoto(deity)} alt={`${deity.name} – ${t('deity.painting')}`} width={600} height={800} fetchPriority="high"
          className="absolute inset-y-0 right-0 -z-10 h-full w-full object-cover object-top opacity-40 [mask-image:linear-gradient(to_left,black_35%,transparent_95%)] md:w-[50%] md:opacity-95" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#2A070E] via-[#2A070E]/80 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-8 md:px-6 md:pb-16 md:pt-12">
          <Breadcrumbs tone="dark" items={[{ to: '/', label: t('nav.home') }, { to: '/deities', label: t('nav.deities') }, { label: L.deityName(deity) }]} />
          <p className={`mt-8 text-lg text-gold-pale ${ml ? '' : 'ml'}`}>{ml ? deity.name : deity.nativeName}</p>
          <h1 className={`font-bold leading-none ${ml ? 'ml mt-1 text-4xl md:text-6xl' : 'font-display text-5xl md:text-7xl'}`}>{L.deityName(deity)}</h1>
          <p className={`mt-3 flex items-center gap-2 text-xl text-gold-light ${ml ? 'ml text-lg' : 'font-display italic'}`}><Sparkles size={16} /> {ml && deity.taglineMl ? deity.taglineMl : deity.tagline}</p>
          <p className={`mt-4 max-w-2xl text-white/80 ${ml ? 'ml leading-relaxed' : ''}`}>{ml && deity.introMl ? deity.introMl : deity.intro}</p>
          <p className="mt-3 text-sm text-white/60">{t('deity.devotionalSongs', { n: all.length })}{mlLines ? ` · ${mlLines} ${ml ? 'മലയാളം' : 'in Malayalam'}` : ''} · {totalDuration(all.map((s) => s.durationSec))}</p>
          <div className="mt-6"><PlayAllBar songs={all} tone="dark" /></div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 md:px-6">
        <Section title={t('deity.popular', { deity: name })} id="popular">
          {all.length ? (
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={all.slice(0, 10)} context={all} showDeity={false} /></div>
          ) : (
            <EmptyState icon={Sparkles} title={t('deity.soon')}>BhaktiSwaram only streams official or licensed recordings.</EmptyState>
          )}
        </Section>

        {related.length > 0 && (
          <Section title={t('deity.related')} id="related-collections" to="/playlists">
            <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">{related.map((p) => <PlaylistCard key={p.slug} playlist={p} />)}</div>
          </Section>
        )}

        {deity.collections.map((c) => {
          const list = songsForRule(c.match, all);
          if (!list.length) return null;
          return (
            <Section key={c.key} title={c.title} subtitle={c.description} id={`col-${c.key}`} as="h2">
              <div className="mb-3"><PlayAllBar songs={list} /></div>
              <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list} showDeity={false} pageSize={8} /></div>
            </Section>
          );
        })}

        {all.length > 10 && (
          <Section title={t('deity.all', { deity: name })} subtitle={t('deity.allSub', { n: all.length })} id="all-songs" as="h2">
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={all} showDeity={false} pageSize={30} /></div>
          </Section>
        )}

        {singers.length > 0 && (
          <Section title={t('deity.singers')} id="singers">
            <ul className="flex flex-wrap gap-3">
              {singers.map((a) => (
                <li key={a.id}>
                  <Link to={`/search?q=${encodeURIComponent(a.name)}`} className="flex items-center gap-3 rounded-full bg-ivory py-2 pl-2 pr-5 shadow-card ring-1 ring-sand-dark/60 transition hover:ring-gold">
                    <span className="grid size-10 place-items-center rounded-full bg-maroon text-gold-light"><Mic size={18} /></span>
                    <span>
                      <span className="block text-sm font-semibold">{a.name}</span>
                      <span className="block text-xs text-muted">{t('unit.songs', { n: songsByArtist(a.id).length })}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title={t('deity.otherDeities')} id="related" to="/deities" linkLabel={t('footer.allDeities')}>
          <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">{others.map((d) => <DeityCard key={d.slug} deity={d} compact />)}</div>
        </Section>
      </div>
    </>
  );
}
