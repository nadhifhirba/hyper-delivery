'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useHyperDeliveryStore } from '@/lib/store';

export function Nav() {
  const pathname = usePathname();
  const done = useHyperDeliveryStore((s) => s.history.length);
  const links = [
    { href: '/', label: 'Grup', count: 0 },
    { href: '/history', label: 'Riwayat', count: done },
  ];
  return (
    <nav aria-label="Navigasi utama" className="nav">
      {links.map((item) => {
        const current = item.href === '/' ? pathname === '/' || pathname.startsWith('/group') : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className="nav__link" aria-current={current ? 'page' : undefined}>
            {item.label}
            {item.count > 0 ? (
              <span className="nav__count fig">
                {item.count}
                <span className="sr-only"> pesanan selesai</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
