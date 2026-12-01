import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { buttonClass } from '../components/ui/Button';

export default function NotFoundPage() {
  useSeo({ title: 'Page not found', description: 'The page you were looking for could not be found.', path: '/404', noindex: true });
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-sand text-gold"><Flame size={30} /></span>
      <h1 className="mt-6 font-display text-5xl font-bold text-maroon-deep">Page not found</h1>
      <p className="mt-3 text-muted">This path seems to have wandered off. Let’s bring you back to the music.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className={buttonClass('primary')}>Go home</Link>
        <Link to="/explore" className={buttonClass('outline')}>Explore music</Link>
      </div>
    </div>
  );
}
