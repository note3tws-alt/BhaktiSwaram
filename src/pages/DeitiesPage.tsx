import { deities } from '../services/catalog';
import { useSeo } from '../hooks/useSeo';
import { deitiesMeta } from '../seo/meta';
import { DeityCard } from '../components/music/DeityCard';
import { PageHeader } from '../components/ui/PageHeader';
import { useLocale } from '../context/LocaleContext';

const meta = deitiesMeta();

export default function DeitiesPage() {
  useSeo(meta);
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Gods & Deities" title={t('deities.title')} subtitle={t('deities.subtitle')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {deities.map((d) => <DeityCard key={d.slug} deity={d} />)}
      </div>
    </div>
  );
}
