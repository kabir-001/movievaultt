export type MediaType = 'movie' | 'tv';

export interface MediaItem {
  id: number;
  media_type: MediaType;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids: number[];
  original_language?: string;
  adult?: boolean;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface VideoResult {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
  published_at: string;
}

export interface MediaDetails extends MediaItem {
  tagline: string;
  runtime: number | null;
  number_of_seasons?: number;
  number_of_episodes?: number;
  status: string;
  genres: Genre[];
  cast: CastMember[];
  crew: CrewMember[];
  videos: VideoResult[];
  similar: MediaItem[];
  recommendations: MediaItem[];
  homepage?: string | null;
  budget?: number;
  revenue?: number;
  production_companies?: { id: number; name: string; logo_path: string | null }[];
}

export const TMDB_API_KEY =
  process.env.NEXT_PUBLIC_TMDB_API_KEY || '8f0798214e60a8cd6f6e04266e6e05f5';
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const MOVIE_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics',
};

export const FILTER_GENRES: { id: string; label: string; movieId: number; tvId: number }[] = [
  { id: 'all', label: 'All Genres', movieId: 0, tvId: 0 },
  { id: 'action', label: 'Action', movieId: 28, tvId: 10759 },
  { id: 'comedy', label: 'Comedy', movieId: 35, tvId: 35 },
  { id: 'drama', label: 'Drama', movieId: 18, tvId: 18 },
  { id: 'scifi', label: 'Sci-Fi', movieId: 878, tvId: 10765 },
  { id: 'horror', label: 'Horror', movieId: 27, tvId: 9648 },
  { id: 'animation', label: 'Animation', movieId: 16, tvId: 16 },
  { id: 'thriller', label: 'Thriller', movieId: 53, tvId: 80 },
];

export function getImageUrl(
  path: string | null | undefined,
  size: 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'
): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getYear(dateStr?: string): string {
  if (!dateStr) return '—';
  const match = dateStr.match(/^\d{4}/);
  return match ? match[0] : '—';
}

