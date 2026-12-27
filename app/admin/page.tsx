'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Bookmark,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Image as ImageIcon,
  Loader2,
  Pin,
  Play,
  Plus,
  Search,
  Shield,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/components/Providers';
import { getImageUrl, getYear, MediaItem, searchMedia } from '@/lib/tmdb';

export default function AdminPage() {
  const {
    hydrated,
    watchlist,
    customBanners,
    addCustomBanner,
    toggleBannerActive,
    removeCustomBanner,
    pinnedMovies,
    pinMovie,
    unpinMovie,
    isPinned,
    openPlayer,
  } = useApp();

  // Banner form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [badge, setBadge] = useState('SPOTLIGHT PREMIERE');
  const [genresText, setGenresText] = useState('Sci-Fi, 4K HDR, Exclusive');
  const [ctaLabel, setCtaLabel] = useState('Watch Preview');
  const [ctaHref, setCtaHref] = useState('/explore');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [activeOnCreate, setActiveOnCreate] = useState(true);

  // Pin search state
  const [pinQuery, setPinQuery] = useState('');
  const [pinResults, setPinResults] = useState<MediaItem[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!pinQuery.trim()) {
      setPinResults([]);
      setSearching(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const res = await searchMedia(pinQuery, 'all', 1);
      setPinResults(res.results.slice(0, 6));
      setSearching(false);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [pinQuery]);

  const handleCreateBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !backdropUrl.trim()) return;
    addCustomBanner({
      title: title.trim(),
      subtitle:
        subtitle.trim() ||
        'A hand-picked spotlight curated exclusively inside the MovieVault Admin Studio.',
      backdropUrl: backdropUrl.trim(),
      badge: badge.trim() || 'FEATURED',
      genres: genresText
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean)
        .slice(0, 4),
      ctaLabel: ctaLabel.trim() || 'Watch Preview',
      ctaHref: ctaHref.trim() || '/explore',
      trailerUrl: trailerUrl.trim() || undefined,
      active: activeOnCreate,
    });
    setTitle('');
    setSubtitle('');
    setBackdropUrl('');
    setTrailerUrl('');
  };

  const activeBannersCount = customBanners.filter((b) => b.active).length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-red-500">
            <Shield className="h-3.5 w-3.5" /> Content Studio
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Publish custom hero banners, pin featured TMDB titles to the homepage, and monitor platform metrics.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-red-500/40 bg-red-600/15 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-600/25 md:self-auto"
        >
          Preview Live Home <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: 'Active Banners',
            value: hydrated ? `${activeBannersCount} / ${customBanners.length}` : '—',
            icon: ImageIcon,
            accent: 'text-red-500',
            sub: 'Hero carousel overrides',
          },
          {
            label: 'Pinned Titles',
            value: hydrated ? String(pinnedMovies.length) : '—',
            icon: Pin,
            accent: 'text-amber-400',
            sub: 'Shown first on Home',
          },
          {
            label: 'Watchlist Saves',
            value: hydrated ? String(watchlist.length) : '—',
            icon: Bookmark,
            accent: 'text-emerald-400',
            sub: hydrated ? `${watchlist.filter((w) => w.watched).length} marked watched` : 'Synced locally',
          },
          {
            label: 'TMDB Catalog API',
            value: 'Online',
            icon: Activity,
            accent: 'text-rose-400',
            sub: 'v3 metadata & trailers',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-obsidian-850 p-5 transition hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {stat.label}
                </span>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </div>
              <div className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-slate-500">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Custom Hero Banners Manager */}
        <section className="min-w-0 space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-obsidian-900/80 p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-red-500" />
              <h2 className="font-display text-xl font-bold text-white">
                Create Custom Hero Banner
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Active banners appear immediately inside the Home Page rotating hero showcase.
            </p>

            <form onSubmit={handleCreateBanner} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Banner Title *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Cyberpunk Cinema Week"
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Backdrop Image URL *
                </label>
                <input
                  required
                  type="url"
                  value={backdropUrl}
                  onChange={(e) => setBackdropUrl(e.target.value)}
                  placeholder="https://image.tmdb.org/t/p/original/..."
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Synopsis / Subtitle
                </label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Short editorial hook shown over the hero backdrop..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Badge</label>
                <input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white outline-none focus:border-red-500/65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Genres (comma-separated)
                </label>
                <input
                  value={genresText}
                  onChange={(e) => setGenresText(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white outline-none focus:border-red-500/65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  CTA Button Label
                </label>
                <input
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white outline-none focus:border-red-500/65"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  CTA Link Path
                </label>
                <input
                  value={ctaHref}
                  onChange={(e) => setCtaHref(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white outline-none focus:border-red-500/65"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Optional Trailer / Stream URL
                </label>
                <input
                  type="url"
                  value={trailerUrl}
                  onChange={(e) => setTrailerUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={activeOnCreate}
                    onChange={(e) => setActiveOnCreate(e.target.checked)}
                    className="h-4 w-4 rounded accent-red-600"
                  />
                  Activate on Home Hero immediately
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-glow-red transition hover:bg-red-500"
                >
                  <Plus className="h-4 w-4" /> Publish Banner
                </button>
              </div>
            </form>
          </div>

          {/* Existing Custom Banners */}
          <div className="rounded-2xl border border-white/10 bg-obsidian-900/80 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Managed Custom Banners ({hydrated ? customBanners.length : 0})
            </h3>
            <div className="mt-4 space-y-3 min-w-0">
              {customBanners.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/15 py-8 text-center text-sm text-slate-400">
                  No custom banners yet. Create one above to feature it on the Home Hero.
                </p>
              ) : (
                customBanners.map((b) => (
                  <div
                    key={b.id}
                    className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-white/10 bg-obsidian-850 p-3 sm:flex-row sm:items-center"
                  >
                    <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-lg bg-obsidian-800 sm:w-36">
                      <img
                        src={b.backdropUrl}
                        alt={b.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                            b.active
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-white/10 text-slate-400'
                          }`}
                        >
                          {b.active ? 'Live' : 'Hidden'}
                        </span>
                        <span className="truncate text-[11px] text-red-500">{b.badge}</span>
                      </div>
                      <h4 className="mt-1 truncate font-display text-sm font-bold text-white">
                        {b.title}
                      </h4>
                      <p className="truncate text-xs text-slate-400">{b.subtitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {b.trailerUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            openPlayer({
                              title: b.title,
                              streamUrl: b.trailerUrl,
                              backdropUrl: b.backdropUrl,
                              mode: 'stream',
                            })
                          }
                          aria-label="Preview banner video"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-red-300 hover:bg-white/10"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleBannerActive(b.id)}
                        aria-label={b.active ? 'Hide banner' : 'Show banner'}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 hover:border-red-500/45"
                      >
                        {b.active ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCustomBanner(b.id)}
                        aria-label="Delete banner"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Pin Featured Movies */}
        <section className="min-w-0 space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-obsidian-900/80 p-6">
            <div className="flex items-center gap-2">
              <Pin className="h-5 w-5 text-amber-400" />
              <h2 className="font-display text-xl font-bold text-white">Pin Featured Titles</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Search TMDB live and pin movies or TV shows to the top Featured Picks row and Hero carousel.
            </p>

            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
              <input
                type="text"
                value={pinQuery}
                onChange={(e) => setPinQuery(e.target.value)}
                placeholder="Search TMDB title to pin..."
                className="w-full rounded-xl border border-white/15 bg-obsidian-850 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
              />
              {searching && (
                <Loader2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-red-500" />
              )}
            </div>

            {pinResults.length > 0 && (
              <div className="mt-3 space-y-2">
                {pinResults.map((item) => {
                  const pinned = isPinned(item.id, item.media_type);
                  return (
                    <div
                      key={`${item.media_type}-${item.id}`}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-obsidian-850 p-2.5"
                    >
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-obsidian-800">
                        {item.poster_path ? (
                          <img
                            src={getImageUrl(item.poster_path, 'w185')}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-white">
                          {item.title}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="uppercase text-red-500">{item.media_type}</span>
                          <span>{getYear(item.release_date)}</span>
                          {item.vote_average > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-amber-400">
                              <Star className="h-3 w-3 fill-current" />
                              {item.vote_average.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          pinned ? unpinMovie(item.id, item.media_type) : pinMovie(item)
                        }
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          pinned
                            ? 'border border-amber-400/50 bg-amber-500/20 text-amber-300'
                            : 'bg-red-600 text-white hover:bg-red-500'
                        }`}
                      >
                        {pinned ? 'Unpin' : 'Pin'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-obsidian-900/80 p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Currently Pinned ({hydrated ? pinnedMovies.length : 0})
              </h3>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>

            <div className="mt-4 space-y-2.5">
              {pinnedMovies.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/15 py-8 text-center text-sm text-slate-400">
                  No titles pinned yet. Search above or click &ldquo;Pin Featured&rdquo; on any movie detail page.
                </p>
              ) : (
                pinnedMovies.map((p) => (
                  <div
                    key={`${p.media_type}-${p.id}`}
                    className="flex items-center gap-3 rounded-xl border border-amber-400/20 bg-obsidian-850 p-2.5"
                  >
                    <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-obsidian-800">
                      {p.poster_path && (
                        <img
                          src={getImageUrl(p.poster_path, 'w185')}
                          alt={p.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/movie/${p.id}?type=${p.media_type}`}
                        className="block truncate text-sm font-semibold text-white hover:text-red-300"
                      >
                        {p.title}
                      </Link>
                      <div className="text-xs text-slate-400">
                        {p.media_type.toUpperCase()} · {getYear(p.release_date)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => unpinMovie(p.id, p.media_type)}
                      aria-label={`Unpin ${p.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
