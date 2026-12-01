import type { Song } from '../types/catalog';
import { artistNames } from '../services/catalog';

export const songUrl = (song: Song) => `${window.location.origin}/song/${song.id}`;

/** wa.me link with a short message – works on phones (app) and desktop (WhatsApp Web). */
export function whatsappUrl(song: Song, locale: 'en' | 'ml' = 'en') {
  const title = locale === 'ml' && song.titleNative ? song.titleNative : song.title;
  const text = locale === 'ml'
    ? `🙏 ${title} – ${artistNames(song)}\nഭക്തിസ്വരത്തിൽ കേൾക്കൂ: ${songUrl(song)}`
    : `🙏 ${title} – ${artistNames(song)}\nListen on BhaktiSwaram: ${songUrl(song)}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Native share sheet where available, otherwise copy the link. Returns 'copied' when it copied. */
export async function shareSong(song: Song): Promise<'shared' | 'copied' | 'cancelled'> {
  const url = songUrl(song);
  try {
    if (navigator.share) { await navigator.share({ title: song.title, text: `Listen to ${song.title} on BhaktiSwaram`, url }); return 'shared'; }
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'cancelled';
  }
}
