'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  MessageCircle,
  Play,
  Send,
  Share2,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CURATED_REELS, ReelItem } from '@/lib/reels-data';
import {
  formatCompactNumber,
  ReelComment,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from '@/lib/store';
import { useApp } from './Providers';

export default function ShortsViewer() {
  const { isInWatchlist, toggleWatchlist, showToast, hydrated } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [commentsMap, setCommentsMap] = useState<Record<string, ReelComment[]>>({});
  const [openCommentsFor, setOpenCommentsFor] = useState<ReelItem | null>(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    setLikedIds(safeReadStorage<Record<string, boolean>>(STORAGE_KEYS.reelLikes, {}));
    setCommentsMap(safeReadStorage<Record<string, ReelComment[]>>(STORAGE_KEYS.reelComments, {}));
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const handleScroll = () => {
      const idx = Math.round(root.scrollTop / root.clientHeight);
      if (idx !== activeIndex && idx >= 0 && idx < CURATED_REELS.length) {
        setActiveIndex(idx);
        setPlayingId(null);
      }
    };

    root.addEventListener('scroll', handleScroll, { passive: true });
    return () => root.removeEventListener('scroll', handleScroll);
  }, [activeIndex]);

  const scrollToSlide = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(CURATED_REELS.length - 1, nextIdx));
    const root = containerRef.current;
    if (!root) return;
    root.scrollTo({ top: clamped * root.clientHeight, behavior: 'smooth' });
    setActiveIndex(clamped);
    setPlayingId(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (openCommentsFor) {
        if (e.key === 'Escape') setOpenCommentsFor(null);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToSlide(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToSlide(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, openCommentsFor]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      safeWriteStorage(STORAGE_KEYS.reelLikes, next);
      return next;
    });
  };

  const getCommentsFor = (reel: ReelItem): ReelComment[] => [
    ...(commentsMap[reel.id] || []),
    ...reel.initialComments,
  ];

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!openCommentsFor || !commentText.trim()) return;
    const newComment: ReelComment = {
      id: `u-${Date.now()}`,
      author: 'You',
      text: commentText.trim(),
      createdAt: 'Just now',
    };
    setCommentsMap((prev) => {
      const next = {
        ...prev,
        [openCommentsFor.id]: [newComment, ...(prev[openCommentsFor.id] || [])],
      };
      safeWriteStorage(STORAGE_KEYS.reelComments, next);
      return next;
    });
    setCommentText('');
    showToast('Comment posted!', 'success');
  };

  const handleShare = async (reel: ReelItem) => {
    const url = `${window.location.origin}/movie/${reel.movieId}?type=${reel.media_type}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: reel.title, text: reel.caption, url });
      } else {
        await navigator.clipboard.writeText(url);
        showToast('Teaser link copied to clipboard!', 'accent');
      }
    } catch {
      // ignore cancel
    }
  };

  const handleSave = (reel: ReelItem) => {
    toggleWatchlist({
      id: reel.movieId,
      media_type: reel.media_type,
      title: reel.title,
      overview: reel.caption,
      poster_path: reel.posterUrl,
      backdrop_path: reel.backdropUrl,
      release_date: `${reel.year}-01-01`,
      vote_average: reel.rating,
      vote_count: 1000,
      popularity: 500,
      genre_ids: [],
    });
  };

  return (
    <div className="relative h-[calc(100vh-0px)] w-full overflow-hidden bg-obsidian-950 pt-[64px]">
      {/* Desktop Prev/Next controls */}
      <div className="pointer-events-none fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 md:flex">
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous short"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-900/80 text-white backdrop-blur-md transition hover:border-red-500/55 hover:text-red-300 disabled:opacity-30"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
        <div className="text-center text-xs font-mono text-slate-400">
          {activeIndex + 1}/{CURATED_REELS.length}
        </div>
        <button
          type="button"
          onClick={() => scrollToSlide(activeIndex + 1)}
          disabled={activeIndex === CURATED_REELS.length - 1}
          aria-label="Next short"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-obsidian-900/80 text-white backdrop-blur-md transition hover:border-red-500/55 hover:text-red-300 disabled:opacity-30"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      {/* Vertical snap feed */}
      <div ref={containerRef} className="reels-snap no-scrollbar h-[calc(100vh-64px)] w-full">
        {CURATED_REELS.map((reel, idx) => {
          const liked = Boolean(likedIds[reel.id]);
          const saved = hydrated && isInWatchlist(reel.movieId, reel.media_type);
          const isPlaying = playingId === reel.id && activeIndex === idx;
          const totalComments = getCommentsFor(reel).length;

          return (
            <div
              key={reel.id}
              className="reel-slide relative flex h-[calc(100vh-64px)] w-full items-center justify-center px-0 py-0 sm:py-5"
            >
              {/* Blurred ambient backdrop */}
              <img
                src={reel.backdropUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-3xl scale-110"
              />

              {/* Phone-frame vertical card */}
              <div className="relative flex h-full w-full items-end overflow-hidden bg-obsidian-900 shadow-2xl sm:w-[420px] sm:max-w-[92vw] sm:rounded-3xl sm:border sm:border-white/15">
                {isPlaying ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${reel.youtubeKey}?autoplay=1&mute=${
                      muted ? 1 : 0
                    }&controls=1&loop=1&playlist=${reel.youtubeKey}&rel=0&modestbranding=1`}
                    title={reel.title}
                    className="absolute inset-0 h-full w-full bg-black"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <>
                    <img
                      src={reel.posterUrl}
                      alt={reel.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/30 to-obsidian-950/45" />

                    {/* Center Play Trigger */}
                    <button
                      type="button"
                      onClick={() => setPlayingId(reel.id)}
                      aria-label={`Play teaser for ${reel.title}`}
                      className="group absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-md transition hover:scale-110 hover:border-red-500 hover:bg-red-600 hover:text-white hover:shadow-glow-red"
                    >
                      <Play className="h-9 w-9 fill-current ml-1" />
                    </button>
                  </>
                )}

                {/* Top pill bar */}
                <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-red-300 backdrop-blur-md">
                    Reel · {reel.duration}
                  </span>
                  {isPlaying && (
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      aria-label={muted ? 'Unmute' : 'Mute'}
                      className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md"
                    >
                      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                  )}
                </div>

                {/* Right-hand engagement rail */}
                <div className="absolute bottom-24 right-3.5 z-30 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    aria-label={liked ? `Unlike ${reel.title}` : `Like ${reel.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(reel.id);
                    }}
                    className="flex flex-col items-center gap-1 text-white"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition ${
                        liked
                          ? 'animate-heart-pop border-rose-400/60 bg-rose-500/30 text-rose-400'
                          : 'border-white/20 bg-black/50 hover:bg-black/75'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
                    </span>
                    <span className="text-[11px] font-semibold">
                      {formatCompactNumber(reel.initialLikes + (liked ? 1 : 0))}
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Open comments for ${reel.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenCommentsFor(reel);
                    }}
                    className="flex flex-col items-center gap-1 text-white"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 backdrop-blur-md transition hover:border-red-500/55 hover:bg-black/75">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-semibold">{totalComments}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSave(reel)}
                    className="flex flex-col items-center gap-1 text-white"
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition ${
                        saved
                          ? 'border-red-500/65 bg-red-600/25 text-red-300'
                          : 'border-white/20 bg-black/50 hover:bg-black/75'
                      }`}
                    >
                      {saved ? <Check className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
                    </span>
                    <span className="text-[11px] font-semibold">{saved ? 'Saved' : 'List'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(reel)}
                    className="flex flex-col items-center gap-1 text-white"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 backdrop-blur-md transition hover:border-red-500/55 hover:bg-black/75">
                      <Share2 className="h-5 w-5" />
                    </span>
                    <span className="text-[11px] font-semibold">
                      {formatCompactNumber(reel.shares)}
                    </span>
                  </button>
                </div>

                {/* Bottom info overlay (hidden while video iframe is playing so controls stay clickable) */}
                {!isPlaying && (
                  <div className="relative z-10 w-full p-5 pr-20">
                    <div className="flex items-center gap-2 text-xs text-slate-200">
                      <span className="font-semibold text-red-300">{reel.handle}</span>
                      <span>•</span>
                      <span>{reel.year}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                        <Star className="h-3 w-3 fill-current" /> {reel.rating.toFixed(1)}
                      </span>
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-white drop-shadow">
                      {reel.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-200 sm:text-sm">
                      {reel.caption}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {reel.tags.map((tag) => (
                        <span key={tag} className="text-[11px] font-medium text-red-300/90">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPlayingId(reel.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-glow-red transition hover:bg-red-500"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" /> Watch Teaser
                      </button>
                      <Link
                        href={`/movie/${reel.movieId}?type=${reel.media_type}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/50 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/15"
                      >
                        Full Details <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                )}

                {isPlaying && (
                  <button
                    type="button"
                    onClick={() => setPlayingId(null)}
                    className="absolute bottom-4 left-4 z-20 rounded-lg border border-white/20 bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-black"
                  >
                    Exit Preview
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Comments Drawer */}
      {openCommentsFor && (
        <div
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/65 backdrop-blur-sm sm:items-center"
          onClick={() => setOpenCommentsFor(null)}
        >
          <div
            className="flex max-h-[75vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-white/15 bg-obsidian-900 shadow-2xl sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Comments · {openCommentsFor.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {getCommentsFor(openCommentsFor).length} cinephile thoughts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenCommentsFor(null)}
                aria-label="Close comments"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {getCommentsFor(openCommentsFor).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-white/10 bg-obsidian-850 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-red-300">{c.author}</span>
                    <span className="text-slate-500">{c.createdAt}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-200">{c.text}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddComment}
              className="flex items-center gap-2 border-t border-white/10 bg-obsidian-950 p-3"
            >
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Drop your take on this scene..."
                className="flex-1 rounded-xl border border-white/15 bg-obsidian-850 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-red-500/65"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                aria-label="Post comment"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white transition hover:bg-red-500 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
