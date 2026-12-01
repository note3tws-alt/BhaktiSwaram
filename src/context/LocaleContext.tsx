import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { en, ml, type StringKey } from '../i18n/strings';
import { readJSON, writeJSON } from '../services/storage';
import type { Deity, Playlist, Song } from '../types/catalog';
import { setDisplayLocale } from '../services/catalog';

export type Locale = 'en' | 'ml';
const KEY = 'locale:v1';

interface LocaleApi {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggle: () => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  /** Malayalam title when available and the UI is in Malayalam. */
  songTitle: (s: Song) => string;
  deityName: (d?: Deity | null) => string;
  deityShort: (d?: Deity | null) => string;
  playlistTitle: (p: Playlist) => string;
  playlistDescription: (p: Playlist) => string;
}

const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : s;

export const translate = (locale: Locale, key: StringKey, vars?: Record<string, string | number>) =>
  fill((locale === 'ml' ? ml : en)[key] ?? en[key], vars);

const Ctx = createContext<LocaleApi | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => (readJSON<Locale>(KEY, 'en') === 'ml' ? 'ml' : 'en'));

  useEffect(() => {
    document.documentElement.lang = locale === 'ml' ? 'ml' : 'en-IN';
    document.documentElement.dataset.locale = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => { setLocaleState(l); writeJSON(KEY, l); }, []);

  const api = useMemo<LocaleApi>(() => {
    const isMl = locale === 'ml';
    setDisplayLocale(locale);
    return {
      locale,
      setLocale,
      toggle: () => setLocale(isMl ? 'en' : 'ml'),
      t: (key, vars) => translate(locale, key, vars),
      songTitle: (s) => (isMl && s.titleNative ? s.titleNative : s.title),
      deityName: (d) => (d ? (isMl ? d.nativeName : d.name) : ''),
      deityShort: (d) => (d ? (isMl ? d.nativeName : d.shortName) : ''),
      playlistTitle: (p) => (isMl && p.titleMl ? p.titleMl : p.title),
      playlistDescription: (p) => (isMl && p.descriptionMl ? p.descriptionMl : p.description),
    };
  }, [locale, setLocale]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useLocale() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLocale must be used inside LocaleProvider');
  return v;
}
