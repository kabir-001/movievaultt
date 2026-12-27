'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  Compass,
  Film,
  Loader2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import {
  discoverMedia,
  FILTER_GENRES,
  MediaItem,
  searchMedia,
} from '@/lib/tmdb';
import MovieCard from './MovieCard';

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'primary_release_date.desc', label: 'Newest First' },
];

export default function ExploreClient({ initialItems }: { initialItems: MediaItem[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialType =
    searchParams.get('type') === 'movie' || searchParams.get('type') === 'tv'
      ? (searchParams.get('type') as 'movie' | 'tv')
      : 'all';
  const initialGenre = searchParams.get('genre') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [mediaType, setMediaType] = useState<'all' | 'movie' | 'tv'>(initialType);
  const [genre, setGenre] = useState<string>(initialGenre);
  const [sortBy, setSortBy] = useState<string>('popularity.desc');
  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState<string>(initialQuery);

  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Sync URL query updates
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const t = searchParams.get('type');
    const g = searchParams.get('genre') || 'all';
    setSearchInput(q);
    setDebouncedQuery(q);
    if (t === 'movie' || t === 'tv' || t === 'all') setMediaType(t);
    setGenre(g);
  }, [searchParams]);

  // Debounce search typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Fetch catalog whenever filters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setPage(1);

    const run = async () => {
      const res = debouncedQuery
        ? await searchMedia(debouncedQuery, mediaType, 1)
        : await discoverMedia({ mediaType, genreKey: genre, page: 1, sortBy });
      if (cancelled) return;
      setItems(res.results);
      setTotalPages(res.totalPages);
      setLoading(false);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, mediaType, genre, sortBy]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    const res = debouncedQuery
      ? await searchMedia(debouncedQuery, mediaType, nextPage)
      : await discoverMedia({ mediaType, genreKey: genre, page: nextPage, sortBy });

    setItems((prev) => {
      const existing = new Set(prev.map((i) => `${i.media_type}-${i.id}`));
      const fresh = res.results.filter((i) => !existing.has(`${i.media_type}-${i.id}`));
      return [...prev, ...fresh];
    });
    setPage(nextPage);
    setTotalPages(res.totalPages);
    setLoadingMore(false);
  };

  const resetFilters = () => {
    setMediaType('all');
    setGenre('all');
    setSortBy('popularity.desc');
    setSearchInput('');
    setDebouncedQuery('');
    router.replace('/explore');
  };

  const hasActiveFilters =
    mediaType !== 'all' || genre !== 'all' || Boolean(debouncedQuery) || sortBy !== 'popularity.desc';

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-red-500">
            <Compass className="h-3.5 w-3.5" /> Discover Catalog
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Explore Movies &amp; TV Shows
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time search &amp; genre filtering powered directly by TMDB v3.
          </p>
        </div>

        {/* Live search input */}
        <div className="relative w-full md:w-[360px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search any movie or series..."
            className="w-full rounded-xl border border-white/15 bg-obsidian-850 py-2.5 pl-10 pr-9 text-sm text-white placeholder-slate-400 outline-none transition focus:border-red-500/65 focus:ring-2 focus:ring-red-500/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-obsidian-900/75 p-4 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
        {/* Media Type Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: 'all', label: 'All Titles', icon: Sparkles },
            { value: 'movie', label: 'Movies', icon: Film },
            { value: 'tv', label: 'TV Shows', icon: Tv },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mediaType === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setMediaType(tab.value as 'all' | 'movie' | 'tv')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-red-600 text-white shadow-glow-red'
                    : 'border border-white/10 bg-obsidian-850 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Genre dropdown + Sort dropdown */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-red-500" />
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              disabled={Boolean(debouncedQuery)}
              aria-label="Filter by genre"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
              className="appearance-none [background-image:none] rounded-xl border border-white/15 bg-obsidian-850 py-2 pl-9 pr-9 text-sm text-white outline-none transition focus:border-red-500/65 disabled:opacity-50"
            >
              {FILTER_GENRES.map((g) => (
                <option key={g.id} value={g.id} className="bg-obsidian-900">
                  {g.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              disabled={Boolean(debouncedQuery)}
              aria-label="Sort results"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
              className="appearance-none [background-image:none] rounded-xl border border-white/15 bg-obsidian-850 py-2 pl-4 pr-9 text-sm text-white outline-none transition focus:border-red-500/65 disabled:opacity-50"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-obsidian-900">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <X className="h-3.5 w-3.5" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Quick Genre Pills */}
      {!debouncedQuery && (
        <div className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {FILTER_GENRES.map((g) => {
            const active = genre === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGenre(g.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border border-red-500/65 bg-red-600/25 text-red-300'
                    : 'border border-white/10 bg-obsidian-900 text-slate-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between text-xs text-slate-400 sm:text-sm">
        <span>
          {debouncedQuery ? (
            <>
              Showing live search results for{' '}
              <strong className="text-white">&ldquo;{debouncedQuery}&rdquo;</strong>
            </>
          ) : (
            <>
              Showing <strong className="text-white">{items.length}</strong> titles
              {genre !== 'all'
                ? ` in ${FILTER_GENRES.find((g) => g.id === genre)?.label || genre}`
                : ''}
            </>
          )}
        </span>
        {loading && (
          <span className="inline-flex items-center gap-1.5 text-red-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
          </span>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-white/10 bg-obsidian-850">
              <div className="skeleton aspect-[2/3] w-full" />
              <div className="space-y-2 p-3">
                <div className="skeleton h-3.5 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {items.map((item) => (
              <MovieCard key={`${item.media_type}-${item.id}`} item={item} fluid />
            ))}
          </div>

          {page < totalPages && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-600/15 px-7 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-600/25 disabled:opacity-50"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading more...
                  </>
                ) : (
                  'Load More Titles'
                )}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-12 rounded-2xl border border-white/10 bg-obsidian-900/70 px-6 py-16 text-center">
          <Search className="mx-auto h-10 w-10 text-slate-500" />
          <h3 className="mt-4 font-display text-xl font-bold text-white">No titles found</h3>
          <p className="mt-1 text-sm text-slate-400">
            Try a different keyword or reset your active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-500"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
