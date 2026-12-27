import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { Providers } from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'MovieVault — Stream, Discover & Curate Cinema',
  description:
    'A dark, immersive streaming & discovery platform for cinephiles. Browse trending movies, top-rated TV shows, vertical teasers, trailers, and your personal watchlist.',
  keywords: ['movies', 'tv shows', 'streaming', 'tmdb', 'movievault', 'trailers', 'shorts'],
  other: {
    monetag: '56a8f4018b0ca41e90c46159bb0f7079',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} dark`}>
      <body className="min-h-screen bg-obsidian-950 font-sans text-slate-100 antialiased selection:bg-red-600/35 selection:text-white">
        <Script
          src="https://quge5.com/88/tag.min.js"
          data-zone="328375"
          strategy="afterInteractive"
          data-cfasync="false"
        />
        <Providers>
          <div id="top" className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
