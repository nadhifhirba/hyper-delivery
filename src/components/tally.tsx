'use client';

import { useEffect, useRef, useState } from 'react';

export function Tally({ value, format }: { value: number; format: (n: number) => string }) {
  const prev = useRef(value);
  const [shift, setShift] = useState<{ from: number; dir: 'down' | 'up' } | null>(null);

  useEffect(() => {
    if (prev.current === value) return;
    setShift({ from: prev.current, dir: value < prev.current ? 'down' : 'up' });
    prev.current = value;
    const t = window.setTimeout(() => setShift(null), 640);
    return () => window.clearTimeout(t);
  }, [value]);

  return (
    <span className={shift ? `tally tally--${shift.dir}` : 'tally'}>
      <span className="tally__now" key={value}>{format(value)}</span>
      {shift ? <span className="tally__old" aria-hidden="true">{format(shift.from)}</span> : null}
    </span>
  );
}
