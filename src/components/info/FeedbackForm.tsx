import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Send } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { getSong } from '../../services/catalog';
import { SITE_URL } from '../../seo/site';

export type FeedbackType = 'general' | 'correction' | 'suggestion' | 'not-playing' | 'deletion';
const TYPES: FeedbackType[] = ['general', 'suggestion', 'correction', 'not-playing', 'deletion'];

/**
 * Contact / suggestion / data-request form (copyright complaints have their own form). Posts JSON to /api/feedback, which is a
 * Netlify Function on Netlify and a PHP script on Hostinger; both store the message for
 * the site owner. Nothing is stored in the visitor's browser.
 */
export function FeedbackForm({ defaultType }: { defaultType: FeedbackType }) {
  const { t, locale } = useLocale();
  const [params] = useSearchParams();
  const fromQuery = params.get('type') as FeedbackType | null;
  const song = params.get('song') ? getSong(params.get('song')!) : undefined;
  const [type, setType] = useState<FeedbackType>(fromQuery && TYPES.includes(fromQuery) ? fromQuery : defaultType);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (form.get('website')) { setState('sent'); return; } // honeypot: bots fill hidden fields
    setState('sending');
    const body = {
      type,
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      link: String(form.get('link') ?? '').trim(),
      message: String(form.get('message') ?? '').trim(),
      page: window.location.pathname + window.location.search,
      locale,
      adult: form.get('adult') === 'on',
    };
    try {
      const r = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      setState(r.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-gold/40">
        <CheckCircle2 className="mt-0.5 shrink-0 text-gold" />
        <div><p className="font-semibold text-maroon-deep">{t('form.thanks')}</p><p className="mt-1 text-sm text-muted">{t('form.thanksSub')}</p></div>
      </div>
    );
  }
  const dataReq = type === 'deletion'; // a data request needs the email used before, to find the records
  const field = 'w-full rounded-2xl border border-sand-dark bg-white px-4 py-3 text-brown outline-none focus:border-gold focus:ring-2 focus:ring-gold/30';
  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl bg-ivory p-5 shadow-card ring-1 ring-sand-dark/60 md:p-7" aria-labelledby="form-title">
      <h2 id="form-title" className="font-display text-2xl font-bold text-maroon-deep">{t('form.title')}</h2>
      <label className="block text-sm font-semibold text-brown">{t('form.type')}
        <select value={type} onChange={(e) => setType(e.target.value as FeedbackType)} className={`${field} mt-1.5`}>
          {TYPES.map((v) => <option key={v} value={v}>{t(`form.type.${v}` as 'form.type.general')}</option>)}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-brown">{t('form.name')}
          <input name="name" autoComplete="name" maxLength={120} className={`${field} mt-1.5`} />
        </label>
        <label className="block text-sm font-semibold text-brown">{t('form.email')}{dataReq ? ' *' : ''}
          <input name="email" type="email" autoComplete="email" maxLength={200} required={dataReq} className={`${field} mt-1.5`} />
          <span className="mt-1 block text-xs font-normal text-muted">{dataReq ? t('form.emailCopyright') : t('form.emailHint')}</span>
        </label>
      </div>
      <label className="block text-sm font-semibold text-brown">{t('form.link')}
        <input name="link" type="text" inputMode="url" maxLength={500}
          defaultValue={song ? `${SITE_URL}/song/${song.id}` : ''} placeholder="https://" className={`${field} mt-1.5`} />
      </label>
      <label className="block text-sm font-semibold text-brown">{t('form.message')} *
        <textarea name="message" required minLength={5} maxLength={5000} rows={6} className={`${field} mt-1.5`} />
      </label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="adult" required className="mt-1 size-4 shrink-0 accent-maroon" /> <span>{locale === 'ml' ? 'എനിക്ക് 18 വയസ്സോ അതിൽ കൂടുതലോ ഉണ്ട്. (18 വയസ്സിൽ താഴെയാണെങ്കിൽ രക്ഷിതാവിനോട് ബന്ധപ്പെടാൻ പറയുക.)' : 'I am 18 or older. (If you are under 18, please ask a parent to contact us.)'} *</span></label>
      {/* honeypot, hidden from people */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state === 'error' && <p role="alert" className="text-sm font-semibold text-red-700">{t('form.error')}</p>}
      <p className="text-xs text-muted">{t('form.privacy')} {t('form.retention')} <Link to="/copyright/report" className="underline">{t('footer.report')}</Link></p>
      <button type="submit" disabled={state === 'sending'}
        className="inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 font-semibold text-white shadow-card transition hover:bg-maroon-deep disabled:opacity-60">
        <Send size={17} /> {state === 'sending' ? t('form.sending') : t('form.send')}
      </button>
    </form>
  );
}
