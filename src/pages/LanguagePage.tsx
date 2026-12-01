import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Languages as LangIcon } from 'lucide-react';
import { getLanguage, languages, songsByLanguage } from '../services/catalog';
import { useSeo } from '../hooks/useSeo';
import { languageMeta } from '../seo/meta';
import { PageHeader, Breadcrumbs } from '../components/ui/PageHeader';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { EmptyState } from '../components/ui/EmptyState';
import NotFoundPage from './NotFoundPage';

export default function LanguagePage() {
  const { code = '' } = useParams();
  const lang = getLanguage(code);
  if (!lang) return <NotFoundPage />;
  return <LanguageView key={code} code={code} />;
}

function LanguageView({ code }: { code: string }) {
  const lang = getLanguage(code)!;
  const meta = useMemo(() => languageMeta(lang), [lang]);
  useSeo(meta);
  const list = useMemo(() => songsByLanguage(code), [code]);
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <div className="pt-6"><Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/explore', label: 'Explore' }, { label: lang.name }]} /></div>
      <PageHeader eyebrow={lang.nativeName} title={`${lang.name} Devotional Songs`} subtitle={lang.description}>
        <div className="mt-6"><PlayAllBar songs={list} /></div>
      </PageHeader>
      {list.length ? (
        <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list} /></div>
      ) : (
        <EmptyState icon={LangIcon} title={`${lang.name} songs coming soon`}>We’re adding licensed {lang.name} devotional music.</EmptyState>
      )}
      <nav aria-label="Other languages" className="mt-10 flex flex-wrap gap-2">
        {languages.filter((l) => l.code !== code).map((l) => (
          <Link key={l.code} to={`/language/${l.code}`} className="rounded-full bg-ivory px-4 py-2 text-sm font-semibold ring-1 ring-sand-dark hover:ring-gold">{l.name}</Link>
        ))}
      </nav>
    </div>
  );
}
