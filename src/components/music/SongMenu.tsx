import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListPlus, ListEnd, ListStart, Ellipsis, Disc3, Share2, Trash, Heart } from 'lucide-react';
import type { Song } from '../../types/catalog';
import { usePlayer } from '../../context/PlayerContext';
import { useUI } from '../../context/UIContext';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { useLocale } from '../../context/LocaleContext';
import { shareSong, whatsappUrl } from '../../lib/share';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

interface Props {
  song: Song;
  onRemove?: () => void;
  removeLabel?: string;
  tone?: 'light' | 'dark';
}

export function SongMenu({ song, onRemove, removeLabel = 'Remove from playlist', tone = 'light' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const player = usePlayer();
  const ui = useUI();
  const lib = useLibrary();
  const toast = useToast();
  const L = useLocale();
  const { t } = L;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const share = async () => {
    setOpen(false);
    if ((await shareSong(song)) === 'copied') toast(t('action.linkCopied'), 'success');
  };

  const fav = lib.isFavourite(song.id);
  const item = 'flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm text-ink hover:bg-sand/70';
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
        aria-label={`More options for ${song.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`grid size-9 place-items-center rounded-full transition ${tone === 'dark' ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-muted hover:bg-sand hover:text-maroon'}`}
      >
        <Ellipsis size={18} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-10 z-40 w-60 overflow-hidden rounded-xl border border-sand-dark bg-ivory py-1 shadow-lift animate-fade-up">
          <button role="menuitem" className={item} onClick={() => { player.playNext(song); setOpen(false); }}><ListStart size={16} /> {t('action.playNext')}</button>
          <button role="menuitem" className={item} onClick={() => { player.addToQueue(song); setOpen(false); }}><ListEnd size={16} /> {t('action.addToQueue')}</button>
          <button role="menuitem" className={item} onClick={() => { ui.openAddToPlaylist(song.id); setOpen(false); }}><ListPlus size={16} /> {t('action.addToPlaylist')}</button>
          <button role="menuitem" className={item} onClick={() => { lib.toggleFavourite(song.id); setOpen(false); }}>
            <Heart size={16} className={fav ? 'fill-maroon text-maroon' : ''} /> {fav ? t('action.removeFav') : t('action.addFav')}
          </button>
          <Link role="menuitem" className={item} to={`/song/${song.id}`} onClick={() => setOpen(false)}><Disc3 size={16} /> {t('action.details')}</Link>
          <a role="menuitem" className={item} href={whatsappUrl(song, L.locale)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}><WhatsAppIcon className="text-[#1f9d52]" /> {t('action.whatsapp')}</a>
          <button role="menuitem" className={item} onClick={share}><Share2 size={16} /> {t('action.share')}</button>
          {onRemove && (
            <button role="menuitem" className={`${item} text-maroon`} onClick={() => { onRemove(); setOpen(false); }}><Trash size={16} /> {removeLabel}</button>
          )}
        </div>
      )}
    </div>
  );
}
