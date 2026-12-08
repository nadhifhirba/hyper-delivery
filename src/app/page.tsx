'use client';

import Link from 'next/link';
import { useState, useMemo, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Stamp, Strip } from '@/components/waybill';
import { resiNumber } from '@/lib/resi';
import { formatRupiah, useHyperDeliveryStore } from '@/lib/store';

export default function HomePage() {
  const groups = useHyperDeliveryStore((s) => s.groups);
  const createGroup = useHyperDeliveryStore((s) => s.createGroup);
  const joinGroup = useHyperDeliveryStore((s) => s.joinGroup);

  const [name, setName] = useState('');
  const [loc, setLoc] = useState('');
  const [creator, setCreator] = useState('');
  const [joinId, setJoinId] = useState('');
  const [joinName, setJoinName] = useState('');
  const [notice, setNotice] = useState('');

  const metrics = useMemo(() => ({
    activeOrders: groups.filter(g => g.activeOrder).length,
    members: groups.reduce((s, g) => s + g.members.length, 0),
    openGroups: groups.filter(g => !g.activeOrder).length,
    totalFees: groups.reduce((s, g) => s + (g.activeOrder?.deliveryFee ?? 0), 0),
  }), [groups]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name || !creator) return;
    createGroup({ name, location: loc, creator });
    setName(''); setLoc(''); setCreator('');
    setNotice('Grup dibuat. Bagikan ID grup ke anggota lain.');
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (!joinId || !joinName) return;
    joinGroup(joinId, joinName);
    setJoinId(''); setJoinName('');
    setNotice('Kamu sudah masuk ke grup.');
  };

  const stats = [
    { label: 'Pesanan aktif', value: String(metrics.activeOrders) },
    { label: 'Anggota', value: String(metrics.members) },
    { label: 'Grup terbuka', value: String(metrics.openGroups) },
    { label: 'Total ongkir', value: formatRupiah(metrics.totalFees) },
  ];

  return (
    <>
      <div className="waybill">
        <Strip id="beranda" />
        <div className="waybill__body">
          <section className="section head" aria-label="Ringkasan grup">
            <h1>
              <span className="line"><span>Satu ongkir,</span></span>
              <span className="line"><span>dibagi rata.</span></span>
            </h1>
            <Stamp>{metrics.activeOrders} pesanan jalan</Stamp>
          </section>

          <section className="stats section--tint" aria-label="Angka grup" style={{ borderBottom: 'var(--rule)' }}>
            {stats.map((s) => (
              <div key={s.label}>
                <p className="label">{s.label}</p>
                <p className="value">{s.value}</p>
              </div>
            ))}
          </section>

          <section className="forms">
            <form onSubmit={handleCreate} aria-labelledby="create-heading">
              <h2 id="create-heading" className="title">Buat grup</h2>
              <div className="field-wrap">
                <label htmlFor="group-name">Nama grup</label>
                <input id="group-name" className="field" value={name} onChange={e => setName(e.target.value)} placeholder="Kos Melati Lt. 2" autoComplete="off" />
              </div>
              <div className="field-wrap">
                <label htmlFor="group-location">Lokasi pengiriman</label>
                <input id="group-location" className="field" value={loc} onChange={e => setLoc(e.target.value)} placeholder="Jl. Melati No. 22" autoComplete="off" />
              </div>
              <div className="field-wrap">
                <label htmlFor="group-creator">Nama Anda</label>
                <input id="group-creator" className="field" value={creator} onChange={e => setCreator(e.target.value)} placeholder="Nama Anda" autoComplete="name" />
              </div>
              <button type="submit" className="btn">Buat grup</button>
            </form>

            <form onSubmit={handleJoin} aria-labelledby="join-heading">
              <h2 id="join-heading" className="title">Gabung grup</h2>
              <div className="field-wrap">
                <label htmlFor="join-id">ID grup</label>
                <input id="join-id" className="field" value={joinId} onChange={e => setJoinId(e.target.value)} placeholder="kos-melati-lt-2" autoComplete="off" />
              </div>
              <div className="field-wrap">
                <label htmlFor="join-name">Nama Anda</label>
                <input id="join-name" className="field" value={joinName} onChange={e => setJoinName(e.target.value)} placeholder="Nama Anda" autoComplete="name" />
              </div>
              <button type="submit" className="btn btn--plain">Gabung</button>
            </form>
          </section>

          <p role="status" aria-live="polite" className={notice ? 'notice' : 'sr-only'}>
            {notice && <Check size={18} aria-hidden="true" />}
            {notice}
          </p>
        </div>
      </div>

      <section className="waybill" aria-labelledby="groups-heading">
        <Strip id="manifest" compact />
        <div className="waybill__body">
          <div className="section">
            <h2 id="groups-heading" className="title">Grup aktif</h2>
          </div>
          {groups.length > 0 ? (
            <ul className="manifest">
              {groups.map((g) => (
                <li key={g.id}>
                  <Link href={`/group/${g.id}`} className="manifest__row">
                    <span className="resi-no resi-no--sm">{resiNumber(g.id)}</span>
                    <span>
                      <span className="manifest__name">{g.name}</span>
                      <span className="label" style={{ display: 'block' }}>
                        {g.members.length} anggota{g.activeOrder ? `, ongkir ${formatRupiah(g.activeOrder.deliveryFee)}` : ''}
                      </span>
                    </span>
                    <span className={g.activeOrder ? 'tag tag--live' : 'tag'}>{g.activeOrder ? 'Dipesan' : 'Terbuka'}</span>
                    <ArrowRight className="go" size={20} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Belum ada grup. Buat satu di atas untuk mulai patungan ongkir.</p>
          )}
        </div>
      </section>
    </>
  );
}
