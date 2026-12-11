'use client';

import Link from 'next/link';
import { useState, useMemo, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Field } from '@/components/field';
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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const metrics = useMemo(() => ({
    activeOrders: groups.filter((g) => g.activeOrder).length,
    members: groups.reduce((s, g) => s + g.members.length, 0),
    openGroups: groups.filter((g) => !g.activeOrder).length,
    totalFees: groups.reduce((s, g) => s + (g.activeOrder?.deliveryFee ?? 0), 0),
  }), [groups]);

  const liveGroups = groups.filter((g) => g.activeOrder);

  const createErr = {
    name: name.trim() === '' ? 'Nama grup wajib diisi.' : name.trim().length > 40 ? 'Nama grup maksimal 40 huruf.' : '',
    creator: creator.trim() === '' ? 'Nama kamu wajib diisi.' : creator.trim().length > 30 ? 'Nama maksimal 30 huruf.' : '',
  };
  const createReason = createErr.name || createErr.creator;

  const idShape = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const joinErr = {
    id: joinId.trim() === '' ? 'ID grup wajib diisi.'
      : !idShape.test(joinId.trim()) ? 'ID grup hanya huruf kecil, angka, dan tanda hubung, contoh kos-melati-lt-2.'
      : !groups.some((g) => g.id === joinId.trim()) ? 'ID grup ini tidak ketemu. Salin persis dari yang dibagikan.' : '',
    name: joinName.trim() === '' ? 'Nama kamu wajib diisi.' : joinName.trim().length > 30 ? 'Nama maksimal 30 huruf.' : '',
  };
  const joinReason = joinErr.id || joinErr.name;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (createReason) return;
    const id = createGroup({ name: name.trim(), location: loc.trim(), creator: creator.trim() });
    setName(''); setLoc(''); setCreator(''); setTouched({});
    setNotice(`Grup jadi. Bagikan ID ini ke anggota: ${id}`);
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (joinReason) return;
    joinGroup(joinId.trim(), joinName);
    setJoinId(''); setJoinName(''); setTouched({});
    setNotice('Kamu sudah masuk grup.');
  };

  return (
    <div className="page">
      <section className="page__lead" aria-label="Kilat">
        <h1>
          <span className="line"><span>Satu <br className="desk-br" />ongkir,</span></span>
          <span className="line"><span>dibagi <br className="desk-br" />rata.</span></span>
        </h1>
        <p className="lead-note">Satu kurir, satu ongkir, semua ikut bayar. Struknya langsung jadi.</p>
        <section className="lead-board" aria-labelledby="live-heading">
          <h2 id="live-heading" className="lead-board__title">Sedang dipesan</h2>
          {liveGroups.length > 0 ? (
            <ul className="lead-board__list">
              {liveGroups.map((g) => (
                <li key={g.id}>
                  <Link href={`/group/${g.id}`} className="lead-board__row">
                    <span className="lead-board__name">{g.name}</span>
                    <span className="lead-board__meta">
                      {g.activeOrder?.store} lewat {g.activeOrder?.platform}, {g.activeOrder?.items.length ?? 0} item
                    </span>
                    <span className="lead-board__fee fig">{formatRupiah(g.activeOrder?.deliveryFee ?? 0)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lead-board__empty">Belum ada pesanan berjalan. Buka grup dan mulai pesanan dari sana.</p>
          )}
        </section>
      </section>

      <div className="receipts">
        <div className="receipt">
          <ReceiptHead title="Kilat" />

          <form onSubmit={handleCreate} className="r-sec form" aria-labelledby="create-heading" noValidate>
            <h2 id="create-heading" className="title">Buat grup</h2>
            <Field id="group-name" label="Nama grup" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch('name')} placeholder="Contoh: Kos Melati Lt. 2" autoComplete="off" error={touched.name ? createErr.name : ''} />
            <Field id="group-location" label="Antar ke" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Contoh: Jl. Melati No. 22, Jakarta Selatan" autoComplete="off" />
            <Field id="group-creator" label="Nama kamu" value={creator} onChange={(e) => setCreator(e.target.value)} onBlur={() => touch('creator')} placeholder="Contoh: Wulan" autoComplete="name" error={touched.creator ? createErr.creator : ''} />
            <button type="submit" className="btn btn--block" disabled={Boolean(createReason)}>Buat grup</button>
            {createReason ? <p className="why">Belum bisa dibuat. {createReason}</p> : null}
          </form>

          <form onSubmit={handleJoin} className="r-sec form" aria-labelledby="join-heading" noValidate>
            <h2 id="join-heading" className="title">Gabung grup</h2>
            <Field id="join-id" label="ID grup" figure value={joinId} onChange={(e) => setJoinId(e.target.value)} onBlur={() => touch('joinId')} placeholder="Contoh: kos-melati-lt-2" autoComplete="off" error={touched.joinId ? joinErr.id : ''} />
            <Field id="join-name" label="Nama kamu" value={joinName} onChange={(e) => setJoinName(e.target.value)} onBlur={() => touch('joinName')} placeholder="Contoh: Tiara" autoComplete="name" error={touched.joinName ? joinErr.name : ''} />
            <button type="submit" className="btn btn--plain btn--block" disabled={Boolean(joinReason)}>Gabung</button>
            {joinReason ? <p className="why">Belum bisa gabung. {joinReason}</p> : null}
          </form>

          <section className="r-sec" aria-label="Angka grup">
            <dl className="rows" style={{ marginTop: 0 }}>
              <div><dt>Pesanan berjalan</dt><dd className="fig">{metrics.activeOrders}</dd></div>
              <div><dt>Grup terbuka</dt><dd className="fig">{metrics.openGroups}</dd></div>
              <div><dt>Anggota</dt><dd className="fig">{metrics.members}</dd></div>
              <div className="grand"><dt>Ongkir berjalan</dt><dd className="fig">{formatRupiah(metrics.totalFees)}</dd></div>
            </dl>
          </section>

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
