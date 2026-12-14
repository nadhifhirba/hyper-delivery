import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sedang offline' };

export default function OfflinePage() {
  return (
    <main className="offline-page">
      <h1>Kamu sedang offline</h1>
      <p>
        Kilat butuh sinyal untuk memuat data baru. Halaman yang sudah pernah kamu buka di ponsel ini masih bisa
        dilihat.
      </p>
      <a className="offline-retry" href="/">
        Coba lagi
      </a>
    </main>
  );
}
