import React from 'react';
import Link from 'next/link';
import { Download, Film, Github, Globe, Mail, Sparkles } from 'lucide-react';

const APK_URL = 'https://www.mediafire.com/file/oyvq8by9ptyrsts/MovieVault.apk/file';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-obsidian-950/90">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-red-500/40 bg-[#050507] shadow-glow-red">
                <img
                  src="/movievault-logo.jpg"
                  alt="MovieVault logo"
                  className="h-full w-full object-cover scale-125"
                />
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                Movie<span className="text-red-500 text-glow-red">Vault</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              A cinematic discovery hub crafted for true cinephiles. Explore trending movies,
              acclaimed TV series, swipeable vertical teasers, and build your personal watchlist
              with zero clutter.
            </p>
            <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-red-500" />
              <span>Powered by live TMDB API v3 metadata &amp; trailers</span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Navigate
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/" className="transition hover:text-red-500">
                  Home Showcase
                </Link>
              </li>
              <li>
                <Link href="/explore" className="transition hover:text-red-500">
                  Explore Catalog
                </Link>
              </li>
              <li>
                <Link href="/reels" className="transition hover:text-red-500">
                  Shorts &amp; Teasers
                </Link>
              </li>
              <li>
                <Link href="/watchlist" className="transition hover:text-red-500">
                  My Watchlist
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-red-500">
                  Admin Studio
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Genres
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/explore?genre=scifi" className="transition hover:text-red-500">
                  Sci-Fi &amp; Future
                </Link>
              </li>
              <li>
                <Link href="/explore?genre=action" className="transition hover:text-red-500">
                  Action Blockbusters
                </Link>
              </li>
              <li>
                <Link href="/explore?genre=drama" className="transition hover:text-red-500">
                  Award-Winning Drama
                </Link>
              </li>
              <li>
                <Link href="/explore?genre=horror" className="transition hover:text-red-500">
                  Horror &amp; Mystery
                </Link>
              </li>
              <li>
                <Link href="/explore?genre=animation" className="transition hover:text-red-500">
                  Animation &amp; Anime
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Get Android App
            </h4>
            <div className="mt-4 flex flex-col items-start gap-3">
              <a
                href={APK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="overflow-hidden rounded-xl border border-red-500/35 bg-white p-1.5 shadow-glow-red transition hover:scale-105"
                aria-label="Scan QR code or click to download MovieVault APK"
              >
                <img
                  src="/movievault-apk-qr.svg"
                  alt="MovieVault APK QR code"
                  className="h-24 w-24 object-contain"
                />
              </a>
              <a
                href={APK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-glow-red transition hover:bg-red-500"
              >
                <Download className="h-3.5 w-3.5" /> Download APK
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <p className="flex items-center gap-1.5">
            <Film className="h-3.5 w-3.5 text-red-500" />
            <span>© {new Date().getFullYear()} MovieVault. Built for cinephiles.</span>
          </p>
          <div className="flex items-center gap-4">
            <span className="text-slate-500">
              This product uses the TMDB API but is not endorsed or certified by TMDB.
            </span>
            <div className="flex items-center gap-3 text-slate-400">
              <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" aria-label="TMDB" className="transition hover:text-white">
                <Globe className="h-4 w-4" />
              </a>
              <a href="#top" aria-label="Source" className="transition hover:text-white">
                <Github className="h-4 w-4" />
              </a>
              <a href="mailto:hello@movievault.app" aria-label="Contact" className="transition hover:text-white">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
