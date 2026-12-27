'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Film,
  Layers,
  Pin,
  Play,
  Share2,
  Star,
  Tv,
  Users,
} from 'lucide-react';
import {
  formatRuntime,
  getImageUrl,
  getYear,
  MediaDetails,
  pickBestTrailer,
} from '@/lib/tmdb';
import { useApp } from './Providers';
import MediaRow from './MediaRow';

export default function DetailClient({ media }: { media: MediaDetails }) {
  const {
    openPlayer,
    isInWatchlist,
    toggleWatchlist,
    isPinned,
    pinMovie,
    unpinMovie,
    showToast,
    hydrated,
  } = useApp();

  const saved = hydrated && isInWatchlist(media.id, media.media_type);
  const pinned = hydrated && isPinned(media.id, media.media_type);

  const bestTrailer = useMemo(() => pickBestTrailer(media.videos), [media.videos]);
  const backdropUrl = getImageUrl(media.backdrop_path || media.poster_path, 'original');
  const posterUrl = getImageUrl(media.poster_path, 'w500');

  const handleWatchTrailer = (videoKey?: string) => {
    openPlayer({
      title: media.title,
      mediaId: media.id,
      mediaType: media.media_type,
      youtubeKey: videoKey || bestTrailer?.key || null,
      backdropUrl,
      mode: 'trailer',
    });
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({ title: media.title, text: media.overview, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Link copied to clipboard!', 'accent');
      }
    } catch {
      // user cancelled share
    }
  };

  const handlePinToggle = () => {
    if (pinned) {
      unpinMovie(media.id, media.media_type);
    } else {
      pinMovie(media);
    }
  };

  const related = media.recommendations.length > 0 ? media.recommendations : media.similar;

  return (
    <div className="pb-14">
      {/* Full-width Backdrop Header */}
      <section className="relative min-h-[70vh] w-full overflow-hidden bg-obsidian-950">
        {backdropUrl && (
          <img
            src={backdropUrl}
            alt={media.title}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-obsidian-950 via-obsidian-950/85 to-obsidian-950/35" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/35 to-obsidian-950/60" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-12 pt-28 sm:px-6 lg:px-10">
          <Link
            href="/explore"
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-red-500/55 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog
          </Link>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr] lg:gap-12">
            {/* Poster */}
            <div className="mx-auto w-[220px] md:mx-0 md:w-full">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-obsidian-850 shadow-2xl">
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={media.title}
                    className="aspect-[2/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full items-center justify-center text-slate-500">
                    {media.media_type === 'tv' ? (
                      <Tv className="h-12 w-12" />
                    ) : (
                      <Film className="h-12 w-12" />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Metadata */}
            <div className="flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-red-500/40 bg-red-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-300">
                  {media.media_type === 'tv' ? 'TV Series' : 'Feature Film'}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200">
                  {media.status}
                </span>
                {media.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {media.vote_average.toFixed(1)}
                    <span className="font-normal text-amber-200/75">
                      ({media.vote_count.toLocaleString()})
                    </span>
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                {media.title}
              </h1>

              {media.tagline && (
                <p className="mt-2 font-display text-base italic text-red-300/90 sm:text-lg">
                  &ldquo;{media.tagline}&rdquo;
                </p>
              )}

              {/* Quick Meta Row */}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-red-500" />
                  {media.release_date || getYear(media.release_date)}
                </span>
                {media.runtime && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-red-500" />
                    {formatRuntime(media.runtime)}
                    {media.media_type === 'tv' ? ' / ep' : ''}
                  </span>
                )}
                {media.number_of_seasons && (
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-red-500" />
                    {media.number_of_seasons} Season{media.number_of_seasons > 1 ? 's' : ''}
                    {media.number_of_episodes ? ` · ${media.number_of_episodes} Episodes` : ''}
                  </span>
                )}
              </div>

              {/* Genres */}
              {media.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {media.genres.map((g) => (
                    <span
                      key={g.id}
                      className="rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {media.overview}
              </p>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleWatchTrailer()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-6 py-3 text-sm font-bold text-white shadow-glow-red transition hover:scale-[1.02] hover:brightness-110"
                >
                  <Play className="h-4 w-4 fill-current" /> Watch Trailer
                </button>

                <button
                  type="button"
                  onClick={() => toggleWatchlist(media)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition ${
                    saved
                      ? 'border-red-500/65 bg-red-600/25 text-red-300'
                      : 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {saved ? 'In My List' : 'Add to My List'}
                </button>

                <button
                  type="button"
                  onClick={handlePinToggle}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    pinned
                      ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                      : 'border-white/15 bg-obsidian-900/70 text-slate-200 hover:border-white/30'
                  }`}
                >
                  <Pin className="h-4 w-4" />
                  {pinned ? 'Pinned' : 'Pin Featured'}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share title"
                  className="flex h-[46px] w-[46px] items-center justify-center rounded-xl border border-white/15 bg-obsidian-900/70 text-slate-200 transition hover:border-red-500/45 hover:text-white"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>

              {/* Key Crew */}
              {media.crew.length > 0 && (
                <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3 md:grid-cols-4">
                  {media.crew.slice(0, 4).map((person, i) => (
                    <div key={`${person.id}-${i}`}>
                      <div className="text-xs text-slate-400">{person.job}</div>
                      <div className="mt-0.5 text-sm font-semibold text-white">{person.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 space-y-12">
        {/* Official Trailers & Clips */}
        {media.videos.length > 0 && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <h2 className="mb-4 font-display text-xl font-bold text-white sm:text-2xl">
              🎞️ Trailers &amp; Featurettes
            </h2>
            <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
              {media.videos.slice(0, 6).map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => handleWatchTrailer(vid.key)}
                  className="group relative w-[280px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-obsidian-850 text-left transition hover:border-red-500/55 sm:w-[320px]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <img
                      src={`https://i.ytimg.com/vi/${vid.key}/hqdefault.jpg`}
                      alt={vid.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/20">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600/90 text-white shadow-glow-red transition group-hover:scale-110">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="truncate text-sm font-semibold text-white">{vid.name}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{vid.type}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Cast Horizontal List */}
        {media.cast.length > 0 && (
          <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div className="mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-red-500" />
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Top Billed Cast
              </h2>
            </div>
            <div className="no-scrollbar flex gap-4 overflow-x-auto pb-3">
              {media.cast.map((actor) => (
                <div
                  key={`${actor.id}-${actor.character}`}
                  className="w-[140px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-obsidian-850 sm:w-[155px]"
                >
                  <div className="aspect-[2/3] w-full overflow-hidden bg-obsidian-800">
                    {actor.profile_path ? (
                      <img
                        src={getImageUrl(actor.profile_path, 'w342')}
                        alt={actor.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-slate-500">
                        {actor.name
                          .split(' ')
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="truncate text-sm font-semibold text-white">{actor.name}</div>
                    <div className="truncate text-xs text-slate-400">{actor.character}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Similar / Recommended */}
        {related.length > 0 && (
          <MediaRow
            title="✨ Similar & Recommended"
            subtitle="More titles you’ll love based on this selection"
            items={related}
            viewAllHref="/explore"
          />
        )}

        {media.similar.length > 0 && media.recommendations.length > 0 && (
          <MediaRow
            title="🎯 More Like This"
            items={media.similar}
            viewAllHref={`/explore?type=${media.media_type}`}
          />
        )}
      </div>
    </div>
  );
}
