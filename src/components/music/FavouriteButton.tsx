import { Heart } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';

export function FavouriteButton({ songId, title, size = 18, tone = 'light', className = '' }: { songId: string; title: string; size?: number; tone?: 'light' | 'dark'; className?: string }) {
  const lib = useLibrary();
  const toast = useToast();
  const active = lib.isFavourite(songId);
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        lib.toggleFavourite(songId);
        toast(active ? 'Removed from favourites' : 'Added to favourites', 'success');
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
      className={`grid size-9 place-items-center rounded-full transition active:scale-90 ${
        tone === 'dark' ? 'text-white/70 hover:bg-white/10 hover:text-white' : 'text-muted hover:bg-sand hover:text-maroon'
      } ${className}`}
    >
      <Heart size={size} className={active ? (tone === 'dark' ? 'fill-gold-light text-gold-light' : 'fill-maroon text-maroon') : ''} />
    </button>
  );
}
