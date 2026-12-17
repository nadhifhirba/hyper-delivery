'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StatusTag } from '@/components/status-tag';
import { formatRupiah, groupStatus, nextStep, useHyperDeliveryStore } from '@/lib/store';

export function GroupBoard({ currentId, title = 'Grup aktif' }: { currentId?: string; title?: string }) {
  const groups = useHyperDeliveryStore((s) => s.groups);
  const list = groups.filter((g) => g.id !== currentId);

  return (
    <section className="lead-board" aria-labelledby="board-heading">
      <h2 id="board-heading" className="lead-board__title">{title}</h2>
      {list.length > 0 ? (
        <ul className="lead-board__list">
          {list.map((g) => {
            const st = groupStatus(g);
            return (
              <li key={g.id}>
                <Link href={`/group/${g.id}`} className="lead-board__row">
                  <span className="lead-board__name">{g.name}</span>
                  <span className="go go--icon lead-board__go" aria-hidden="true"><ArrowRight size={22} strokeWidth={2.5} /></span>
                  <StatusTag kind={st.kind} label={st.label} className="lead-board__tag" />
                  <span className="lead-board__meta">
                    {g.activeOrder
                      ? <>{g.activeOrder.store}, {g.members.length} anggota, ongkir {formatRupiah(g.activeOrder.deliveryFee)}</>
                      : <>{g.members.length} anggota, belum ada pesanan</>}
                  </span>
                  <span className="lead-board__next">{nextStep(g)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="lead-board__empty">Belum ada grup lain. Buat grup dari beranda.</p>
      )}
    </section>
  );
}
