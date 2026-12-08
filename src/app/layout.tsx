import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Outfit, Fira_Code } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--font-outfit', display: 'swap' });
const fira = Fira_Code({ subsets: ['latin'], weight: ['400','500'], variable: '--font-fira', display: 'swap' });

export const metadata: Metadata = {
  title: 'Hyper Delivery — Patungan Ongkir',
  description: 'Bikin grup belanja, catat item per orang, bagi ongkir rata, lalu kirim ringkasannya.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1A1F36',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${outfit.variable} ${fira.variable}`}>
        <a href="#content" className="skip-link">
          Langsung ke konten utama
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14" /><path d="m5 12 7 7 7-7" /></svg>
        </a>
        <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-4 sm:px-6">
          <header className="app-header">
            <Link href="/" className="flex items-center gap-3">
              <span className="brand-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7h11v9H3z" />
                  <path d="M14 11h4l3 3v2h-7z" />
                  <circle cx="7" cy="18" r="1.6" />
                  <circle cx="17.5" cy="18" r="1.6" />
                </svg>
              </span>
              <span>
                <h1 className="app-title">Hyper<span style={{ color: 'var(--shipping-orange)' }}>Delivery</span></h1>
                <p className="eyebrow" style={{ letterSpacing: '0.08em', textTransform: 'none' }}>Group shipping</p>
              </span>
            </Link>
            <nav aria-label="Navigasi utama" className="flex gap-1.5">
              {[{ href: '/', label: 'Dashboard' }, { href: '/history', label: 'Riwayat' }].map((item) => (
                <Link key={item.href} href={item.href} className="nav-link">{item.label}</Link>
              ))}
            </nav>
          </header>
          <main id="content" tabIndex={-1} className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
