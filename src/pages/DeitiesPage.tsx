import { deities } from '../services/catalog';
import { useSeo } from '../hooks/useSeo';
import { deitiesMeta } from '../seo/meta';
import { DeityCard } from '../components/music/DeityCard';
import { PageHeader } from '../components/ui/PageHeader';

const meta = deitiesMeta();

export default function DeitiesPage() {
  useSeo(meta);
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Gods & Deities" title="Gods & Deities" subtitle="Every deity has a dedicated home for songs, bhajans, mantras and curated playlists." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {deities.map((d) => <DeityCard key={d.slug} deity={d} />)}
      </div>
    </div>
  );
}
