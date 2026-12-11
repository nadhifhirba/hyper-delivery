'use client';

import { Bolt } from '@/components/bolt';
import { useTodayWIB } from '@/components/today';

export function ReceiptHead({ title, meta }: { title: string; meta?: string }) {
  const today = useTodayWIB();
  return (
    <div className="r-sec r-head">
      <span className="r-brand"><Bolt className="bolt-sm" />{title}</span>
      <span className="label fig">{meta ?? today}</span>
    </div>
  );
}
