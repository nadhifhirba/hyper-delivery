'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ReceiptHead } from '@/components/receipt';
import { calculateSplit, formatRupiah, useHyperDeliveryStore } from '@/lib/store';

export default function HistoryPage() {
  const history = useHyperDeliveryStore((state) => state.history);
  const groups = useHyperDeliveryStore((state) => state.groups);

  const [only, setOnly] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalOrders = history.length;
    const totalFees = history.reduce((sum, order) => sum + order.deliveryFee, 0);
    const totalItems = history.reduce((sum, order) => sum + order.items.length, 0);
    const totalSpent = history.reduce((sum, order) => sum + calculateSplit(order).grandTotal, 0);
    return { totalOrders, totalFees, totalItems, totalSpent };
  }, [history]);

  const byGroup = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const order of history) {
      const entry = map.get(order.groupId) ?? { name: order.groupName, count: 0 };
      map.set(order.groupId, { ...entry, count: entry.count + 1 });
    }
    return [...map.entries()];
  }, [history]);

  const newestFirst = useMemo(
    () => [...history].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    [history],
  );
  const shown = only ? newestFirst.filter((order) => order.groupId === only) : newestFirst;

  return (
    <div className="page">
      <section className="page__lead" aria-label="Riwayat">
        <h1>
          <span className="line"><span>Riwayat</span></span>
          <span className="line"><span>pesanan</span></span>
        </h1>
        <p className="lead-note">Ongkir, item, dan pembagian akhir dari pesanan yang sudah selesai.</p>
        {history.length > 0 ? (
          <section className="past" aria-labelledby="past-heading">
            <h2 id="past-heading" className="past__title">Ringkasan</h2>
            <dl className="past__figs">
              <div><dt>Pesanan selesai</dt><dd className="fig">{stats.totalOrders}</dd></div>
              <div><dt>Item tercatat</dt><dd className="fig">{stats.totalItems}</dd></div>
              <div><dt>Ongkir terbagi</dt><dd className="fig">{formatRupiah(stats.totalFees)}</dd></div>
              <div><dt>Total belanja</dt><dd className="fig">{formatRupiah(stats.totalSpent)}</dd></div>
            </dl>
            {byGroup.length > 1 ? (
              <div className="past__filter" role="group" aria-label="Saring per grup">
                <button type="button" className="past__chip" aria-pressed={only === null} onClick={() => setOnly(null)}>
                  Semua <span className="fig">{history.length}</span>
                </button>
                {byGroup.map(([id, entry]) => (
                  <button key={id} type="button" className="past__chip" aria-pressed={only === id} onClick={() => setOnly(id)}>
                    {entry.name} <span className="fig">{entry.count}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}
      </section>

      <div className="receipts">
        {shown.map((order) => {
          const group = groups.find((entry) => entry.id === order.groupId);
          const split = calculateSplit(order);
          const when = new Date(order.completedAt).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });
          const at = new Date(order.completedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
          return (
            <article key={order.id} className="receipt">
              <ReceiptHead title="Kilat" meta={order.platform} />
              <section className="r-sec">
                <h2 className="title">{order.store}</h2>
                <p className="order-when">{when}, pukul {at}</p>
                <p className="sub">{order.groupName}, {split.participants.length} anggota ikut bayar, total <span className="fig">{formatRupiah(split.grandTotal)}</span></p>
                <table className="ledger">
                  <caption className="sr-only">Item pesanan</caption>
                  <thead>
                    <tr><th>Item</th><th className="num">Harga</th></tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}<span className="ledger__who">{item.person}</span></td>
                        <td className="num fig">{formatRupiah(item.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <section className="r-sec">
                <table className="ledger">
                  <caption className="sr-only">Pembagian akhir</caption>
                  <thead>
                    <tr><th>Bayar</th><th className="num">Item + ongkir</th></tr>
                  </thead>
                  <tbody>
                    {split.breakdown.map((row) => (
                      <tr key={row.person}>
                        <td>{row.person}<span className="ledger__who fig"><span className="nowrap">{formatRupiah(row.itemTotal)}</span> <span className="nowrap">+ ongkir {formatRupiah(row.deliveryShare)}</span></span></td>
                        <td className="num fig">{formatRupiah(row.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              {group ? (
                <section className="r-sec">
                  <Link href={`/group/${group.id}`} className="btn btn--plain btn--block">Buka grup lagi</Link>
                </section>
              ) : null}
            </article>
          );
        })}

        {!history.length ? (
          <div className="receipt">
            <section className="r-sec">
              <p className="title">Belum ada riwayat</p>
              <p className="sub">Pesanan yang ditandai selesai muncul di sini.</p>
              <Link href="/" className="btn btn--plain btn--block" style={{ marginTop: 16 }}>Lihat grup aktif</Link>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
