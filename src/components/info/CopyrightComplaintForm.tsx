import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Send } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { getSong } from '../../services/catalog';
import { SITE_URL } from '../../seo/site';

/**
 * Copyright complaint / counter-notice form. Posts to /api/copyright-complaint (Netlify
 * Function or Hostinger PHP), which stores it privately and returns a reference number.
 * Nothing is kept in the visitor's browser.
 */
export function CopyrightComplaintForm() {
  const { t, locale } = useLocale();
  const [params] = useSearchParams();
  const song = params.get('song') ? getSong(params.get('song')!) : undefined;
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [ref, setRef] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) { setState('sent'); return; }
    setState('sending');
    const s = (k: string) => String(f.get(k) ?? '').trim();
    const body = {
      name: s('name'), organisation: s('organisation'), email: s('email'), contentUrl: s('contentUrl'),
      work: s('work'), explanation: s('explanation'),
      goodFaith: f.get('goodFaith') === 'on', authority: f.get('authority') === 'on', counterNotice: f.get('counterNotice') === 'on',
      locale,
    };
    try {
      const r = await fetch('/api/copyright-complaint', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = r.ok ? await r.json().catch(() => null) : null;
      if (j?.reference) { setRef(j.reference); setState('sent'); } else setState('error');
    } catch { setState('error'); }
  }

  if (state === 'sent') {
    return (
      <div role="status" className="flex items-start gap-3 rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-gold/40">
        <CheckCircle2 className="mt-0.5 shrink-0 text-gold" />
        <div><p className="font-semibold text-maroon-deep">{t('cr.thanks')}</p>{ref && <p className="mt-1 text-sm">{t('cr.thanksRef', { ref })}</p>}</div>
      </div>
    );
  }
  const field = 'mt-1.5 w-full rounded-2xl border border-sand-dark bg-white px-4 py-3 text-brown outline-none focus:border-gold focus:ring-2 focus:ring-gold/30';
  const lab = 'block text-sm font-semibold text-brown';
  const hint = 'mt-1 block text-xs font-normal text-muted';
  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl bg-ivory p-5 shadow-card ring-1 ring-sand-dark/60 md:p-7" aria-labelledby="cr-title">
      <h2 id="cr-title" className="font-display text-2xl font-bold text-maroon-deep">{t('cr.title')}</h2>
      <p className="text-sm text-muted">{t('cr.intro')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={lab}>{t('cr.name')} *<input name="name" required maxLength={160} autoComplete="name" className={field} /></label>
        <label className={lab}>{t('cr.email')} *<input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></label>
      </div>
      <label className={lab}>{t('cr.org')}<input name="organisation" maxLength={200} autoComplete="organization" className={field} /><span className={hint}>{t('cr.orgHint')}</span></label>
      <label className={lab}>{t('cr.url')} *<input name="contentUrl" required maxLength={500} inputMode="url" placeholder="https://"
        defaultValue={song ? `${SITE_URL}/song/${song.id}` : ''} className={field} /></label>
      <label className={lab}>{t('cr.work')} *<textarea name="work" required minLength={2} maxLength={3000} rows={3} className={field} /><span className={hint}>{t('cr.workHint')}</span></label>
      <label className={lab}>{t('cr.explanation')} *<textarea name="explanation" required minLength={2} maxLength={6000} rows={5} className={field} /><span className={hint}>{t('cr.explanationHint')}</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="goodFaith" required className="mt-1 size-4 shrink-0 accent-maroon" /> <span>{t('cr.goodFaith')} *</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="authority" required className="mt-1 size-4 shrink-0 accent-maroon" /> <span>{t('cr.authority')} *</span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="counterNotice" defaultChecked={params.get('counter') === '1'} className="mt-1 size-4 shrink-0 accent-maroon" /> <span>{t('cr.counter')}</span></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state === 'error' && <p role="alert" className="text-sm font-semibold text-red-700">{t('form.error')}</p>}
      <p className="text-xs text-muted">{t('cr.private')} <Link to="/privacy-policy" className="underline">{t('footer.privacy')}</Link></p>
      <button type="submit" disabled={state === 'sending'} className="inline-flex items-center gap-2 rounded-full bg-maroon px-6 py-3 font-semibold text-white shadow-card transition hover:bg-maroon-deep disabled:opacity-60">
        <Send size={17} /> {state === 'sending' ? t('form.sending') : t('cr.send')}
      </button>
    </form>
  );
}
