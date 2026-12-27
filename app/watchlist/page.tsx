'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  Film,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/components/Providers';
import { getImageUrl, getYear } from '@/lib/tmdb';

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist, toggleWatched, openPlayer, hydrated } = useApp();
  const [filter, setFilter] = useState<'all' | 'unwatched' | 'watched'>('all');
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const counts = useMemo(() => {
    const watched = watchlist.filter((w) => w.watched).length;
    return {
      all: watchlist.length,
      watched,
      unwatched: watchlist.length - watched,
    };
  }, [watchlist]);

  const filtered = useMemo(() => {
    if (filter === 'watched') return watchlist.filter((w) => w.watched);
    if (filter === 'unwatched') return watchlist.filter((w) => !w.watched);
    return watchlist;
  }, [filter, watchlist]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-red-500">
            <Bookmark className="h-3.5 w-3.5" /> Personal Collection
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            My Watchlist
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Synced automatically to your browser storage. Track what you&apos;ve seen or jump back in.
          </p>
        </div>

        {/* Summary KPI pills */}
        <div className="flex flex-wrap items-center gap-3">
          {[
            { id: 'all', label: 'All Saved', count: counts.all },
            { id: 'unwatched', label: 'To Watch', count: counts.unwatched },
            { id: 'watched', label: 'Watched', count: counts.watched },
          ].map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'unwatched' | 'watched')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-red-600 text-white shadow-glow-red'
                    : 'border border-white/10 bg-obsidian-850 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                    active ? 'bg-black/25 text-white' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {hydrated ? tab.count : 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {!hydrated ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-44 rounded-2xl border border-white/10" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const imgKey = `${item.media_type}-${item.id}`;
            const imgUrl = item.backdrop_path
              ? getImageUrl(item.backdrop_path, 'w780')
              : item.poster_path
                ? getImageUrl(item.poster_path, 'w500')
                : '';
            const showFallback = !imgUrl || failedImgs[imgKey];
            return (
              <div
                key={imgKey}
                className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                  item.watched
                    ? 'border-emerald-500/30 bg-obsidian-900/60'
                    : 'border-white/10 bg-obsidian-850 hover:border-red-500/45'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian-800">
                  {!showFallback ? (
                    <img
                      src={imgUrl}
                      alt={item.title}
                      onError={() => setFailedImgs((prev) => ({ ...prev, [imgKey]: true }))}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                        item.watched ? 'opacity-65 grayscale-[30%]' : ''
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-obsidian-800 via-obsidian-850 to-obsidian-950 p-4 text-center">
                      <Film className="h-9 w-9 text-red-500/50" />
                      <span className="line-clamp-1 font-display text-sm font-semibold text-slate-300">
                        {item.title}
                      </span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-transparent to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-md">
                      <Star className="h-3 w-3 fill-current" />
                      {item.vote_average > 0 ? item.vote_average.toFixed(1) : 'NR'}
                    </span>
                    {item.watched && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/90 px-2 py-0.5 text-[11px] font-bold text-obsidian-950">
                        <CheckCircle2 className="h-3 w-3" /> Watched
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openPlayer({
                        title: item.title,
                        mediaId: item.id,
                        mediaType: item.media_type,
                        backdropUrl: item.backdrop_path
                          ? getImageUrl(item.backdrop_path, 'w1280')
                          : null,
                      })
                    }
                    aria-label={`Play trailer for ${item.title}`}
                    className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-glow-red transition hover:scale-110"
                  >
                    <Play className="h-4 w-4 fill-current ml-0.5" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/movie/${item.id}?type=${item.media_type}`}
                    className="font-display text-base font-bold text-white transition hover:text-red-300"
                  >
                    {item.title}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <span className="uppercase text-red-500 font-semibold">
                      {item.media_type === 'tv' ? 'Series' : 'Movie'}
                    </span>
                    <span>•</span>
                    <span>{getYear(item.release_date)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                    {item.overview}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                    <button
                      type="button"
                      onClick={() => toggleWatched(item.id, item.media_type)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                        item.watched
                          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'border-white/15 bg-white/5 text-slate-200 hover:border-red-500/45 hover:text-white'
                      }`}
                    >
                      {item.watched ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Watched
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" /> Mark Watched
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFromWatchlist(item.id, item.media_type)}
                      aria-label={`Remove ${item.title} from watchlist`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-obsidian-900/50 px-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/35 bg-red-600/15 text-red-500">
            <Bookmark className="h-8 w-8" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold text-white">
            {filter === 'all' ? 'Your watchlist is empty' : `No ${filter} titles yet`}
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            {filter === 'all'
              ? 'Save movies and TV series while browsing Home, Explore, or Shorts to build your personal screening queue.'
              : 'Toggle the watched status on saved items to organize your queue.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-glow-red transition hover:bg-red-500"
            >
              <Compass className="h-4 w-4" /> Explore Catalog
            </Link>
            <Link
              href="/reels"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Play className="h-4 w-4 text-rose-400" /> Watch Shorts
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
