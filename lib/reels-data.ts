export interface ReelItem {
  id: string;
  movieId: number;
  media_type: 'movie' | 'tv';
  title: string;
  handle: string;
  caption: string;
  tags: string[];
  year: string;
  rating: number;
  duration: string;
  youtubeKey: string;
  posterUrl: string;
  backdropUrl: string;
  initialLikes: number;
  initialComments: { id: string; author: string; text: string; createdAt: string }[];
  shares: number;
}

export const CURATED_REELS: ReelItem[] = [
  {
    id: 'reel-dune-2',
    movieId: 693134,
    media_type: 'movie',
    title: 'Dune: Part Two',
    handle: '@movievault.imax',
    caption: 'The sandworm riding sequence in IMAX still gives absolute chills. Peak sound design & cinematography.',
    tags: ['#DunePartTwo', '#IMAX', '#SciFi', '#Villeneuve'],
    year: '2024',
    rating: 8.2,
    duration: '0:58',
    youtubeKey: 'Way9Dexny3w',
    posterUrl: 'https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    initialLikes: 48200,
    initialComments: [
      { id: 'c1', author: 'Maya Lin', text: 'Hans Zimmer went completely unreal on this score.', createdAt: '2h ago' },
      { id: 'c2', author: 'Tariq R.', text: 'Best sci-fi sequel of the decade, easily.', createdAt: '5h ago' },
    ],
    shares: 6410,
  },
  {
    id: 'reel-interstellar',
    movieId: 157336,
    media_type: 'movie',
    title: 'Interstellar',
    handle: '@movievault.classics',
    caption: 'One hour on Miller’s planet equals seven years on Earth. Every tick of the organ is pure tension.',
    tags: ['#Interstellar', '#ChristopherNolan', '#Masterpiece'],
    year: '2014',
    rating: 8.4,
    duration: '0:46',
    youtubeKey: 'zSWdZVtXT7E',
    posterUrl: 'https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    initialLikes: 92400,
    initialComments: [
      { id: 'c3', author: 'Elena K.', text: 'Still the greatest docking scene ever put to film.', createdAt: '1d ago' },
    ],
    shares: 18300,
  },
  {
    id: 'reel-spiderverse',
    movieId: 569094,
    media_type: 'movie',
    title: 'Across the Spider-Verse',
    handle: '@movievault.animation',
    caption: 'Six distinct art styles blended seamlessly frame-by-frame. Every pause is a gallery poster.',
    tags: ['#SpiderVerse', '#Animation', '#Multiverse'],
    year: '2023',
    rating: 8.3,
    duration: '0:52',
    youtubeKey: 'cqGjhVJWtEg',
    posterUrl: 'https://image.tmdb.org/t/p/w780/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
    initialLikes: 61500,
    initialComments: [
      { id: 'c4', author: 'Devon S.', text: 'Gwen’s watercolor world blew my mind.', createdAt: '4h ago' },
    ],
    shares: 9240,
  },
  {
    id: 'reel-oppenheimer',
    movieId: 872585,
    media_type: 'movie',
    title: 'Oppenheimer',
    handle: '@movievault.spotlight',
    caption: 'The silence before the shockwave hits—how Nolan turned physics and guilt into a breathless thriller.',
    tags: ['#Oppenheimer', '#70mm', '#Drama'],
    year: '2023',
    rating: 8.1,
    duration: '0:54',
    youtubeKey: 'uYPbbksJxIg',
    posterUrl: 'https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    initialLikes: 37800,
    initialComments: [
      { id: 'c5', author: 'Jordan P.', text: 'Cillian Murphy deserved every single award for this.', createdAt: '7h ago' },
    ],
    shares: 4820,
  },
  {
    id: 'reel-arcane',
    movieId: 94605,
    media_type: 'tv',
    title: 'Arcane',
    handle: '@movievault.series',
    caption: 'Painterly 3D lighting meets raw emotion. Proof that television animation can rival cinema.',
    tags: ['#Arcane', '#TopSeries', '#Cyberpunk'],
    year: '2021',
    rating: 8.8,
    duration: '0:49',
    youtubeKey: 'fXmAurh012s',
    posterUrl: 'https://image.tmdb.org/t/p/w780/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/q8eejQcg1bAqImEV8jh8RtBD4uH.jpg',
    initialLikes: 74900,
    initialComments: [
      { id: 'c6', author: 'Sora V.', text: 'Not a single wasted frame in the entire series.', createdAt: '9h ago' },
    ],
    shares: 12150,
  },
  {
    id: 'reel-the-batman',
    movieId: 414906,
    media_type: 'movie',
    title: 'The Batman',
    handle: '@movievault.noir',
    caption: 'Neon rain, roaring muscle car engine, and Gotham shot like a haunting neo-noir painting.',
    tags: ['#TheBatman', '#NeoNoir', '#Cinematography'],
    year: '2022',
    rating: 7.7,
    duration: '0:55',
    youtubeKey: 'mqqft2x_Aa4',
    posterUrl: 'https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    backdropUrl: 'https://image.tmdb.org/t/p/original/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
    initialLikes: 43100,
    initialComments: [
      { id: 'c7', author: 'Marcus H.', text: 'The Batmobile ignition scene shook my entire living room.', createdAt: '3d ago' },
    ],
    shares: 5900,
  },
];
