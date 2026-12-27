'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import { getGenreNames, getImageUrl, getYear, MediaItem } from '@/lib/tmdb';
import { CustomBanner } from '@/lib/store';
import { useApp } from './Providers';

export type HeroSlide =
  | { kind: 'media'; data: MediaItem; badge?: string }
  | { kind: 'banner'; data: CustomBanner };

export default function HeroBanner({ slides }: { slides: HeroSlide[] }) {
  const { openPlayer, isInWatchlist, toggleWatchlist, hydrated } = useApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  const safeIndex = slides.length > 0 ? index % slides.length : 0;
  const active = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  if (!active) return null;

  const isBanner = active.kind === 'banner';
  const title = active.data.title;
  const overview = isBanner ? active.data.subtitle : active.data.overview;
  const backdropUrl = isBanner
    ? active.data.backdropUrl
    : getImageUrl(active.data.backdrop_path || active.data.poster_path, 'original');
  const genres = isBanner ? active.data.genres : getGenreNames(active.data.genre_ids, 3);
  const badge = isBanner ? active.data.badge : active.badge || 'TRENDING #1 TODAY';
  const rating = !isBanner ? active.data.vote_average : null;
  const year = !isBanner ? getYear(active.data.release_date) : '4K HDR';
  const saved =
    !isBanner && hydrated ? isInWatchlist(active.data.id, active.data.media_type) : false;

  const handlePlayTrailer = () => {
    if (isBanner) {
      openPlayer({
        title: active.data.title,
        streamUrl: active.data.trailerUrl || null,
        backdropUrl,
        mode: active.data.trailerUrl ? 'stream' : 'trailer',
      });
      return;
    }
    openPlayer({
      title: active.data.title,
      mediaId: active.data.id,
      mediaType: active.data.media_type,
      backdropUrl,
      mode: 'trailer',
    });
  };

  return (
    <section
      className="relative min-h-[78vh] w-full overflow-hidden bg-obsidian-950 lg:min-h-[86vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background image */}
      <div
        key={isBanner ? active.data.id : `${active.data.media_type}-${active.data.id}`}
        className="absolute inset-0 animate-fade-in"
      >
        {backdropUrl && !imgFailed[backdropUrl] ? (
          <img
            src={backdropUrl}
            alt={title}
            onError={() => setImgFailed((prev) => ({ ...prev, [backdropUrl]: true }))}
            className="h-full w-full object-cover object-center scale-[1.01]"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-red-950/60 via-obsidian-950 to-rose-950/40" />
        )}
      </div>

      {/* Cinematic gradients */}
      <div className="pointer-events-none absolute inset-0 bg-hero-vignette" />
      <div className="pointer-events-none absolute inset-0 bg-hero-bottom" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-[1440px] flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:min-h-[86vh] lg:px-10 lg:pb-24">
        <div className="max-w-2xl animate-fade-in" key={`copy-${safeIndex}`}>
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-300 backdrop-blur-md">
              <Sparkles className="h-3 w-3" /> {badge}
            </span>
            {rating && rating > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-black/50 px-2.5 py-1 text-xs font-bold text-amber-400 backdrop-blur-md">
                <Star className="h-3.5 w-3.5 fill-current" /> {rating.toFixed(1)}
              </span>
            )}
            <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-xs font-medium text-slate-200 backdrop-blur-md">
              {year}
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl drop-shadow-lg">
            {title}
          </h1>

          {/* Genres */}
          {genres.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {genres.map((g) => (
                <span
                  key={g}
                  className="rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-100 backdrop-blur-sm"
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base lg:text-[17px]">
            {overview}
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePlayTrailer}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3 text-sm font-bold text-white shadow-glow-red transition hover:scale-[1.02] hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              {isBanner ? active.data.ctaLabel || 'Watch Preview' : 'Stream Now'}
            </button>

            <button
              type="button"
              onClick={handlePlayTrailer}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              Watch Trailer
            </button>

            {isBanner ? (
              <Link
                href={active.data.ctaHref || '/explore'}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-obsidian-900/70 px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-red-500/45"
              >
                <Info className="h-4 w-4 text-red-500" /> Explore
              </Link>
            ) : (
              <>
                <Link
                  href={`/movie/${active.data.id}?type=${active.data.media_type}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-obsidian-900/70 px-4 py-3 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-red-500/45"
                >
                  <Info className="h-4 w-4 text-red-500" /> Details
                </Link>
                <button
                  type="button"
                  onClick={() => toggleWatchlist(active.data)}
                  aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
                  className={`flex h-[46px] w-[46px] items-center justify-center rounded-xl border backdrop-blur-md transition ${
                    saved
                      ? 'border-red-500/65 bg-red-600/25 text-red-300'
                      : 'border-white/20 bg-obsidian-900/60 text-white hover:border-white/40 hover:bg-white/10'
                  }`}
                >
                  {saved ? <Check className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Slide Controls */}
        {slides.length > 1 && (
          <div className="mt-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === safeIndex
                      ? 'w-10 bg-red-500 shadow-glow-red'
                      : 'w-2.5 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                aria-label="Previous featured title"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur-md transition hover:border-red-500/55 hover:bg-black/70"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Next featured title"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur-md transition hover:border-red-500/55 hover:bg-black/70"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
