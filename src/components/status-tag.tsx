import { Lock } from 'lucide-react';
import type { GroupStatusKind } from '@/lib/store';

export function StatusTag({ kind, label, className }: { kind: GroupStatusKind; label: string; className?: string }) {
  return (
    <span className={['status', `status--${kind}`, className].filter(Boolean).join(' ')}>
      {kind === 'ordered' ? <Lock size={14} strokeWidth={2.5} aria-hidden="true" /> : <span className="status__dot" aria-hidden="true" />}
      <span className="sr-only">Status: </span>
      {label}
    </span>
  );
}
