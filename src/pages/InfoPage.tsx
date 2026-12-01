import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';
import { infoMeta } from '../seo/meta';
import { infoPages, type PageSlug } from '../content/pages';
import { PageHeader } from '../components/ui/PageHeader';
import { useLocale } from '../context/LocaleContext';
import { FeedbackForm, type FeedbackType } from '../components/info/FeedbackForm';
import { deities } from '../services/catalog';

/** One information page (text from src/content/pages.ts), in the visitor's language. */
export function InfoPage({ slug, children }: { slug: PageSlug; children?: ReactNode }) {
  useSeo(infoMeta(slug));
  const L = useLocale();
  const ml = L.locale === 'ml';
  const page = infoPages[slug];
  const text = ml ? page.ml : page.en;
  return (
    <div className="mx-auto max-w-3xl px-4 md:px-6">
      <PageHeader eyebrow="BhaktiSwaram" title={text.title} subtitle={text.intro} />
      <div className={`space-y-8 text-brown ${ml ? 'ml leading-relaxed' : 'leading-relaxed'}`} lang={ml ? 'ml' : 'en'}>
        {text.blocks.map((b) => (
          <section key={b.heading}>
            <h2 className={`font-bold text-maroon-deep ${ml ? 'text-xl' : 'font-display text-2xl'}`}>{b.heading}</h2>
            {b.paragraphs?.map((p) => <p key={p} className="mt-2">{p}</p>)}
            {b.list && <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-gold">{b.list.map((li) => <li key={li}>{li}</li>)}</ul>}
          </section>
        ))}
      </div>
      {children}
      {page.updated && (
        <p className="mt-10 text-xs text-muted">
          {L.t('info.updated')}: {new Date(page.updated).toLocaleDateString(ml ? 'ml-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      )}
      <nav aria-label={L.t('info.more')} className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-sand-dark pt-5 text-sm">
        {(['about', 'copyright', 'privacy-policy', 'terms', 'contact', 'suggest-a-song'] as PageSlug[]).filter((s) => s !== slug).map((s) => (
          <Link key={s} to={infoPages[s].path} className={`font-semibold text-maroon hover:underline ${ml ? 'ml' : ''}`}>{ml ? infoPages[s].ml.title : infoPages[s].en.title}</Link>
        ))}
      </nav>
    </div>
  );
}

const formPage = (slug: PageSlug, type: FeedbackType) => function FormPage() {
  return <InfoPage slug={slug}><div className="mt-10"><FeedbackForm defaultType={type} /></div></InfoPage>;
};
export const ContactPage = formPage('contact', 'general');
export const SuggestPage = formPage('suggest-a-song', 'suggestion');
export const PrivacyPage = () => <InfoPage slug="privacy-policy" />;
export const TermsPage = () => <InfoPage slug="terms" />;
export const CopyrightPage = () => (
  <InfoPage slug="copyright">
    <div className="mt-10" id="request"><FeedbackForm defaultType="copyright" /></div>
  </InfoPage>
);

export function AboutPage() {
  const { t } = useLocale();
  return (
    <InfoPage slug="about">
      <section className="mt-12" aria-labelledby="credits">
        <h2 id="credits" className="font-display text-2xl font-bold text-maroon-deep">{t('info.credits')}</h2>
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
    </InfoPage>
  );
}
