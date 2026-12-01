import { Link } from 'react-router-dom';
import { Flame, Headphones, Shield, Smartphone } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { aboutMeta } from '../seo/meta';
import { PageHeader } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/Button';
import { deities } from '../services/catalog';

const meta = aboutMeta();

const values = [
  { icon: Flame, title: 'Devotion first', text: 'A calm, ad-light space designed around prayer – not distraction.' },
  { icon: Headphones, title: 'Effortless listening', text: 'Continuous playback, queues, favourites and playlists that just work.' },
  { icon: Smartphone, title: 'Made for every devotee', text: 'Mobile-first, lightweight and easy to use for young and old alike.' },
  { icon: Shield, title: 'Respect for artists', text: 'We only stream official, licensed or original music. Never pirated recordings.' },
];

export default function AboutPage() {
  useSeo(meta);
  return (
    <div className="mx-auto max-w-4xl px-4 md:px-6">
      <PageHeader eyebrow="About" title="About BhaktiSwaram" subtitle="ഭക്തിസ്വരം – the voice of devotion. A peaceful home for Malayalam and Indian devotional music." />
      <div className="space-y-5 text-lg leading-relaxed text-brown">
        <p>
          BhaktiSwaram brings devotional songs for every deity together in one place, so devotees no longer have to search across many websites and apps.
          We start with Kerala – Malayalam devotional songs, Ayyappa and Sabarimala songs, Guruvayurappan songs and temple melodies –
          and welcome Tamil, Hindi, Sanskrit, Telugu and Kannada devotional music too.
        </p>
        <p>Whether it is the morning Ganapathi prayer, the Mandala season, Navaratri evenings or a quiet moment of japa, we want BhaktiSwaram to be part of your daily devotion.</p>
      </div>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {values.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60">
            <span className="grid size-12 place-items-center rounded-2xl bg-maroon text-gold-light"><Icon size={22} /></span>
            <h2 className="mt-4 font-display text-2xl font-bold text-maroon-deep">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </li>
        ))}
      </ul>

      <section className="mt-14 rounded-3xl bg-maroon-night p-6 text-white/80 md:p-10" aria-labelledby="policy">
        <h2 id="policy" className="font-display text-3xl font-bold text-white">How songs are streamed & our content policy</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>Most songs play through YouTube’s official embedded player, streamed directly from the uploader’s YouTube channel. Views count for the original creator, and all rights remain with them. As YouTube requires, the video stays visible while it plays.</li>
          <li>We prefer official uploads from music labels, artists and temple devasvoms. If you own a video and want it removed or credited differently, contact us and we will act promptly.</li>
          <li>Some songs may be self-hosted audio that is original, public-domain or licensed to BhaktiSwaram.</li>
          <li>Tracks marked <strong className="text-gold-light">Demo</strong> are original placeholder audio synthesised for this website. They are not actual devotional recordings and will be replaced by licensed music.</li>
          <li>Deity paintings are public-domain works (mostly Raja Ravi Varma and Ravi Varma Press prints) from Wikimedia Commons. Credits are listed below.</li>
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="credits">
        <h2 id="credits" className="font-display text-2xl font-bold text-maroon-deep">Deity painting credits</h2>
        <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
          {deities.filter((d) => d.photo).map((d) => (
            <li key={d.slug}>
              <strong className="text-maroon-deep">{d.name}:</strong>{' '}
              <a href={d.photo!.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/50 hover:text-maroon">{d.photo!.credit}</a>{' '}
              ({d.photo!.license})
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link to="/explore" className={buttonClass('primary')}>Start listening</Link>
        <Link to="/deities" className={buttonClass('outline')}>Browse deities</Link>
      </div>
    </div>
  );
}
