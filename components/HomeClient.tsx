'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Flame, Pin, Play, Sparkles } from 'lucide-react';
import { MediaItem } from '@/lib/tmdb';
import HeroBanner, { HeroSlide } from './HeroBanner';
import MediaRow from './MediaRow';
import { useApp } from './Providers';

interface HomeClientProps {
  trending: MediaItem[];
  popularMovies: MediaItem[];
  topRatedTV: MediaItem[];
  actionSciFi: MediaItem[];
}

export default function HomeClient({
  trending,
  popularMovies,
  topRatedTV,
  actionSciFi,
}: HomeClientProps) {
  const { customBanners, pinnedMovies, hydrated } = useApp();

  const heroSlides: HeroSlide[] = useMemo(() => {
    const slides: HeroSlide[] = [];

    if (hydrated) {
      const activeBanners = customBanners.filter((b) => b.active);
      activeBanners.forEach((b) => {
        slides.push({ kind: 'banner', data: b });
      });

      pinnedMovies.slice(0, 2).forEach((p) => {
        slides.push({
          kind: 'media',
          badge: 'EDITOR PINNED',
          data: {
            id: p.id,
            media_type: p.media_type,
            title: p.title,
            overview: p.overview,
            poster_path: p.poster_path,
            backdrop_path: p.backdrop_path,
            release_date: p.release_date,
            vote_average: p.vote_average,
            vote_count: 0,
            popularity: 1000,
            genre_ids: p.genre_ids,
          },
        });
      });
    }

    const withBackdrops = trending.filter((item) => item.backdrop_path);
    const pool = withBackdrops.length ? withBackdrops : trending;
    pool.slice(0, 5).forEach((item, idx) => {
      slides.push({
        kind: 'media',
        badge: idx === 0 ? 'TRENDING #1 TODAY' : `TRENDING #${idx + 1}`,
        data: item,
      });
    });

    return slides.slice(0, 7);
  }, [customBanners, hydrated, pinnedMovies, trending]);

  const pinnedAsMedia: MediaItem[] = useMemo(
    () =>
      pinnedMovies.map((p) => ({
        id: p.id,
        media_type: p.media_type,
        title: p.title,
        overview: p.overview,
        poster_path: p.poster_path,
        backdrop_path: p.backdrop_path,
        release_date: p.release_date,
        vote_average: p.vote_average,
        vote_count: 0,
        popularity: 1000,
        genre_ids: p.genre_ids,
      })),
    [pinnedMovies]
  );

  return (
    <div className="pb-10">
      <HeroBanner slides={heroSlides} />

      <div className="relative z-20 -mt-10 space-y-12 sm:-mt-14">
        {hydrated && pinnedAsMedia.length > 0 && (
          <MediaRow
            title="📌 Featured Picks"
            subtitle="Pinned directly from the MovieVault Admin Studio"
            items={pinnedAsMedia}
            viewAllHref="/admin"
          />
        )}

        <MediaRow
          title="🔥 Trending Today"
          subtitle="What cinephiles worldwide are watching right now"
          items={trending}
          viewAllHref="/explore?type=all"
        />

        <MediaRow
          title="🎬 Popular Movies"
          subtitle="Box-office icons and audience favorites in HD"
          items={popularMovies}
          viewAllHref="/explore?type=movie"
        />

        {/* Shorts / Reels Promo Strip */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-obsidian-850 via-obsidian-900 to-red-950/45 p-6 sm:p-8 lg:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-red-600/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-rose-500/10 blur-3xl" />

            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-300">
                  <Flame className="h-3.5 w-3.5" /> MovieVault Shorts
                </span>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  Swipe through iconic scenes &amp; teasers in vertical mode
                </h2>
                <p className="mt-2 text-sm text-slate-300 sm:text-base">
                  Discover your next midnight obsession in under 60 seconds with interactive likes,
                  cinephile comments, and instant watchlist saving.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/reels"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
                >
                  <Play className="h-4 w-4 fill-current" /> Launch Shorts Feed
                </Link>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-red-500/45 hover:bg-white/10"
                >
                  <Pin className="h-4 w-4 text-red-500" /> Admin Studio
                </Link>
              </div>
            </div>
          </div>
        </section>

        <MediaRow
          title="📺 Top Rated TV Shows"
          subtitle="Prestige series rated highest by global critics & fans"
          items={topRatedTV}
          viewAllHref="/explore?type=tv"
        />

        <MediaRow
          title="⚡ Action & Sci-Fi Hits"
          subtitle="High-octane spectacles, neon futures, and adrenaline"
          items={actionSciFi}
          viewAllHref="/explore?type=movie&genre=scifi"
        />

        {/* Subtle CTA card */}
        <section className="mx-auto max-w-[1440px] px-4 pt-2 sm:px-6 lg:px-10">
          <div className="glass-panel flex flex-col items-center justify-between gap-5 rounded-2xl px-6 py-8 text-center md:flex-row md:text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-red-500">
                <Sparkles className="h-3.5 w-3.5" /> Full Catalog
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                Still deciding what to watch tonight?
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Filter thousands of movies and TV series by genre, rating, or instant live search.
              </p>
            </div>
            <Link
              href="/explore"
              className="shrink-0 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white shadow-glow-red transition hover:bg-red-500"
            >
              Explore Entire Vault →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
