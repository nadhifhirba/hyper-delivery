import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Rubik, Space_Mono } from 'next/font/google';
import { Nav } from '@/components/nav';
import { Bolt } from '@/components/bolt';
import './globals.css';

const rubik = Rubik({ subsets: ['latin'], weight: ['400', '500', '700', '900'], variable: '--font-rubik', display: 'swap' });
const mono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-receipt', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Kilat — Patungan Ongkir', template: '%s — Kilat' },
  description: 'Kilat membagi satu ongkir ke semua yang ikut pesan. Catat item per orang, hitung otomatis, kirim struknya ke WhatsApp.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffe500',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${rubik.variable} ${mono.variable}`}>
      <body>
        <a href="#content" className="skip-link">Langsung ke konten utama</a>
        <div className="shell">
          <header className="app-header">
            <Link href="/" className="wordmark" aria-label="Kilat, beranda">
              <span aria-hidden="true">K</span>
              <Bolt className="wordmark__bolt" />
              <span aria-hidden="true">LAT</span>
            </Link>
            <Nav />
          </header>
          <main id="content" tabIndex={-1}>{children}</main>
          <footer className="app-footer">
            <p>Kilat. Patungan ongkir untuk kos, kompleks, dan apartemen.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
