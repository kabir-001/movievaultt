'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bookmark,
  Compass,
  Download,
  Flame,
  Home,
  Loader2,
  Menu,
  Search,
  Shield,
  Star,
  X,
} from 'lucide-react';
import { useApp } from './Providers';
import { getImageUrl, getYear, MediaItem, searchMedia } from '@/lib/tmdb';

const NAV_LINKS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/reels', label: 'Shorts', icon: Flame },
  { href: '/watchlist', label: 'My List', icon: Bookmark },
  { href: '/admin', label: 'Admin', icon: Shield },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { watchlist, hydrated, openDownloadModal } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaItem[]>([]);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const data = await searchMedia(query, 'all', 1);
      setResults(data.results.slice(0, 6));
      setSearching(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/explore?q=${encodeURIComponent(q)}`);
  };

  const isReelsPage = pathname === '/reels';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || isReelsPage
            ? 'glass-nav py-3'
            : 'bg-gradient-to-b from-obsidian-950/95 via-obsidian-950/60 to-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-red-500/40 bg-[#050507] shadow-glow-red transition group-hover:scale-105 group-hover:border-red-400">
              <img
                src="/movievault-logo.jpg"
                alt="MovieVault logo"
                className="h-full w-full object-cover scale-125"
              />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Movie
              <span className="text-red-500 text-glow-red">Vault</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-obsidian-900/60 p-1 backdrop-blur-md lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex whitespace-nowrap items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-white/15 text-white shadow-inner'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${active ? 'text-red-500' : 'text-slate-400'}`}
                  />
                  <span>{link.label}</span>
                  {link.href === '/watchlist' && hydrated && watchlist.length > 0 && (
                    <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {watchlist.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search movies and shows"
              className="flex whitespace-nowrap items-center gap-2 rounded-full border border-white/10 bg-obsidian-900/70 px-3 py-2 text-sm text-slate-300 backdrop-blur-md transition hover:border-red-500/45 hover:text-white lg:px-3.5"
            >
              <Search className="h-4 w-4 text-red-500" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 xl:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={openDownloadModal}
              className="hidden whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-bold text-white shadow-glow-red transition hover:brightness-110 sm:inline-flex sm:text-sm"
            >
              <Download className="h-4 w-4" />
              <span>Download App</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-obsidian-900/70 text-slate-200 lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-obsidian-950/95 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden animate-fade-in">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-red-600/20 text-red-300 border border-red-500/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </span>
                    {link.href === '/watchlist' && hydrated && watchlist.length > 0 && (
                      <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                        {watchlist.length}
                      </span>
                    )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openDownloadModal();
                }}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2.5 text-sm font-bold text-white"
              >
                <Download className="h-4 w-4" /> Download App (APK)
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Search Popup Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-md animate-fade-in"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search MovieVault"
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-obsidian-900/95 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5"
            >
              <Search className="h-5 w-5 shrink-0 text-red-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, TV shows, directors..."
                className="w-full bg-transparent text-base text-white placeholder-slate-400 outline-none"
              />
              {searching && <Loader2 className="h-4 w-4 animate-spin text-red-500" />}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300 hover:text-white"
              >
                ESC
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!query.trim() ? (
                <div className="px-3 py-5 text-center">
                  <p className="text-sm text-slate-400">
                    Type a title to search live across TMDB&apos;s movie &amp; TV catalog.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {['Dune', 'Interstellar', 'Breaking Bad', 'Arcane', 'Oppenheimer'].map(
                      (term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 transition hover:border-red-500/45 hover:text-white"
                        >
                          {term}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-1">
                  {results.map((item) => (
                    <Link
                      key={`${item.media_type}-${item.id}`}
                      href={`/movie/${item.id}?type=${item.media_type}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/5"
                    >
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg bg-obsidian-800">
                        {item.poster_path ? (
                          <img
                            src={getImageUrl(item.poster_path, 'w185')}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                            N/A
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium text-white">{item.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-300">
                            {item.media_type}
                          </span>
                          <span>{getYear(item.release_date)}</span>
                          {item.vote_average > 0 && (
                            <span className="inline-flex items-center gap-1 text-amber-400">
                              <Star className="h-3 w-3 fill-current" />
                              {item.vote_average.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                  <button
                    type="submit"
                    onClick={handleSearchSubmit}
                    className="mt-2 w-full rounded-xl border border-red-500/30 bg-red-600/15 py-2.5 text-center text-sm font-medium text-red-300 transition hover:bg-red-600/25"
                  >
                    View all results for &ldquo;{query.trim()}&rdquo;
                  </button>
                </div>
              ) : !searching ? (
                <div className="px-4 py-8 text-center text-sm text-slate-400">
                  No matches found for &ldquo;{query.trim()}&rdquo;.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
