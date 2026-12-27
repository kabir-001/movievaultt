'use client';

import React, { useEffect } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from './Providers';

export const APK_DOWNLOAD_URL =
  'https://www.mediafire.com/file/oyvq8by9ptyrsts/MovieVault.apk/file';

export default function DownloadModal({ onClose }: { onClose: () => void }) {
  const { showToast } = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(APK_DOWNLOAD_URL);
      showToast('APK download link copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy link automatically', 'info');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Download MovieVault App"
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-obsidian-900 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-red-600/25 via-obsidian-900 to-rose-950/35 p-6 pb-5 border-b border-white/10">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/30 text-slate-300 transition hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-600/15 px-3 py-1 text-xs font-semibold text-red-300">
            <Sparkles className="h-3.5 w-3.5" /> Official Android Release
          </div>
          <h3 className="font-display text-2xl font-bold text-white">
            Get MovieVault for Android
          </h3>
          <p className="mt-1 text-sm text-slate-300">
            Download directly from MediaFire or scan the QR code with your phone camera.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-[1fr_200px] sm:items-center">
          {/* Left column: details & CTA */}
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { label: 'Format', value: 'APK' },
                { label: 'Host', value: 'MediaFire' },
                { label: 'Android', value: '9.0+' },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/10 bg-obsidian-850 px-2.5 py-2"
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    {spec.label}
                  </div>
                  <div className="mt-0.5 font-display text-sm font-semibold text-white">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>

            <ul className="space-y-2 text-sm text-slate-300">
              {[
                'Watchlist & watched progress synced on your device',
                'Smooth HD trailer & custom stream player',
                'Vertical swipeable Reels / Shorts theater feed',
                'Fast, direct APK download via MediaFire',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
              <a
                href={APK_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => showToast('Opening MovieVault.apk on MediaFire...', 'accent')}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-5 py-3 text-sm font-bold text-white shadow-glow-red transition hover:brightness-110"
              >
                <Download className="h-4 w-4" /> Download APK
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:border-red-500/40 hover:bg-white/10"
              >
                <Copy className="h-4 w-4 text-red-400" /> Copy Link
              </button>
            </div>
          </div>

          {/* Right column: QR code */}
          <div className="flex flex-col items-center rounded-2xl border border-red-500/30 bg-obsidian-850 p-4 text-center">
            <div className="overflow-hidden rounded-xl bg-white p-2 shadow-lg">
              <img
                src="/movievault-apk-qr.svg"
                alt="QR code to download MovieVault.apk from MediaFire"
                className="h-36 w-36 object-contain"
              />
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
              <QrCode className="h-3.5 w-3.5 text-red-500" /> Scan to Download
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Points directly to MovieVault.apk
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-obsidian-950/80 px-6 py-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Direct MediaFire mirror • MovieVault.apk
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-slate-300 transition hover:text-white"
          >
            <Smartphone className="h-3.5 w-3.5" /> Continue on Web
          </button>
        </div>
      </div>
    </div>
  );
}
