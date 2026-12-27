import React, { Suspense } from 'react';
import ExploreClient from '@/components/ExploreClient';
import { discoverMedia } from '@/lib/tmdb';

export const revalidate = 600;

export default async function ExplorePage() {
  const { results } = await discoverMedia({ mediaType: 'all', genreKey: 'all', page: 1 });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 pt-28 text-slate-400 sm:px-6 lg:px-10">
          Loading catalog...
        </div>
      }
    >
      <ExploreClient initialItems={results} />
    </Suspense>
  );
}
