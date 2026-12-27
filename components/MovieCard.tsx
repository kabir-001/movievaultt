'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bookmark, Check, Film, Play, Star, Tv } from 'lucide-react';
import { getImageUrl, getYear, MediaItem } from '@/lib/tmdb';
import { useApp } from './Providers';

interface MovieCardProps {
  item: MediaItem;
  fluid?: boolean;
  priority?: boolean;
}

export default function MovieCard({ item, fluid = false }: MovieCardProps) {
  const { isInWatchlist, toggleWatchlist, openPlayer, hydrated } = useApp();
  const [imgError, setImgError] = useState(false);

  const saved = hydrated && isInWatchlist(item.id, item.media_type);
  const posterUrl = item.poster_path ? getImageUrl(item.poster_path, 'w500') : '';

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openPlayer({
      title: item.title,
      mediaId: item.id,
      mediaType: item.media_type,
      backdropUrl: item.backdrop_path ? getImageUrl(item.backdrop_path, 'w1280') : null,
      mode: 'trailer',
    });
  };

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(item);
  };

  return (
    <Link
      href={`/movie/${item.id}?type=${item.media_type}`}
      className={`group relative block shrink-0 overflow-hidden rounded-xl border border-white/10 bg-obsidian-850 transition-all duration-300 hover:-translate-y-1.5 hover:border-red-500/50 hover:shadow-card-hover ${
        fluid ? 'w-full' : 'w-[168px] sm:w-[196px] lg:w-[214px]'
      }`}
    >
      {/* Poster wrapper */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-obsidian-800">
        {posterUrl && !imgError ? (
          <img
            src={posterUrl}
            alt={item.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-obsidian-800 via-obsidian-850 to-obsidian-950 p-4 text-center">
            {item.media_type === 'tv' ? (
              <Tv className="h-9 w-9 text-red-500/60" />
            ) : (
              <Film className="h-9 w-9 text-red-500/60" />
            )}
            <span className="line-clamp-2 font-display text-sm font-semibold text-slate-300">
              {item.title}
            </span>
          </div>
        )}

        {/* Top badges */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-md border border-white/10">
            <Star className="h-3 w-3 fill-current" />
            {item.vote_average > 0 ? item.vote_average.toFixed(1) : 'NR'}
          </span>
          <span className="rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-300 backdrop-blur-md border border-red-500/25">
            {item.media_type === 'tv' ? 'TV' : 'HD'}
          </span>
        </div>

        {/* Hover overlay & quick actions */}
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-obsidian-950 via-obsidian-950/60 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlay}
              aria-label={`Play trailer for ${item.title}`}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 py-2 text-xs font-bold text-white shadow-glow-red transition hover:bg-red-500"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Play
            </button>
            <button
              type="button"
              onClick={handleWatchlist}
              aria-label={saved ? 'Remove from watchlist' : 'Add to watchlist'}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                saved
                  ? 'border-red-500/65 bg-red-600/25 text-red-300'
                  : 'border-white/25 bg-black/60 text-white hover:border-white hover:bg-white/15'
              }`}
            >
              {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Info Footer */}
      <div className="p-3">
        <h3 className="truncate font-display text-sm font-semibold text-white transition group-hover:text-red-300">
          {item.title}
        </h3>
        <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
          <span>{getYear(item.release_date)}</span>
          <span className="capitalize">{item.media_type === 'tv' ? 'Series' : 'Movie'}</span>
        </div>
      </div>
    </Link>
  );
}
