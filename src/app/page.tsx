'use client';

import Link from 'next/link';
import { useState, useMemo, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ReceiptHead } from '@/components/receipt';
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
    activeOrders: groups.filter((g) => g.activeOrder).length,
    members: groups.reduce((s, g) => s + g.members.length, 0),
    openGroups: groups.filter((g) => !g.activeOrder).length,
    totalFees: groups.reduce((s, g) => s + (g.activeOrder?.deliveryFee ?? 0), 0),
  }), [groups]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !creator.trim()) {
      setNotice('Isi nama grup dan nama kamu dulu.');
      return;
    }
    const id = createGroup({ name: name.trim(), location: loc.trim(), creator: creator.trim() });
    setName(''); setLoc(''); setCreator('');
    setNotice(`Grup jadi. Bagikan ID ini ke anggota: ${id}`);
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    const id = joinId.trim();
    if (!id || !joinName.trim()) {
      setNotice('Isi ID grup dan nama kamu dulu.');
      return;
    }
    if (!groups.some((g) => g.id === id)) {
      setNotice('ID grup tidak ketemu. Salin persis dari yang dibagikan.');
      return;
    }
    joinGroup(id, joinName);
    setJoinId(''); setJoinName('');
    setNotice('Kamu sudah masuk grup.');
  };

  return (
    <div className="page">
      <section className="page__lead" aria-label="Kilat">
        <h1>
          <span className="line"><span>Satu ongkir,</span></span>
          <span className="line"><span>dibagi rata.</span></span>
        </h1>
        <p className="lead-note">Satu kurir, satu ongkir, semua ikut bayar. Struknya langsung jadi.</p>
      </section>

      <div className="receipts">
        <div className="receipt">
          <ReceiptHead title="Kilat" meta="9 Des 2026" />
          <section className="r-sec" aria-label="Angka grup">
            <dl className="rows" style={{ marginTop: 0 }}>
              <div><dt>Pesanan berjalan</dt><dd className="fig">{metrics.activeOrders}</dd></div>
              <div><dt>Grup terbuka</dt><dd className="fig">{metrics.openGroups}</dd></div>
              <div><dt>Anggota</dt><dd className="fig">{metrics.members}</dd></div>
              <div className="grand"><dt>Ongkir berjalan</dt><dd className="fig">{formatRupiah(metrics.totalFees)}</dd></div>
            </dl>
          </section>

          <form onSubmit={handleCreate} className="r-sec form" aria-labelledby="create-heading">
            <h2 id="create-heading" className="title">Buat grup</h2>
            <div className="field-wrap">
              <label htmlFor="group-name">Nama grup</label>
              <input id="group-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kos Melati Lt. 2" autoComplete="off" />
            </div>
            <div className="field-wrap">
              <label htmlFor="group-location">Antar ke</label>
              <input id="group-location" className="field" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Jl. Melati No. 22, Jakarta Selatan" autoComplete="off" />
            </div>
            <div className="field-wrap">
              <label htmlFor="group-creator">Nama kamu</label>
              <input id="group-creator" className="field" value={creator} onChange={(e) => setCreator(e.target.value)} placeholder="Wulan" autoComplete="name" />
            </div>
            <button type="submit" className="btn btn--block">Buat grup</button>
          </form>

          <form onSubmit={handleJoin} className="r-sec form" aria-labelledby="join-heading">
            <h2 id="join-heading" className="title">Gabung grup</h2>
            <div className="field-wrap">
              <label htmlFor="join-id">ID grup</label>
              <input id="join-id" className="field fig" value={joinId} onChange={(e) => setJoinId(e.target.value)} placeholder="kos-melati-lt-2" autoComplete="off" />
            </div>
            <div className="field-wrap">
              <label htmlFor="join-name">Nama kamu</label>
              <input id="join-name" className="field" value={joinName} onChange={(e) => setJoinName(e.target.value)} placeholder="Tiara" autoComplete="name" />
            </div>
            <button type="submit" className="btn btn--plain btn--block">Gabung</button>
          </form>

          <p role="status" aria-live="polite" className={notice ? 'notice' : 'sr-only'}>
            {notice && <Check size={18} aria-hidden="true" />}
            {notice}
          </p>
        </div>

        <section className="receipt" aria-labelledby="groups-heading">
          <div className="r-sec">
            <h2 id="groups-heading" className="title">Grup aktif</h2>
          </div>
          {groups.length > 0 ? (
            <ul className="manifest">
              {groups.map((g) => (
                <li key={g.id}>
                  <Link href={`/group/${g.id}`} className="manifest__row">
                    <span>
                      <span className="manifest__name">{g.name}</span>
                      <span className="manifest__meta">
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
        </section>
      </div>
    </div>
  );
}
