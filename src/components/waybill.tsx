import type { ReactNode } from 'react';
import clsx from 'clsx';
import { barcodeRows, resiNumber } from '@/lib/resi';

export function Barcode({ seed }: { seed: string }) {
  const { rows, total } = barcodeRows(seed);
  return (
    <svg className="barcode" viewBox={`0 0 40 ${total}`} preserveAspectRatio="none" aria-hidden="true">
      {rows.map((row) => (
        <rect key={row.y} x="0" y={row.y} width="40" height={row.h} fill="currentColor" />
      ))}
    </svg>
  );
}

export function Strip({ id, compact = false }: { id: string; compact?: boolean }) {
  return (
    <div className={clsx('strip', compact && 'strip--compact')} aria-hidden="true">
      {!compact && <span className="strip__text">Resi {resiNumber(id)}</span>}
      <Barcode seed={id} />
      {!compact && <span className="strip__text">Lembar 1/1</span>}
    </div>
  );
}

export function Stamp({ children, tone = 'orange' }: { children: ReactNode; tone?: 'orange' | 'ink' }) {
  return <span className={clsx('stamp', tone === 'ink' && 'stamp--ink')}>{children}</span>;
}
