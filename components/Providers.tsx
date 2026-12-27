'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { MediaItem, MediaType } from '@/lib/tmdb';
import {
  CustomBanner,
  DEFAULT_CUSTOM_BANNERS,
  PinnedMovie,
  safeReadStorage,
  safeWriteStorage,
  STORAGE_KEYS,
  WatchlistEntry,
} from '@/lib/store';
import VideoPlayerModal from './VideoPlayerModal';
import DownloadModal from './DownloadModal';
import { CheckCircle2, Info, Sparkles } from 'lucide-react';

export interface PlayerRequest {
  title: string;
  mediaId?: number;
  mediaType?: MediaType;
  youtubeKey?: string | null;
  streamUrl?: string | null;
  backdropUrl?: string | null;
  mode?: 'trailer' | 'stream';
}

interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'accent';
}

interface AppContextValue {
  hydrated: boolean;
  // Watchlist
  watchlist: WatchlistEntry[];
  addToWatchlist: (item: MediaItem) => void;
  removeFromWatchlist: (id: number, mediaType?: MediaType) => void;
  toggleWatchlist: (item: MediaItem) => void;
  toggleWatched: (id: number, mediaType?: MediaType) => void;
  isInWatchlist: (id: number, mediaType?: MediaType) => boolean;
  isWatched: (id: number, mediaType?: MediaType) => boolean;
  // Admin custom banners
  customBanners: CustomBanner[];
  addCustomBanner: (banner: Omit<CustomBanner, 'id' | 'createdAt'>) => void;
  toggleBannerActive: (id: string) => void;
  removeCustomBanner: (id: string) => void;
  // Admin pinned movies
  pinnedMovies: PinnedMovie[];
  pinMovie: (item: MediaItem) => void;
  unpinMovie: (id: number, mediaType?: MediaType) => void;
  isPinned: (id: number, mediaType?: MediaType) => boolean;
  // Modals
  openPlayer: (req: PlayerRequest) => void;
  closePlayer: () => void;
  openDownloadModal: () => void;
  closeDownloadModal: () => void;
  // Toast
  showToast: (message: string, tone?: ToastItem['tone']) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [customBanners, setCustomBanners] = useState<CustomBanner[]>(DEFAULT_CUSTOM_BANNERS);
  const [pinnedMovies, setPinnedMovies] = useState<PinnedMovie[]>([]);
  const [playerReq, setPlayerReq] = useState<PlayerRequest | null>(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    setWatchlist(safeReadStorage<WatchlistEntry[]>(STORAGE_KEYS.watchlist, []));
    setCustomBanners(
      safeReadStorage<CustomBanner[]>(STORAGE_KEYS.banners, DEFAULT_CUSTOM_BANNERS)
    );
    setPinnedMovies(safeReadStorage<PinnedMovie[]>(STORAGE_KEYS.pinned, []));
    setHydrated(true);
  }, []);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const persistWatchlist = useCallback((next: WatchlistEntry[]) => {
    setWatchlist(next);
    safeWriteStorage(STORAGE_KEYS.watchlist, next);
  }, []);

  const isInWatchlist = useCallback(
    (id: number, mediaType?: MediaType) =>
      watchlist.some((w) => w.id === id && (!mediaType || w.media_type === mediaType)),
    [watchlist]
  );

  const isWatched = useCallback(
    (id: number, mediaType?: MediaType) =>
      watchlist.some(
        (w) => w.id === id && (!mediaType || w.media_type === mediaType) && w.watched
      ),
    [watchlist]
  );

  const addToWatchlist = useCallback(
    (item: MediaItem) => {
      setWatchlist((prev) => {
        if (prev.some((w) => w.id === item.id && w.media_type === item.media_type)) {
          return prev;
        }
        const entry: WatchlistEntry = {
          ...item,
          addedAt: new Date().toISOString(),
          watched: false,
        };
        const next = [entry, ...prev];
        safeWriteStorage(STORAGE_KEYS.watchlist, next);
        return next;
      });
      showToast(`Added "${item.title}" to My List`, 'success');
    },
    [showToast]
  );

  const removeFromWatchlist = useCallback(
    (id: number, mediaType?: MediaType) => {
      const target = watchlist.find(
        (w) => w.id === id && (!mediaType || w.media_type === mediaType)
      );
      const next = watchlist.filter(
        (w) => !(w.id === id && (!mediaType || w.media_type === mediaType))
      );
      persistWatchlist(next);
      if (target) {
        showToast(`Removed "${target.title}" from My List`, 'info');
      }
    },
    [persistWatchlist, showToast, watchlist]
  );

  const toggleWatchlist = useCallback(
    (item: MediaItem) => {
      if (isInWatchlist(item.id, item.media_type)) {
        removeFromWatchlist(item.id, item.media_type);
      } else {
        addToWatchlist(item);
      }
    },
    [addToWatchlist, isInWatchlist, removeFromWatchlist]
  );

  const toggleWatched = useCallback(
    (id: number, mediaType?: MediaType) => {
      let nowWatched = false;
      const next = watchlist.map((w) => {
        if (w.id === id && (!mediaType || w.media_type === mediaType)) {
          nowWatched = !w.watched;
          return { ...w, watched: nowWatched };
        }
        return w;
      });
      persistWatchlist(next);
      showToast(nowWatched ? 'Marked as watched' : 'Moved back to unwatched', 'accent');
    },
    [persistWatchlist, showToast, watchlist]
  );

  // Admin banners
  const addCustomBanner = useCallback(
    (banner: Omit<CustomBanner, 'id' | 'createdAt'>) => {
      const newBanner: CustomBanner = {
        ...banner,
        id: `banner-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setCustomBanners((prev) => {
        const next = [newBanner, ...prev];
        safeWriteStorage(STORAGE_KEYS.banners, next);
        return next;
      });
      showToast(`Banner "${banner.title}" published`, 'success');
    },
    [showToast]
  );

  const toggleBannerActive = useCallback((id: string) => {
    setCustomBanners((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b));
      safeWriteStorage(STORAGE_KEYS.banners, next);
      return next;
    });
  }, []);

  const removeCustomBanner = useCallback(
    (id: string) => {
      setCustomBanners((prev) => {
        const next = prev.filter((b) => b.id !== id);
        safeWriteStorage(STORAGE_KEYS.banners, next);
        return next;
      });
      showToast('Custom banner deleted', 'info');
    },
    [showToast]
  );

  // Pinned movies
  const isPinned = useCallback(
    (id: number, mediaType?: MediaType) =>
      pinnedMovies.some((p) => p.id === id && (!mediaType || p.media_type === mediaType)),
    [pinnedMovies]
  );

  const pinMovie = useCallback(
    (item: MediaItem) => {
      setPinnedMovies((prev) => {
        if (prev.some((p) => p.id === item.id && p.media_type === item.media_type)) {
          return prev;
        }
        const entry: PinnedMovie = {
          id: item.id,
          media_type: item.media_type,
          title: item.title,
          poster_path: item.poster_path,
          backdrop_path: item.backdrop_path,
          vote_average: item.vote_average,
          release_date: item.release_date,
          overview: item.overview,
          genre_ids: item.genre_ids,
          pinnedAt: new Date().toISOString(),
        };
        const next = [entry, ...prev];
        safeWriteStorage(STORAGE_KEYS.pinned, next);
        return next;
      });
      showToast(`Pinned "${item.title}" to Featured`, 'accent');
    },
    [showToast]
  );

  const unpinMovie = useCallback(
    (id: number, mediaType?: MediaType) => {
      setPinnedMovies((prev) => {
        const next = prev.filter(
          (p) => !(p.id === id && (!mediaType || p.media_type === mediaType))
        );
        safeWriteStorage(STORAGE_KEYS.pinned, next);
        return next;
      });
      showToast('Removed from Featured pins', 'info');
    },
    [showToast]
  );

  const openPlayer = useCallback((req: PlayerRequest) => {
    setPlayerReq(req);
  }, []);

  const closePlayer = useCallback(() => {
    setPlayerReq(null);
  }, []);

  const openDownloadModal = useCallback(() => setDownloadOpen(true), []);
  const closeDownloadModal = useCallback(() => setDownloadOpen(false), []);

  return (
    <AppContext.Provider
      value={{
        hydrated,
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        toggleWatchlist,
        toggleWatched,
        isInWatchlist,
        isWatched,
        customBanners,
        addCustomBanner,
        toggleBannerActive,
        removeCustomBanner,
        pinnedMovies,
        pinMovie,
        unpinMovie,
        isPinned,
        openPlayer,
        closePlayer,
        openDownloadModal,
        closeDownloadModal,
        showToast,
      }}
    >
      {children}

      {playerReq && <VideoPlayerModal request={playerReq} onClose={closePlayer} />}
      {downloadOpen && <DownloadModal onClose={closeDownloadModal} />}

      {/* Global Toast Stack */}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[90] flex flex-col gap-2.5">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="glass-panel animate-fade-in flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-2xl"
          >
            {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {toast.tone === 'accent' && <Sparkles className="h-4 w-4 text-red-500" />}
            {toast.tone === 'info' && <Info className="h-4 w-4 text-slate-300" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside Providers');
  }
  return ctx;
}