export function formatRuntime(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function getGenreNames(genreIds: number[] = [], limit = 3): string[] {
  return genreIds
    .map((id) => MOVIE_GENRES[id])
    .filter((name): name is string => Boolean(name))
    .slice(0, limit);
}

// Normalize raw TMDB movie or TV objects into MediaItem
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeMedia(raw: any, forcedType?: MediaType): MediaItem {
  const media_type: MediaType =
    forcedType || (raw.media_type === 'tv' || (!raw.title && raw.name) ? 'tv' : 'movie');
  return {
    id: Number(raw.id),
    media_type,
    title: raw.title || raw.name || 'Untitled',
    original_title: raw.original_title || raw.original_name || undefined,
    overview:
      raw.overview ||
      'An acclaimed cinematic experience now available to discover and stream on MovieVault.',
    poster_path: raw.poster_path ?? null,
    backdrop_path: raw.backdrop_path ?? null,
    release_date: raw.release_date || raw.first_air_date || '',
    vote_average: typeof raw.vote_average === 'number' ? raw.vote_average : 0,
    vote_count: typeof raw.vote_count === 'number' ? raw.vote_count : 0,
    popularity: typeof raw.popularity === 'number' ? raw.popularity : 0,
    genre_ids: Array.isArray(raw.genre_ids)
      ? raw.genre_ids
      : Array.isArray(raw.genres)
        ? raw.genres.map((g: Genre) => g.id)
        : [],
    original_language: raw.original_language,
    adult: raw.adult,
  };
}

// Curated fallback catalog if TMDB API is unreachable or rate-limited
export const FALLBACK_MOVIES: MediaItem[] = [
  {
    id: 693134,
    media_type: 'movie',
    title: 'Dune: Part Two',
    overview:
      'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.',
    poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdrop_path: '/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    release_date: '2024-02-27',
    vote_average: 8.2,
    vote_count: 5400,
    popularity: 920,
    genre_ids: [878, 12],
  },
  {
    id: 157336,
    media_type: 'movie',
    title: 'Interstellar',
    overview:
      'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    release_date: '2014-11-05',
    vote_average: 8.4,
    vote_count: 35600,
    popularity: 840,
    genre_ids: [12, 18, 878],
  },
  {
    id: 872585,
    media_type: 'movie',
    title: 'Oppenheimer',
    overview:
      'The story of J. Robert Oppenheimer’s role in the development of the atomic bomb during World War II and the profound moral reckoning that followed.',
    poster_path: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdrop_path: '/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    release_date: '2023-07-19',
    vote_average: 8.1,
    vote_count: 9300,
    popularity: 790,
    genre_ids: [18, 36],
  },
  {
    id: 569094,
    media_type: 'movie',
    title: 'Spider-Man: Across the Spider-Verse',
    overview:
      'After reuniting with Gwen Stacy, Brooklyn’s full-time, friendly neighborhood Spider-Man is catapulted across the Multiverse, where he encounters the Spider Society.',
    poster_path: '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    backdrop_path: '/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
    release_date: '2023-05-31',
    vote_average: 8.3,
    vote_count: 6800,
    popularity: 760,
    genre_ids: [16, 28, 12],
  },
  {
    id: 335984,
    media_type: 'movie',
    title: 'Blade Runner 2049',
    overview:
      'Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what’s left of society into chaos.',
    poster_path: '/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    backdrop_path: '/ilRyazdMJwN05exqhwK4tMKBYZs.jpg',
    release_date: '2017-10-04',
    vote_average: 7.6,
    vote_count: 13500,
    popularity: 620,
    genre_ids: [878, 18],
  },
  {
    id: 155,
    media_type: 'movie',
    title: 'The Dark Knight',
    overview:
      'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.',
    poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop_path: '/dqK9Hag1054tghRQSqLSfrkvQnA.jpg',
    release_date: '2008-07-16',
    vote_average: 8.5,
    vote_count: 32900,
    popularity: 710,
    genre_ids: [18, 28, 80, 53],
  },
  {
    id: 27205,
    media_type: 'movie',
    title: 'Inception',
    overview:
      'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered to be impossible.',
    poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdrop_path: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    release_date: '2010-07-15',
    vote_average: 8.4,
    vote_count: 36500,
    popularity: 680,
    genre_ids: [28, 878, 12],
  },
  {
    id: 414906,
    media_type: 'movie',
    title: 'The Batman',
    overview:
      'In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.',
    poster_path: '/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    backdrop_path: '/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
    release_date: '2022-03-01',
    vote_average: 7.7,
    vote_count: 10200,
    popularity: 590,
    genre_ids: [80, 9648, 53],
  },
];

export const FALLBACK_TV: MediaItem[] = [
  {
    id: 1396,
    media_type: 'tv',
    title: 'Breaking Bad',
    overview:
      'Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and given a prognosis of only two years left to live. He becomes filled with a sense of fearlessness and an unrelenting desire to secure his family’s financial future.',
    poster_path: '/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg',
    backdrop_path: '/gc8PfyTqzqltKPW3X0cIVUGmagz.jpg',
    release_date: '2008-01-20',
    vote_average: 8.9,
    vote_count: 14200,
    popularity: 850,
    genre_ids: [18, 80],
  },
  {
    id: 95396,
    media_type: 'tv',
    title: 'Severance',
    overview:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.',
    poster_path: '/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
    backdrop_path: '/ixgFmf1X59PUasa2yHAUDZ0a7jM.jpg',
    release_date: '2022-02-17',
    vote_average: 8.4,
    vote_count: 1600,
    popularity: 710,
    genre_ids: [18, 9648, 10765],
  },
  {
    id: 100088,
    media_type: 'tv',
    title: 'The Last of Us',
    overview:
      'Twenty years after modern civilization has been destroyed, Joel, a hardened survivor, is hired to smuggle Ellie, a 14-year-old girl, out of an oppressive quarantine zone.',
    poster_path: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
    backdrop_path: '/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg',
    release_date: '2023-01-15',
    vote_average: 8.6,
    vote_count: 5100,
    popularity: 780,
    genre_ids: [18],
  },
  {
    id: 94605,
    media_type: 'tv',
    title: 'Arcane',
    overview:
      'Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war between magic technologies and clashing convictions.',
    poster_path: '/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg',
    backdrop_path: '/q8eejQcg1bAqImEV8jh8RtBD4uH.jpg',
    release_date: '2021-11-06',
    vote_average: 8.8,
    vote_count: 4200,
    popularity: 740,
    genre_ids: [16, 10765, 18, 10759],
  },
  {
    id: 66732,
    media_type: 'tv',
    title: 'Stranger Things',
    overview:
      'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.',
    poster_path: '/uOOtwVbSr4QDjAGIifLDwpb2Pdl.jpg',
    backdrop_path: '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg',
    release_date: '2016-07-15',
    vote_average: 8.6,
    vote_count: 17500,
    popularity: 690,
    genre_ids: [18, 10765, 9648],
  },
  {
    id: 1399,
    media_type: 'tv',
    title: 'Game of Thrones',
    overview:
      'Seven noble families fight for control of the mythical land of Westeros. Friction between the houses leads to full-scale war.',
    poster_path: '/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    backdrop_path: '/zZqpAXxVSBtxV9qPBcscfXBcL2w.jpg',
    release_date: '2011-04-17',
    vote_average: 8.5,
    vote_count: 23900,
    popularity: 660,
    genre_ids: [10765, 18, 10759],
  },
];

export const FALLBACK_TRAILERS: Record<number, { key: string; name: string; type: string }> = {
  693134: { key: 'Way9Dexny3w', name: 'Dune: Part Two | Official Trailer', type: 'Trailer' },
  157336: { key: 'zSWdZVtXT7E', name: 'Interstellar | Official Trailer', type: 'Trailer' },
  872585: { key: 'uYPbbksJxIg', name: 'Oppenheimer | Official Trailer', type: 'Trailer' },
  569094: { key: 'cqGjhVJWtEg', name: 'Across the Spider-Verse | Official Trailer', type: 'Trailer' },
  335984: { key: 'gCcx85zbxz4', name: 'Blade Runner 2049 | Official Trailer', type: 'Trailer' },
  155: { key: 'EXeTwQWrcwY', name: 'The Dark Knight | Official Trailer', type: 'Trailer' },
  27205: { key: 'YoHD9XEInc0', name: 'Inception | Official Trailer', type: 'Trailer' },
  414906: { key: 'mqqft2x_Aa4', name: 'The Batman | Official Trailer', type: 'Trailer' },
  1396: { key: 'HhesaQXLuRY', name: 'Breaking Bad | Series Trailer', type: 'Trailer' },
  95396: { key: 'xEQP4VVuyrY', name: 'Severance | Official Trailer', type: 'Trailer' },
  100088: { key: 'uLtkt8BonwM', name: 'The Last of Us | Official Trailer', type: 'Trailer' },
  94605: { key: 'fXmAurh012s', name: 'Arcane | Official Trailer', type: 'Trailer' },
  66732: { key: 'b9EkMc79ZSU', name: 'Stranger Things | Official Trailer', type: 'Trailer' },
  1399: { key: 'KPLWWIOCOOQ', name: 'Game of Thrones | Official Trailer', type: 'Trailer' },
};

async function fetchTMDB<T>(
  endpoint: string,
  params: Record<string, string | number> = {},
  revalidate = 1800,
  timeoutMs = 5000
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.set('api_key', TMDB_API_KEY);
    url.searchParams.set('language', 'en-US');
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, String(v));
    }

    const res = await fetch(url.toString(), {
      next: { revalidate },
      signal: controller.signal,
    });

    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getTrending(timeWindow: 'day' | 'week' = 'day'): Promise<MediaItem[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await fetchTMDB<{ results: any[] }>(`/trending/all/${timeWindow}`);
  if (!data?.results?.length) return FALLBACK_MOVIES;
  return data.results
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .filter((item) => item.poster_path || item.backdrop_path)
    .map((item) => normalizeMedia(item));
}

