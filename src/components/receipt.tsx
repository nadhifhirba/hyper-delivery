'use client';

import { Bolt } from '@/components/logo';
import { useTodayWIB } from '@/components/today';

export function ReceiptHead({ title, meta }: { title: string; meta?: string }) {
  const today = useTodayWIB();
  return (
    <div className="r-sec r-head">
      <Bolt className="r-word" title={title} />
      <span className="label fig">{meta ?? today}</span>
    </div>
  );
}
