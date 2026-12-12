'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { GroupBoard } from '@/components/group-board';
import { ReceiptHead } from '@/components/receipt';
import { calculateSplit, formatRupiah, useHyperDeliveryStore } from '@/lib/store';

export default function HistoryPage() {
  const history = useHyperDeliveryStore((state) => state.history);
  const groups = useHyperDeliveryStore((state) => state.groups);

  const stats = useMemo(() => {
    const totalOrders = history.length;
    const totalFees = history.reduce((sum, order) => sum + order.deliveryFee, 0);
    const totalItems = history.reduce((sum, order) => sum + order.items.length, 0);
    return { totalOrders, totalFees, totalItems };
  }, [history]);

  return (
    <div className="page">
      <section className="page__lead" aria-label="Riwayat">
        <h1>
          <span className="line"><span>Riwayat</span></span>
          <span className="line"><span>pesanan</span></span>
        </h1>
        <p className="lead-note">Ongkir, item, dan pembagian akhir dari pesanan yang sudah selesai.</p>
        <GroupBoard />
      </section>

      <div className="receipts">
        <div className="receipt">
          <ReceiptHead title="Kilat" meta="Total" />
          <section className="r-sec" aria-label="Angka riwayat">
            <dl className="rows" style={{ marginTop: 0 }}>
              <div><dt>Pesanan selesai</dt><dd className="fig">{stats.totalOrders}</dd></div>
              <div><dt>Item tercatat</dt><dd className="fig">{stats.totalItems}</dd></div>
              <div className="grand"><dt>Ongkir terbagi</dt><dd className="fig">{formatRupiah(stats.totalFees)}</dd></div>
            </dl>
          </section>
        </div>

        {history.map((order) => {
          const group = groups.find((entry) => entry.id === order.groupId);
          const split = calculateSplit(order);
          const when = new Date(order.completedAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta' });
          return (
            <article key={order.id} className="receipt">
              <ReceiptHead title={order.store} meta={when} />
              <section className="r-sec">
                <h2 className="title">{order.groupName}</h2>
                <p className="sub">{split.participants.length} peserta, total <span className="fig">{formatRupiah(split.grandTotal)}</span></p>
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
                        <td>{row.person}<span className="ledger__who fig">{formatRupiah(row.itemTotal)} + ongkir {formatRupiah(row.deliveryShare)}</span></td>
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
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
