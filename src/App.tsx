import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider } from './context/PlayerContext';
import { ToastProvider } from './context/ToastContext';
import { UIProvider } from './context/UIContext';
import { LocaleProvider } from './context/LocaleContext';
import { Layout } from './components/layout/Layout';
import HomePage from './pages/HomePage';

// Route-level code splitting keeps the first load small.
const DeitiesPage = lazy(() => import('./pages/DeitiesPage'));
const DeityPage = lazy(() => import('./pages/DeityPage'));
const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const LanguagePage = lazy(() => import('./pages/LanguagePage'));
const PlaylistsPage = lazy(() => import('./pages/PlaylistsPage'));
const PlaylistPage = lazy(() => import('./pages/PlaylistPage'));
const UserPlaylistPage = lazy(() => import('./pages/UserPlaylistPage'));
const SongPage = lazy(() => import('./pages/SongPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const LibraryPage = lazy(() => import('./pages/LibraryPage'));
const info = () => import('./pages/InfoPage');
const AboutPage = lazy(() => info().then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => info().then((m) => ({ default: m.ContactPage })));
const SuggestPage = lazy(() => info().then((m) => ({ default: m.SuggestPage })));
const PrivacyPage = lazy(() => info().then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => info().then((m) => ({ default: m.TermsPage })));
const CopyrightPage = lazy(() => info().then((m) => ({ default: m.CopyrightPage })));
const CopyrightReportPage = lazy(() => info().then((m) => ({ default: m.CopyrightReportPage })));
const ArtworkCreditsPage = lazy(() => info().then((m) => ({ default: m.ArtworkCreditsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export default function App() {
  return (
    <LocaleProvider>
    <ToastProvider>
      <LibraryProvider>
        <PlayerProvider>
          <UIProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/deities" element={<DeitiesPage />} />
                <Route path="/deities/:slug" element={<DeityPage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/language/:code" element={<LanguagePage />} />
                <Route path="/playlists" element={<PlaylistsPage />} />
                <Route path="/playlists/:slug" element={<PlaylistPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/library/playlists/:id" element={<UserPlaylistPage />} />
                <Route path="/song/:id" element={<SongPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/suggest-a-song" element={<SuggestPage />} />
                <Route path="/privacy-policy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/copyright" element={<CopyrightPage />} />
                <Route path="/copyright/report" element={<CopyrightReportPage />} />
                <Route path="/artwork-credits" element={<ArtworkCreditsPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Layout>
          </UIProvider>
        </PlayerProvider>
      </LibraryProvider>
    </ToastProvider>
    </LocaleProvider>
  );
}
