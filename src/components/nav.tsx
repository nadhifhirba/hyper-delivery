'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Grup' },
  { href: '/history', label: 'Riwayat' },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="nav">
      {links.map((item) => {
        const current = item.href === '/' ? pathname === '/' || pathname.startsWith('/group') : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} className="nav__link" aria-current={current ? 'page' : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
