'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { Stamp, Strip } from '@/components/waybill';
import { resiNumber } from '@/lib/resi';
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
    <>
      <div className="waybill">
        <Strip id="riwayat" />
        <div className="waybill__body">
          <section className="section head">
            <div>
              <h1>
                <span className="line"><span>Riwayat</span></span>
                <span className="line"><span>pesanan.</span></span>
              </h1>
              <p className="sub" style={{ marginTop: 16 }}>Ongkir, item, dan pembagian akhir dari tiap pesanan grup yang sudah selesai.</p>
            </div>
            <Stamp>{stats.totalOrders} diterima</Stamp>
          </section>
          <section className="stats stats--3 section--tint" style={{ borderTop: 'var(--rule)' }} aria-label="Angka riwayat">
            <div>
              <p className="label">Pesanan selesai</p>
              <p className="value">{stats.totalOrders}</p>
            </div>
            <div>
              <p className="label">Total ongkir</p>
              <p className="value">{formatRupiah(stats.totalFees)}</p>
            </div>
            <div>
              <p className="label">Item tercatat</p>
              <p className="value">{stats.totalItems}</p>
            </div>
          </section>
        </div>
      </div>

      {history.map((order) => {
        const group = groups.find((entry) => entry.id === order.groupId);
        const split = calculateSplit(order);
        return (
          <article key={order.id} className="waybill">
            <Strip id={order.id} compact />
            <div className="waybill__body">
              <section className="section head">
                <div>
                  <p className="label">Resi</p>
                  <p className="resi-no resi-no--sm">{resiNumber(order.id)}</p>
                  <h2 className="title" style={{ marginTop: 12 }}>{order.store}</h2>
                  <p className="sub">
                    {order.groupName}, {split.participants.length} peserta, {formatRupiah(split.grandTotal)}
                  </p>
                  <p className="sub">{new Date(order.completedAt).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })}</p>
                </div>
                <Stamp tone="ink">Diterima</Stamp>
              </section>

              <section className="history-grid" style={{ borderTop: 'var(--rule)' }}>
                <div className="section">
                  <h3 className="label">Item pesanan</h3>
                  <table className="ledger ledger--stack" style={{ marginTop: 8 }}>
                    <thead>
                      <tr><th>Item</th><th className="num">Harga</th></tr>
                    </thead>
                    <tbody>
                      {order.items.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name} <span className="label">{item.person}</span></td>
                          <td className="num">{formatRupiah(item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="section">
                  <h3 className="label">Pembagian akhir</h3>
                  <table className="ledger ledger--stack" style={{ marginTop: 8 }}>
                    <thead>
                      <tr><th>Nama</th><th className="num">Item + ongkir</th></tr>
                    </thead>
                    <tbody>
                      {split.breakdown.map((row) => (
                        <tr key={row.person}>
                          <td>{row.person} <span className="label">{formatRupiah(row.itemTotal)} + {formatRupiah(row.deliveryShare)}</span></td>
                          <td className="num"><strong>{formatRupiah(row.total)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {group ? (
                <section className="section" style={{ borderTop: 'var(--rule)' }}>
                  <Link href={`/group/${group.id}`} className="btn" style={{ display: 'inline-flex' }}>Buka grup lagi</Link>
                </section>
              ) : null}
            </div>
          </article>
        );
      })}

      {!history.length ? (
        <div className="waybill">
          <Strip id="kosong" compact />
          <div className="waybill__body">
            <section className="section">
              <p className="title">Belum ada riwayat</p>
              <p className="sub">Pesanan yang ditandai selesai akan muncul di sini.</p>
            </section>
          </div>
        </div>
      ) : null}
    </>
  );
}
