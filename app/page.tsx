import React from 'react';
import HomeClient from '@/components/HomeClient';
import {
  getActionSciFiHits,
  getPopularMovies,
  getTopRatedTV,
  getTrending,
} from '@/lib/tmdb';

export const revalidate = 1800;

export default async function HomePage() {
  const [trending, popularMovies, topRatedTV, actionSciFi] = await Promise.all([
    getTrending('day'),
    getPopularMovies(1),
    getTopRatedTV(1),
    getActionSciFiHits(),
  ]);

  return (
    <HomeClient
      trending={trending}
      popularMovies={popularMovies}
      topRatedTV={topRatedTV}
      actionSciFi={actionSciFi}
    />
  );
}
