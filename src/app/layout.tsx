import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Space_Mono, JetBrains_Mono, Saira_Stencil_One } from 'next/font/google';
import { Nav } from '@/components/nav';
import './globals.css';

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display', display: 'swap' });
const text = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-text', display: 'swap' });
const stencil = Saira_Stencil_One({ subsets: ['latin'], weight: '400', variable: '--font-stencil', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Hyper Delivery — Patungan Ongkir', template: '%s — Hyper Delivery' },
  description: 'Bikin grup belanja, catat item per orang, bagi ongkir rata, lalu kirim ringkasannya ke WhatsApp.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7f6f2',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${display.variable} ${text.variable} ${stencil.variable}`}>
      <body>
        <a href="#content" className="skip-link">Langsung ke konten utama</a>
        <div className="shell">
          <header className="app-header">
            <Link href="/" className="wordmark">Hyper Delivery</Link>
            <Nav />
          </header>
          <main id="content" tabIndex={-1}>{children}</main>
          <footer className="app-footer">
            <p>Hyper Delivery. Patungan ongkir untuk kos, kompleks, dan apartemen.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
