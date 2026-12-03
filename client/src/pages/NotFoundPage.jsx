import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import GlowButton from '../components/common/GlowButton';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="font-mono text-sm uppercase tracking-[0.25em] text-cyan-400">Error 404</span>
      <h1 className="mt-3 font-display text-5xl font-bold text-white">Page Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-slate-400">
        The route you requested does not exist in this NexusHack cluster.
      </p>
      <Link to="/" className="mt-7">
        <GlowButton>
          <Home className="h-4 w-4" /> Return Home
        </GlowButton>
      </Link>
    </div>
  );
}
