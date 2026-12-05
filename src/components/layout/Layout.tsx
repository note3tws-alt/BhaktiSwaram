import { Suspense, useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { MobileNav } from './MobileNav';
import { Footer } from './Footer';
import { SearchOverlay } from './SearchOverlay';
import { PlayerBar } from '../player/PlayerBar';
import { VideoDock } from '../player/VideoDock';
import { NowPlaying } from '../player/NowPlaying';
import { QueuePanel } from '../player/QueuePanel';
import { AddToPlaylistDialog } from '../music/AddToPlaylistDialog';
import { usePlayer } from '../../context/PlayerContext';
import { PlaybackDialogs } from '../rights/PlaybackDialogs';
import { useDisabledSongs } from '../../services/contentStatus';

function PageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-56 rounded-3xl" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton aspect-square rounded-2xl" />)}
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const player = usePlayer();
  useDisabledSongs(); // songs disabled while a copyright complaint is investigated
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  // Close the full-screen player when navigating via one of its links.
  useEffect(() => { player.setNowPlayingOpen(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [pathname]);

  return (
    <>
      <Header />
      <div className="app-main">
        <main id="main" tabIndex={-1} className="outline-none">
          <Suspense fallback={<PageFallback />}>{children}</Suspense>
        </main>
        <Footer />
      </div>
      <VideoDock />
      <QueuePanel />
      <PlayerBar />
      <MobileNav />
      <NowPlaying />
      <SearchOverlay />
      <AddToPlaylistDialog />
      <PlaybackDialogs />
    </>
  );
}
