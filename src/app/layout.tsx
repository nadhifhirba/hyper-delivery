import type { Metadata, Viewport } from 'next';
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from 'react';
import Link from 'next/link';
import '@fontsource/rubik/latin-400.css';
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-700.css';
import '@fontsource/rubik/latin-900.css';
import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import { Nav } from '@/components/nav';
import { Bolt } from '@/components/bolt';
import { StoreSync } from '@/components/store-sync';
import './globals.css';


export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Kilat', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
  title: { default: 'Kilat — Patungan Ongkir', template: '%s — Kilat' },
  description: 'Kilat membagi satu ongkir ke semua yang ikut pesan. Catat item per orang, hitung otomatis, kirim struknya ke WhatsApp.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffe500',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        <SwRegister />
        <a href="#content" className="skip-link">Langsung ke konten utama</a>
        <div className="shell">
          <header className="app-header">
            <Link href="/" className="wordmark" aria-label="Kilat, beranda">
              <Bolt className="wordmark__bolt" />
              <span aria-hidden="true">KILAT</span>
            </Link>
            <Nav />
          </header>
          <main id="content" tabIndex={-1}>{children}</main>
          <StoreSync />
        </div>
      </body>
    </html>
  );
}