export async function getPopularMovies(page = 1): Promise<MediaItem[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await fetchTMDB<{ results: any[] }>('/movie/popular', { page });
  if (!data?.results?.length) return FALLBACK_MOVIES;
  return data.results.map((item) => normalizeMedia(item, 'movie'));
}

export async function getTopRatedTV(page = 1): Promise<MediaItem[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await fetchTMDB<{ results: any[] }>('/tv/top_rated', { page });
  if (!data?.results?.length) return FALLBACK_TV;
  return data.results.map((item) => normalizeMedia(item, 'tv'));
}

export async function getActionSciFiHits(): Promise<MediaItem[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await fetchTMDB<{ results: any[] }>('/discover/movie', {
    with_genres: '28,878',
    sort_by: 'popularity.desc',
    'vote_count.gte': 300,
    page: 1,
  });
  if (!data?.results?.length) {
    return FALLBACK_MOVIES.filter((m) => m.genre_ids.includes(28) || m.genre_ids.includes(878));
  }
  return data.results.map((item) => normalizeMedia(item, 'movie'));
}

export async function discoverMedia(options: {
  mediaType: 'all' | 'movie' | 'tv';
  genreKey?: string;
  page?: number;
  sortBy?: string;
}): Promise<{ results: MediaItem[]; totalPages: number }> {
  const { mediaType, genreKey = 'all', page = 1, sortBy = 'popularity.desc' } = options;
  const genreDef = FILTER_GENRES.find((g) => g.id === genreKey);

  if (mediaType === 'all') {
    const movieParams: Record<string, string | number> = {
      sort_by: sortBy,
      page,
      'vote_count.gte': 100,
    };
    const tvParams: Record<string, string | number> = {
      sort_by: sortBy,
      page,
      'vote_count.gte': 50,
    };
    if (genreDef && genreDef.movieId) movieParams.with_genres = genreDef.movieId;
    if (genreDef && genreDef.tvId) tvParams.with_genres = genreDef.tvId;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [mRes, tRes] = await Promise.all([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fetchTMDB<{ results: any[]; total_pages: number }>('/discover/movie', movieParams, 600),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fetchTMDB<{ results: any[]; total_pages: number }>('/discover/tv', tvParams, 600),
    ]);

    const movies = (mRes?.results || []).map((x) => normalizeMedia(x, 'movie'));
    const tvShows = (tRes?.results || []).map((x) => normalizeMedia(x, 'tv'));

    if (!movies.length && !tvShows.length) {
      let fallback = [...FALLBACK_MOVIES, ...FALLBACK_TV];
      if (genreDef && (genreDef.movieId || genreDef.tvId)) {
        fallback = fallback.filter(
          (item) =>
            item.genre_ids.includes(genreDef.movieId) || item.genre_ids.includes(genreDef.tvId)
        );
      }
      if (sortBy === 'vote_average.desc') {
        fallback.sort((a, b) => b.vote_average - a.vote_average);
      } else if (sortBy === 'primary_release_date.desc') {
        fallback.sort((a, b) => b.release_date.localeCompare(a.release_date));
      }
      return { results: fallback, totalPages: 1 };
    }

    const merged = [...movies, ...tvShows].sort((a, b) => b.popularity - a.popularity);
    return {
      results: merged,
      totalPages: Math.min(Math.max(mRes?.total_pages || 1, tRes?.total_pages || 1), 20),
    };
  }

  const endpoint = mediaType === 'tv' ? '/discover/tv' : '/discover/movie';
  const params: Record<string, string | number> = {
    sort_by: sortBy,
    page,
    'vote_count.gte': mediaType === 'tv' ? 50 : 100,
  };
  if (genreDef) {
    const gId = mediaType === 'tv' ? genreDef.tvId : genreDef.movieId;
    if (gId) params.with_genres = gId;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await fetchTMDB<{ results: any[]; total_pages: number }>(endpoint, params, 600);
  if (!res?.results?.length) {
    let base = mediaType === 'tv' ? [...FALLBACK_TV] : [...FALLBACK_MOVIES];
    if (genreDef) {
      const gId = mediaType === 'tv' ? genreDef.tvId : genreDef.movieId;
      if (gId) base = base.filter((item) => item.genre_ids.includes(gId));
    }
    if (sortBy === 'vote_average.desc') {
      base.sort((a, b) => b.vote_average - a.vote_average);
    } else if (sortBy === 'primary_release_date.desc') {
      base.sort((a, b) => b.release_date.localeCompare(a.release_date));
    }
    return { results: base, totalPages: 1 };
  }
  return {
    results: res.results.map((x) => normalizeMedia(x, mediaType)),
    totalPages: Math.min(res.total_pages || 1, 20),
  };
}

export async function searchMedia(
  query: string,
  mediaType: 'all' | 'movie' | 'tv' = 'all',
  page = 1
): Promise<{ results: MediaItem[]; totalPages: number }> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], totalPages: 0 };

  const endpoint =
    mediaType === 'movie'
      ? '/search/movie'
      : mediaType === 'tv'
        ? '/search/tv'
        : '/search/multi';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await fetchTMDB<{ results: any[]; total_pages: number }>(
    endpoint,
    { query: trimmed, page, include_adult: 'false' },
    0
  );

  if (!res?.results) {
    const q = trimmed.toLowerCase();
    const local = [...FALLBACK_MOVIES, ...FALLBACK_TV].filter(
      (item) =>
        item.title.toLowerCase().includes(q) &&
        (mediaType === 'all' || item.media_type === mediaType)
    );
    return { results: local, totalPages: 1 };
  }

  const normalized = res.results
    .filter((item) => {
      if (mediaType === 'all') {
        return item.media_type === 'movie' || item.media_type === 'tv';
      }
      return true;
    })
    .map((item) => normalizeMedia(item, mediaType === 'all' ? undefined : mediaType));

  return {
    results: normalized,
    totalPages: Math.min(res.total_pages || 1, 20),
  };
}

