import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldAlert, X } from 'lucide-react';
import { artistNames, isDisabled, sourceUrl } from '../../services/catalog';
import { closeDialog, giveYouTubeConsent, usePlaybackDialog } from '../../services/dialogs';
import { useLocale } from '../../context/LocaleContext';

/** The "listen at the original source" and "load the YouTube player?" dialogs. */
export function PlaybackDialogs() {
  const d = usePlaybackDialog();
  const { t, songTitle, locale } = useLocale();
  const [remember, setRemember] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!d) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDialog(); };
    window.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLElement>('a, button')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [d]);

  if (!d) return null;
  const ml = locale === 'ml';
  const panel = 'relative w-full max-w-md rounded-3xl bg-ivory p-6 text-brown shadow-lift ring-1 ring-gold/40';

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-maroon-night/60 p-4" onClick={closeDialog}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="pb-title" className={`${panel} ${ml ? 'ml' : ''}`} onClick={(e) => e.stopPropagation()}>
        <button onClick={closeDialog} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full hover:bg-sand" aria-label={t('src.close')}><X size={18} /></button>
        {d.kind === 'source' ? (() => {
          const s = d.song;
          const url = sourceUrl(s);
          if (isDisabled(s)) {
            return (<>
              <h2 id="pb-title" className="flex items-center gap-2 pr-8 text-xl font-bold text-maroon-deep"><ShieldAlert size={20} /> {t('src.disabled')}</h2>
              <p className="mt-3 text-sm">{t('src.disabledBody')}</p>
              <Link to="/copyright" onClick={closeDialog} className="mt-4 inline-block text-sm font-semibold text-maroon underline">{t('footer.copyright')}</Link>
            </>);
          }
          return (<>
            <h2 id="pb-title" className="pr-8 text-xl font-bold text-maroon-deep">{t('src.title')}</h2>
            <p className="mt-3 font-semibold text-ink">{songTitle(s)}</p>
            <p className="text-sm text-muted">{artistNames(s)}</p>
            {s.sourceChannel && <p className="mt-2 text-sm">{t('src.channel')}: <strong>{s.sourceChannel}</strong></p>}
            <p className="mt-3 text-sm">{t('src.body')}</p>
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" onClick={closeDialog}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-3 font-semibold text-white shadow-card hover:bg-maroon-deep">
                <ExternalLink size={17} /> {t('src.open')}
              </a>
            )}
            <p className="mt-4 text-xs text-muted">{t('src.note')} <Link to="/copyright" onClick={closeDialog} className="underline">{t('footer.copyright')}</Link></p>
          </>);
        })() : (<>
          <h2 id="pb-title" className="pr-8 text-xl font-bold text-maroon-deep">{t('yt.title')}</h2>
          <p className="mt-3 text-sm">{t('yt.body')}</p>
          <label className="mt-4 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-maroon" /> {t('yt.remember')}
          </label>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => { giveYouTubeConsent(remember); const go = d.onAccept; closeDialog(); go(); }}
              className="rounded-full bg-maroon px-5 py-3 font-semibold text-white shadow-card hover:bg-maroon-deep">{t('yt.accept')}</button>
            <button onClick={closeDialog} className="rounded-full border border-maroon/25 px-5 py-3 font-semibold text-maroon hover:bg-maroon/5">{t('yt.cancel')}</button>
          </div>
          <Link to="/privacy-policy" onClick={closeDialog} className="mt-4 inline-block text-xs text-muted underline">{t('yt.privacy')}</Link>
        </>)}
      </div>
    </div>
  );
}
