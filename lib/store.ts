import { MediaItem, MediaType } from './tmdb';

export interface WatchlistEntry extends MediaItem {
  addedAt: string;
  watched: boolean;
}

export interface CustomBanner {
  id: string;
  title: string;
  subtitle: string;
  backdropUrl: string;
  ctaLabel: string;
  ctaHref: string;
  trailerUrl?: string;
  genres: string[];
  badge: string;
  active: boolean;
  createdAt: string;
}

export interface PinnedMovie {
  id: number;
  media_type: MediaType;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  overview: string;
  genre_ids: number[];
  pinnedAt: string;
}

export interface ReelComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export const STORAGE_KEYS = {
  watchlist: 'movievault_watchlist_v1',
  banners: 'movievault_admin_banners_v1',
  pinned: 'movievault_admin_pinned_v1',
  reelLikes: 'movievault_reel_likes_v1',
  reelComments: 'movievault_reel_comments_v1',
};

export const DEFAULT_CUSTOM_BANNERS: CustomBanner[] = [
  {
    id: 'banner-vault-spotlight',
    title: 'MovieVault Director’s Cut Collection',
    subtitle:
      'Immerse yourself in 4K HDR masterworks, festival winners, and pulse-pounding sci-fi epics curated weekly for true cinephiles.',
    backdropUrl: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    ctaLabel: 'Explore Collection',
    ctaHref: '/explore?genre=scifi',
    trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    genres: ['Sci-Fi', '4K HDR', 'Editor’s Pick'],
    badge: 'FEATURED PREMIERE',
    active: false,
    createdAt: '2026-12-01T10:00:00.000Z',
  },
];

export function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}
