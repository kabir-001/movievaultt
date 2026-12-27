import Link from 'next/link';
import { Compass, Film, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 pt-24 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-red-500/35 bg-red-600/15 text-red-500 shadow-glow-red">
        <Film className="h-10 w-10" />
      </div>
      <h1 className="mt-6 font-display text-5xl font-extrabold text-white">404</h1>
      <p className="mt-2 max-w-md text-slate-400">
        This scene didn&apos;t make the final cut. The movie or page you&apos;re looking for
        could not be found in the vault.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-glow-red transition hover:bg-red-500"
        >
          <Home className="h-4 w-4" /> Back to Home
        </Link>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Compass className="h-4 w-4 text-red-500" /> Explore Catalog
        </Link>
      </div>
    </div>
  );
}
