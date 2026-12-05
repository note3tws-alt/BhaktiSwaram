import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';
import { infoMeta } from '../seo/meta';
import { infoPages, type PageSlug } from '../content/pages';
import { PageHeader } from '../components/ui/PageHeader';
import { useLocale } from '../context/LocaleContext';
import { FeedbackForm, type FeedbackType } from '../components/info/FeedbackForm';
import { CopyrightComplaintForm } from '../components/info/CopyrightComplaintForm';
import { withdrawYouTubeConsent } from '../services/dialogs';
import operator from '../content/operator.json';
import artwork from '../content/artwork.json';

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
        {(['about', 'copyright', 'copyright-report', 'privacy-policy', 'terms', 'artwork-credits', 'contact', 'suggest-a-song'] as PageSlug[]).filter((s) => s !== slug).map((s) => (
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
export const TermsPage = () => <InfoPage slug="terms"><OperatorDetails /></InfoPage>;

/** Operator and legal contact details from src/content/operator.json (only real, filled-in values are shown). */
export function OperatorDetails() {
  const { locale } = useLocale();
  const ml = locale === 'ml';
  const o = operator as Record<string, string>;
  const rows: [string, string, string?][] = [
    [ml ? 'നടത്തിപ്പുകാർ' : 'Operated by', o.operatorName],
    [ml ? 'നിയമ / പകർപ്പവകാശ ഇമെയിൽ' : 'Legal and copyright email', o.legalEmail, o.legalEmail ? `mailto:${o.legalEmail}` : undefined],
    [ml ? 'തപാൽ വിലാസം' : 'Postal address', o.postalAddress],
    [ml ? 'പരാതി പരിഹാര ഉദ്യോഗസ്ഥൻ' : 'Grievance officer', o.grievanceOfficer],
    [ml ? 'പരാതി ഇമെയിൽ' : 'Grievance email', o.grievanceEmail, o.grievanceEmail ? `mailto:${o.grievanceEmail}` : undefined],
  ].filter(([, v]) => v) as [string, string, string?][];
  return (
    <section className="mt-10 rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60" aria-labelledby="operator">
      <h2 id="operator" className={`font-bold text-maroon-deep ${ml ? 'ml text-xl' : 'font-display text-2xl'}`}>{ml ? 'ബന്ധപ്പെടാൻ' : 'Contact for legal, copyright and privacy matters'}</h2>
      {rows.length > 0 && (
        <dl className="mt-3 space-y-1 text-sm">
          {rows.map(([k, v, href]) => <div key={k} className="flex flex-wrap gap-x-2"><dt className="font-semibold">{k}:</dt><dd>{href ? <a href={href} className="underline">{v}</a> : v}</dd></div>)}
        </dl>
      )}
      <ul className={`mt-3 list-disc space-y-1 pl-5 text-sm marker:text-gold ${ml ? 'ml' : ''}`}>
        <li><Link to="/copyright/report" className="font-semibold text-maroon underline">{ml ? 'പകർപ്പവകാശ പരാതി / എതിർ-അറിയിപ്പ് ഫോം' : 'Copyright complaint and counter-notice form'}</Link></li>
        <li><Link to="/contact?type=deletion" className="font-semibold text-maroon underline">{ml ? 'വ്യക്തിഗത വിവരങ്ങൾ നീക്കാനോ തിരുത്താനോ ഉള്ള അപേക്ഷ' : 'Request to see, correct or delete your personal data'}</Link></li>
        <li><Link to="/contact" className="font-semibold text-maroon underline">{ml ? 'മറ്റു കാര്യങ്ങൾക്ക് ബന്ധപ്പെടുക' : 'Anything else: contact form'}</Link></li>
      </ul>
    </section>
  );
}

export const CopyrightPage = () => (
  <InfoPage slug="copyright">
    <div className="mt-10 flex flex-wrap gap-3">
      <Link to="/copyright/report" className="inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 font-semibold text-white shadow-card hover:bg-maroon-deep">{useLocale().t('cr.title')}</Link>
      <Link to="/copyright/report?counter=1" className="inline-flex items-center gap-2 rounded-full border border-maroon/25 px-6 py-3 font-semibold text-maroon hover:bg-maroon/5">{useLocale().locale === 'ml' ? 'എതിർ-അറിയിപ്പ്' : 'Counter-notice'}</Link>
    </div>
    <OperatorDetails />
  </InfoPage>
);
export const CopyrightReportPage = () => (
  <InfoPage slug="copyright-report"><div className="mt-10" id="request"><CopyrightComplaintForm /></div><OperatorDetails /></InfoPage>
);

export function PrivacyPage() {
  const { locale } = useLocale();
  const ml = locale === 'ml';
  const [done, setDone] = useState(false);
  const clear = () => {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith('bs:') || k.startsWith('bhaktiswaram') || /^(player|unavailable|library|locale|recent|favourites|playlists)/.test(k)) localStorage.removeItem(k);
    } catch { /* private mode */ }
    withdrawYouTubeConsent();
    setDone(true);
  };
  return (
    <InfoPage slug="privacy-policy">
      <section className="mt-10 rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60">
        <h2 className={`font-bold text-maroon-deep ${ml ? 'ml text-xl' : 'font-display text-2xl'}`}>{ml ? 'ഈ ഉപകരണത്തിലെ വിവരങ്ങൾ മായ്ക്കുക' : 'Clear BhaktiSwaram data on this device'}</h2>
        <p className={`mt-2 text-sm ${ml ? 'ml' : ''}`}>{ml ? 'പ്രിയപ്പെട്ടവ, പ്ലേലിസ്റ്റുകൾ, അടുത്തിടെ കേട്ടവ, ക്രമീകരണങ്ങൾ, യൂട്യൂബ് സമ്മതം എന്നിവ ഈ ബ്രൗസറിൽ നിന്ന് മായ്ക്കും.' : 'Removes your favourites, playlists, recently played list, settings and your YouTube player choice from this browser.'}</p>
        <button onClick={clear} className="mt-4 rounded-full border border-maroon/25 px-5 py-2.5 text-sm font-semibold text-maroon hover:bg-maroon/5">{done ? (ml ? 'മായ്ച്ചു' : 'Cleared') : (ml ? 'മായ്ക്കുക' : 'Clear my data on this device')}</button>
      </section>
      <OperatorDetails />
    </InfoPage>
  );
}

export function AboutPage() {
  return <InfoPage slug="about"><OperatorDetails /></InfoPage>;
}

/** Artwork attribution page, generated from src/content/artwork.json. */
export function ArtworkCreditsPage() {
  const { locale } = useLocale();
  const ml = locale === 'ml';
  const art = artwork as { images: ArtItem[]; removed: { file: string; title: string; reason: string }[]; fonts: { name: string; license: string; source: string }[] };
  const third = art.images.filter((i) => i.sourceUrl && !i.file.endsWith('-sm.webp'));
  const own = art.images.filter((i) => !i.sourceUrl);
  const groups = [...new Set(own.map((i) => i.kind))];
  return (
    <InfoPage slug="artwork-credits">
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-maroon-deep">{ml ? 'പൊതുസഞ്ചയ ചിത്രങ്ങൾ' : 'Public-domain paintings'}</h2>
        <ul className="mt-4 space-y-4 text-sm">
          {third.map((i) => (
            <li key={i.file} className="flex gap-4 rounded-2xl bg-ivory p-3 ring-1 ring-sand-dark/60">
              <img src={i.file.replace('.webp', '-sm.webp')} alt="" width={60} height={80} loading="lazy" className="h-20 w-[60px] shrink-0 rounded-lg object-cover" />
              <div>
                <p className="font-semibold text-maroon-deep">{i.title}</p>
                <p>{i.creator}{i.date ? `, ${i.date}` : ''}</p>
                <p className="text-muted">{i.license}. {i.modifications}.</p>
                <a href={i.sourceUrl!} target="_blank" rel="noopener noreferrer" className="text-maroon underline">Wikimedia Commons: {i.originalFile}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-maroon-deep">{ml ? 'ഭക്തിസ്വരത്തിന്റെ സ്വന്തം ചിത്രങ്ങൾ' : 'Original BhaktiSwaram artwork'}</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-gold">
          {groups.map((g) => {
            const items = own.filter((i) => i.kind === g);
            return <li key={g}><strong>{g[0].toUpperCase() + g.slice(1)}s</strong> ({items.length}): {items[0].creator}. {items[0].modifications}. {items[0].license}.</li>;
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">{ml ? 'പാട്ടുകൾക്ക് ആൽബം കവറുകളോ ഗായകരുടെ ഫോട്ടോകളോ ലേബൽ ലോഗോകളോ യൂട്യൂബ് തംബ്നെയിലുകളോ ഉപയോഗിക്കുന്നില്ല.' : 'Songs are shown with our own deity artwork. We do not use album covers, singer photographs, record label logos or YouTube thumbnails.'}</p>
      </section>
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold text-maroon-deep">{ml ? 'അക്ഷരരൂപങ്ങൾ' : 'Fonts'}</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm marker:text-gold">
          {art.fonts.map((f) => <li key={f.name}>{f.name} – {f.license} (<a href={f.source} target="_blank" rel="noopener noreferrer" className="underline">source</a>), served from this website.</li>)}
        </ul>
      </section>
      {art.removed.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold text-maroon-deep">{ml ? 'നീക്കം ചെയ്ത ചിത്രങ്ങൾ' : 'Images we removed'}</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm marker:text-gold">{art.removed.map((r) => <li key={r.file}><strong>{r.title}</strong>: {r.reason}</li>)}</ul>
        </section>
      )}
    </InfoPage>
  );
}
type ArtItem = { file: string; kind: string; title: string; originalFile: string; creator: string; date?: string; sourceUrl: string | null; license: string; modifications: string };
