'use client';

import Link from 'next/link';
import { useState, useMemo, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, MapPinHouse, PlusCircle, Users, Truck } from 'lucide-react';
import { formatRupiah, useHyperDeliveryStore } from '@/lib/store';

const metricIds = ['orders', 'members', 'open', 'fees'] as const;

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

  const cards = {
    orders: { label: 'Orders Aktif', value: metrics.activeOrders, icon: Truck, accent: 'accent-orange' },
    members: { label: 'Anggota', value: metrics.members, icon: Users, accent: 'accent-steel' },
    open: { label: 'Grup Terbuka', value: metrics.openGroups, icon: MapPinHouse, accent: 'accent-success' },
    fees: { label: 'Total Ongkir', value: formatRupiah(metrics.totalFees), icon: ArrowRight, accent: 'accent-amber' },
  };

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

  return (
    <div className="space-y-8">
      <section aria-label="Ringkasan grup" className="grid gap-4 sm:grid-cols-4">
        {metricIds.map((id) => {
          const card = cards[id];
          const Icon = card.icon;
          return (
            <div key={id} className="delivery-card text-center">
              <Icon size={20} aria-hidden="true" className={`mx-auto mb-2 ${card.accent}`} />
              <div className="metric-value">{card.value}</div>
              <div className="eyebrow mt-1">{card.label}</div>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 sm:grid-cols-2">
        <form onSubmit={handleCreate} aria-labelledby="create-heading" className="delivery-card delivery-card--flat space-y-3">
          <h2 id="create-heading" className="section-title flex items-center gap-1.5">
            <PlusCircle size={16} aria-hidden="true" className="accent-orange" />
            Buat Grup
          </h2>
          <label className="sr-only" htmlFor="group-name">Nama grup</label>
          <input id="group-name" value={name} onChange={e => setName(e.target.value)} placeholder="Nama grup" autoComplete="off" className="field" />
          <label className="sr-only" htmlFor="group-location">Lokasi pengiriman</label>
          <input id="group-location" value={loc} onChange={e => setLoc(e.target.value)} placeholder="Lokasi pengiriman" autoComplete="off" className="field" />
          <label className="sr-only" htmlFor="group-creator">Nama Anda</label>
          <input id="group-creator" value={creator} onChange={e => setCreator(e.target.value)} placeholder="Nama Anda" autoComplete="name" className="field" />
          <button type="submit" className="btn w-full">Buat Grup</button>
        </form>

        <form onSubmit={handleJoin} aria-labelledby="join-heading" className="delivery-card delivery-card--flat space-y-3">
          <h2 id="join-heading" className="section-title flex items-center gap-1.5">
            <Users size={16} aria-hidden="true" className="accent-steel" />
            Gabung Grup
          </h2>
          <label className="sr-only" htmlFor="join-id">ID grup</label>
          <input id="join-id" value={joinId} onChange={e => setJoinId(e.target.value)} placeholder="ID Grup" autoComplete="off" className="field" />
          <label className="sr-only" htmlFor="join-name">Nama Anda</label>
          <input id="join-name" value={joinName} onChange={e => setJoinName(e.target.value)} placeholder="Nama Anda" autoComplete="name" className="field" />
          <button type="submit" className="btn btn-secondary w-full">Gabung</button>
        </form>

        <p role="status" aria-live="polite" className={`${notice ? 'notice' : 'sr-only'} col-span-full`}>
          {notice && <CheckCircle2 size={14} aria-hidden="true" />}
          {notice || 'Belum ada aksi.'}
        </p>
      </section>

      <section aria-labelledby="groups-heading">
        <h2 id="groups-heading" className="section-title mb-4">Grup Aktif</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <Link key={g.id} href={`/group/${g.id}`} className="delivery-card group">
              <div className="flex items-start justify-between mb-3 gap-3">
                <h3 className="card-title">{g.name}</h3>
                <span className={`status-pill ${g.activeOrder ? 'status-pill--ordering' : 'status-pill--open'}`}>
                  {g.activeOrder ? 'Ordering' : 'Open'}
                </span>
              </div>
              <div className="space-y-1.5 meta">
                <span className="flex items-center gap-1.5"><Users size={11} aria-hidden="true" />{g.members.length} anggota</span>
                {g.activeOrder && <span className="flex items-center gap-1.5"><Truck size={11} aria-hidden="true" />Ongkir: {formatRupiah(g.activeOrder.deliveryFee)}</span>}
              </div>
              <div className="mt-3 flex items-center gap-1 eyebrow accent-orange opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                Buka <ArrowRight size={11} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
        {groups.length === 0 && (
          <p className="body-copy">Belum ada grup. Buat satu di atas untuk mulai patungan ongkir.</p>
        )}
      </section>
    </div>
  );
}
