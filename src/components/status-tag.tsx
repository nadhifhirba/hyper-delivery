import { Lock } from 'lucide-react';
import type { GroupStatusKind } from '@/lib/store';

export function StatusTag({ kind, label, className }: { kind: GroupStatusKind; label: string; className?: string }) {
  return (
    <span className={['tag', `tag--${kind}`, className].filter(Boolean).join(' ')}>
      {kind === 'ordered' ? <Lock size={13} strokeWidth={2.5} aria-hidden="true" /> : null}
      {kind === 'collecting' ? <span className="tag__dot" aria-hidden="true" /> : null}
      {label}
    </span>
  );
}
