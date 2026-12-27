'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Film,
  Link2,
  Loader2,
  Play,
  Tv,
  X,
} from 'lucide-react';
import { FALLBACK_TRAILERS, TMDB_API_KEY, TMDB_BASE_URL, VideoResult } from '@/lib/tmdb';
import type { PlayerRequest } from './Providers';

function extractYouTubeId(url: string): string | null {
  try {
    const trimmed = url.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('youtu.be')) {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.searchParams.get('v')) return parsed.searchParams.get('v');
      const parts = parsed.pathname.split('/');
      const embedIdx = parts.indexOf('embed');
      if (embedIdx !== -1 && parts[embedIdx + 1]) return parts[embedIdx + 1];
      const shortsIdx = parts.indexOf('shorts');
      if (shortsIdx !== -1 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];
    }
  } catch {
    return null;
  }
  return null;
}

export default function VideoPlayerModal({
  request,
  onClose,
}: {
  request: PlayerRequest;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'trailer' | 'stream'>(
    request.streamUrl ? 'stream' : request.mode || 'trailer'
  );
  const [youtubeKey, setYoutubeKey] = useState<string | null>(request.youtubeKey || null);
  const [loading, setLoading] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState(request.streamUrl || '');
  const [appliedStreamUrl, setAppliedStreamUrl] = useState(request.streamUrl || '');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    if (request.youtubeKey || !request.mediaId) return;
    let cancelled = false;
    setLoading(true);
    const mediaType = request.mediaType || 'movie';
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);

    fetch(
      `${TMDB_BASE_URL}/${mediaType}/${request.mediaId}/videos?api_key=${TMDB_API_KEY}&language=en-US`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { results?: VideoResult[] } | null) => {
        if (cancelled) return;
        const yt = (data?.results || []).filter((v) => v.site === 'YouTube');
        const best =
          yt.find((v) => v.type === 'Trailer' && v.official) ||
          yt.find((v) => v.type === 'Trailer') ||
          yt.find((v) => v.type === 'Teaser') ||
          yt[0];
        const fallbackKey = request.mediaId ? FALLBACK_TRAILERS[request.mediaId]?.key : null;
        setYoutubeKey(best ? best.key : fallbackKey || null);
      })
      .catch(() => {
        if (!cancelled) {
          const fallbackKey = request.mediaId ? FALLBACK_TRAILERS[request.mediaId]?.key : null;
          setYoutubeKey(fallbackKey || null);
        }
      })
      .finally(() => {
        window.clearTimeout(timer);
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [request.mediaId, request.mediaType, request.youtubeKey]);

  const parsedCustom = useMemo(() => {
    const url = appliedStreamUrl.trim();
    if (!url) return null;
    const ytId = extractYouTubeId(url);
    if (ytId) return { kind: 'youtube' as const, src: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1` };
    if (/\.(mp4|webm|ogg|m3u8)(\?.*)?$/i.test(url)) {
      return { kind: 'video' as const, src: url };
    }
    return { kind: 'iframe' as const, src: url };
  }, [appliedStreamUrl]);

  const handleApplyStream = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedStreamUrl(customUrlInput.trim());
    setActiveTab('stream');
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Player for ${request.title}`}
    >
      <div
        className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-obsidian-900 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-obsidian-950/90 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600/25 to-rose-900/25 border border-white/10">
              {request.mediaType === 'tv' ? (
                <Tv className="h-4 w-4 text-red-500" />
              ) : (
                <Film className="h-4 w-4 text-red-500" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-semibold text-white sm:text-lg">
                {request.title}
              </h3>
              <p className="text-xs text-slate-400">
                {activeTab === 'trailer' ? 'Official HD Trailer' : 'Custom Stream Player'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('trailer')}
                className={`rounded-md px-3 py-1.5 font-medium transition ${
                  activeTab === 'trailer'
                    ? 'bg-red-600 text-white shadow-glow-red'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Trailer
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('stream')}
                className={`rounded-md px-3 py-1.5 font-medium transition ${
                  activeTab === 'stream'
                    ? 'bg-red-600 text-white shadow-glow-red'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Custom URL
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close player"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-red-500/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Video viewport */}
        <div className="relative aspect-video w-full bg-black">
          {activeTab === 'trailer' ? (
            loading ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-300">
                <Loader2 className="h-8 w-8 animate-spin text-red-500" />
                <span className="text-sm">Loading official trailer from TMDB...</span>
              </div>
            ) : youtubeKey ? (
              <iframe
                key={youtubeKey}
                className="h-full w-full"
                src={`https://www.youtube.com/embed/${youtubeKey}?autoplay=1&rel=0&modestbranding=1`}
                title={`${request.title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center">
                {request.backdropUrl && (
                  <img
                    src={request.backdropUrl}
                    alt={request.title}
                    className="absolute inset-0 h-full w-full object-cover opacity-25 blur-sm"
                  />
                )}
                <div className="relative z-10 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-white/10 bg-obsidian-950/85 p-6 backdrop-blur-md">
                  <AlertCircle className="h-9 w-9 text-amber-400" />
                  <h4 className="font-display text-lg font-semibold text-white">
                    No official trailer available
                  </h4>
                  <p className="text-sm text-slate-300">
                    TMDB does not have a playable YouTube trailer for this title yet. Switch to{' '}
                    <span className="text-red-500">Custom URL</span> to load your own stream link.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('stream')}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                    >
                      <Play className="h-4 w-4 fill-current" /> Load Custom Stream
                    </button>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${request.title} official trailer`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                    >
                      Search YouTube <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            )
          ) : parsedCustom ? (
            parsedCustom.kind === 'video' ? (
              <video
                key={parsedCustom.src}
                src={parsedCustom.src}
                controls
                autoPlay
                className="h-full w-full bg-black"
              />
            ) : (
              <iframe
                key={parsedCustom.src}
                src={parsedCustom.src}
                title={`${request.title} Stream`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            )
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-slate-300">
              <Link2 className="h-10 w-10 text-red-500" />
              <h4 className="font-display text-lg font-semibold text-white">
                Play a custom stream or YouTube URL
              </h4>
              <p className="max-w-md text-sm text-slate-400">
                Paste any direct MP4/WebM URL, YouTube trailer link, or embeddable stream URL below
                to launch it inside MovieVault&apos;s theater player.
              </p>
            </div>
          )}
        </div>

        {/* Custom stream URL bar */}
        <form
          onSubmit={handleApplyStream}
          className="flex flex-col gap-2 border-t border-white/10 bg-obsidian-950/95 px-4 py-3 sm:flex-row sm:items-center sm:px-6"
        >
          <div className="relative flex-1">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="Paste custom video URL (MP4, WebM, YouTube link, or embed URL)..."
              className="w-full rounded-lg border border-white/10 bg-obsidian-850 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-red-500/70"
            />
          </div>
          <button
            type="submit"
            disabled={!customUrlInput.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Play URL
          </button>
        </form>
      </div>
    </div>
  );
}