export async function getMediaDetails(
  id: number | string,
  preferredType?: MediaType
): Promise<MediaDetails | null> {
  const typesToTry: MediaType[] = preferredType
    ? [preferredType, preferredType === 'movie' ? 'tv' : 'movie']
    : ['movie', 'tv'];

  for (const type of typesToTry) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = await fetchTMDB<any>(
      `/${type}/${id}`,
      { append_to_response: 'credits,videos,similar,recommendations' },
      1800
    );
    if (raw && raw.id) {
      const base = normalizeMedia(raw, type);
      const cast: CastMember[] = Array.isArray(raw.credits?.cast)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          raw.credits.cast.slice(0, 18).map((c: any) => ({
            id: c.id,
            name: c.name,
            character: c.character || 'Cast',
            profile_path: c.profile_path ?? null,
            order: c.order ?? 99,
          }))
        : [];
      const crew: CrewMember[] = Array.isArray(raw.credits?.crew)
        ? raw.credits.crew
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((c: any) =>
              ['Director', 'Screenplay', 'Writer', 'Creator', 'Executive Producer', 'Original Music Composer'].includes(
                c.job
              )
            )
            .slice(0, 8)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((c: any) => ({
              id: c.id,
              name: c.name,
              job: c.job,
              department: c.department,
              profile_path: c.profile_path ?? null,
            }))
        : [];
      const videos: VideoResult[] = Array.isArray(raw.videos?.results)
        ? raw.videos.results.filter((v: VideoResult) => v.site === 'YouTube')
        : [];
      const similar: MediaItem[] = Array.isArray(raw.similar?.results)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          raw.similar.results.slice(0, 14).map((s: any) => normalizeMedia(s, type))
        : [];
      const recommendations: MediaItem[] = Array.isArray(raw.recommendations?.results)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          raw.recommendations.results.slice(0, 14).map((s: any) => normalizeMedia(s, type))
        : [];

      const episodeRuntime =
        Array.isArray(raw.episode_run_time) && raw.episode_run_time.length > 0
          ? raw.episode_run_time[0]
          : null;

      return {
        ...base,
        tagline: raw.tagline || '',
        runtime: type === 'movie' ? raw.runtime ?? null : episodeRuntime,
        number_of_seasons: raw.number_of_seasons,
        number_of_episodes: raw.number_of_episodes,
        status: raw.status || 'Released',
        genres: Array.isArray(raw.genres) ? raw.genres : [],
        cast,
        crew,
        videos,
        similar,
        recommendations,
        homepage: raw.homepage ?? null,
        budget: raw.budget,
        revenue: raw.revenue,
        production_companies: raw.production_companies || [],
      };
    }
  }

  // Fallback detail lookup
  const fallback = [...FALLBACK_MOVIES, ...FALLBACK_TV].find((m) => String(m.id) === String(id));
  if (!fallback) return null;
  const trailer = FALLBACK_TRAILERS[fallback.id];
  return {
    ...fallback,
    tagline: 'Experience cinema beyond the frame.',
    runtime: fallback.media_type === 'movie' ? 148 : 52,
    status: 'Released',
    genres: fallback.genre_ids.map((gid) => ({
      id: gid,
      name: MOVIE_GENRES[gid] || 'Cinema',
    })),
    cast: [],
    crew: [],
    videos: trailer
      ? [
          {
            id: `fb-${fallback.id}`,
            key: trailer.key,
            name: trailer.name,
            site: 'YouTube',
            type: trailer.type,
            official: true,
            published_at: fallback.release_date,
          },
        ]
      : [],
    similar: (fallback.media_type === 'tv' ? FALLBACK_TV : FALLBACK_MOVIES).filter(
      (m) => m.id !== fallback.id
    ),
    recommendations: (fallback.media_type === 'tv' ? FALLBACK_TV : FALLBACK_MOVIES).filter(
      (m) => m.id !== fallback.id
    ),
  };
}

export async function getMediaTrailerKey(
  id: number,
  mediaType: MediaType = 'movie'
): Promise<string | null> {
  const data = await fetchTMDB<{ results: VideoResult[] }>(`/${mediaType}/${id}/videos`, {}, 3600);
  if (!data?.results?.length) return null;
  const yt = data.results.filter((v) => v.site === 'YouTube');
  const preferred =
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser') ||
    yt[0];
  return preferred ? preferred.key : null;
}

export function pickBestTrailer(videos: VideoResult[]): VideoResult | null {
  const yt = videos.filter((v) => v.site === 'YouTube');
  return (
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser') ||
    yt[0] ||
    null
  );
}
