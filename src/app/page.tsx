'use client';

import Link from 'next/link';
import { useState, useMemo, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { Field } from '@/components/field';
import { StatusTag } from '@/components/status-tag';
import { GroupBoard } from '@/components/group-board';
import { formatRupiah, groupStatus, nextStep, useHyperDeliveryStore } from '@/lib/store';

export default function HomePage() {
  const router = useRouter();
  const groups = useHyperDeliveryStore((s) => s.groups);
  const createGroup = useHyperDeliveryStore((s) => s.createGroup);
  const joinGroup = useHyperDeliveryStore((s) => s.joinGroup);

  const [name, setName] = useState('');
  const [loc, setLoc] = useState('');
  const [creator, setCreator] = useState('');
  const [joinId, setJoinId] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinOpen, setJoinOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const metrics = useMemo(() => ({
    activeOrders: groups.filter((g) => g.activeOrder?.state === 'dipesan').length,
    members: groups.reduce((s, g) => s + g.members.length, 0),
    collecting: groups.filter((g) => g.activeOrder?.state === 'kumpul').length,
    openGroups: groups.filter((g) => !g.activeOrder).length,
    totalFees: groups.reduce((s, g) => s + (g.activeOrder?.state === 'dipesan' ? g.activeOrder.deliveryFee : 0), 0),
  }), [groups]);

  const createErr = {
    name: name.trim() === '' ? 'Nama grup wajib diisi.' : name.trim().length > 40 ? 'Nama grup maksimal 40 huruf.' : '',
    creator: creator.trim() === '' ? 'Nama kamu wajib diisi.' : creator.trim().length > 30 ? 'Nama maksimal 30 huruf.' : '',
  };
  const createReason = createErr.name || createErr.creator;
  const createShownErr = (touched.name && createErr.name) || (touched.creator && createErr.creator);

  const idShape = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const joinErr = {
    id: joinId.trim() === '' ? 'ID grup wajib diisi.'
      : !idShape.test(joinId.trim()) ? 'ID grup hanya huruf kecil, angka, dan tanda hubung, contoh kos-melati-lt-2.'
      : !groups.some((g) => g.id === joinId.trim()) ? 'ID grup ini tidak ketemu. Salin persis dari yang dibagikan.' : '',
    name: joinName.trim() === '' ? 'Nama kamu wajib diisi.' : joinName.trim().length > 30 ? 'Nama maksimal 30 huruf.' : '',
  };
  const joinReason = joinErr.id || joinErr.name;
  const joinShownErr = (touched.joinId && joinErr.id) || (touched.joinName && joinErr.name);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (createReason) return;
    const id = createGroup({ name: name.trim(), location: loc.trim(), creator: creator.trim() });
    setName(''); setLoc(''); setCreator(''); setTouched({});
    setNotice('Grup jadi. Membuka grupnya…');
    router.push(`/group/${id}?baru=1`);
  };

  const handleJoin = (e: FormEvent) => {
    e.preventDefault();
    if (joinReason) return;
    const id = joinId.trim();
    joinGroup(id, joinName);
    setJoinId(''); setJoinName(''); setTouched({});
    setNotice('Kamu sudah masuk grup. Membuka grupnya…');
    router.push(`/group/${id}?gabung=1`);
  };

  return (
    <div className="page">
      <section className="page__lead" aria-label="Kilat">
        <h1 className="is-home">
          <span className="line"><span>Satu ongkir,</span></span>
          <span className="line"><span>dibagi rata.</span></span>
        </h1>
        <p className="lead-note">Satu kurir, satu ongkir, semua ikut bayar. Struknya langsung jadi.</p>
        <button
          type="button"
          className="btn lead-cta"
          onClick={() => {
            document.getElementById('create-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            document.getElementById('group-name')?.focus({ preventScroll: true });
          }}
        >
          <Plus size={20} strokeWidth={3} aria-hidden="true" />
          Buat grup baru
        </button>
        <figure className="lead-art">
          <img
            src="/kurir-1034.webp"
            srcSet="/kurir-517.webp 517w, /kurir-1034.webp 1034w"
            sizes="(min-width: 961px) 480px, 100vw"
            width={1034}
            height={346}
            loading="eager"
            decoding="async"
            alt="Tiga struk kuning bersambung: kotak mi, skuter kurir dengan boks antar, dan wadah makanan."
          />
        </figure>
        <GroupBoard />
      </section>

      <div className="receipts">
        <section className="receipt receipt--narrow-only" aria-labelledby="groups-heading">
          <div className="r-sec">
            <h2 id="groups-heading" className="title title--caps">Grup aktif</h2>
          </div>
          {groups.length > 0 ? (
            <ul className="manifest">
              {groups.map((g) => (
                <li key={g.id}>
                  <Link href={`/group/${g.id}`} className="manifest__row">
                    <span>
                      <span className="manifest__name">{g.name}</span>
                      <StatusTag kind={groupStatus(g).kind} label={groupStatus(g).label} />
                      <span className="manifest__meta">
                        {g.activeOrder ? `${g.activeOrder.store}, ${g.members.length} anggota, ongkir ${formatRupiah(g.activeOrder.deliveryFee)}` : `${g.members.length} anggota, belum ada pesanan`}
                      </span>
                      <span className="manifest__next">{nextStep(g)}</span>
                    </span>
                    <span className="go go--icon" aria-hidden="true"><ArrowRight size={22} strokeWidth={2.5} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Belum ada grup. Buat satu di bawah untuk mulai patungan ongkir.</p>
          )}
        </section>
        <div className="receipt">
          <div className="r-sec r-head">
            <span className="label label--strong">Grup baru</span>
          </div>

          <form onSubmit={handleCreate} className="r-sec form" aria-labelledby="create-heading" noValidate>
            <h2 id="create-heading" className="title">Buat grup</h2>
            <Field id="group-name" label="Nama grup" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => touch('name')} placeholder="Contoh: Kos Melati Lt. 2" autoComplete="off" error={touched.name ? createErr.name : ''} />
            <Field id="group-location" label="Antar ke" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="Contoh: Jl. Melati No. 22" autoComplete="off" />
            <Field id="group-creator" label="Nama kamu" value={creator} onChange={(e) => setCreator(e.target.value)} onBlur={() => touch('creator')} placeholder="Contoh: Wulan" autoComplete="name" error={touched.creator ? createErr.creator : ''} />
            <button type="submit" className="btn btn--block" disabled={Boolean(createReason)}>Buat grup</button>
            {createReason && !createShownErr ? <p className="why">Isi nama grup dan nama kamu untuk membuat grup.</p> : null}
          </form>

          <form onSubmit={handleJoin} className="r-sec form" aria-labelledby="join-heading" noValidate>
            <h2 id="join-heading" className="title">Gabung grup</h2>
            <button
              type="button"
              className="btn btn--plain join-open"
              aria-expanded={joinOpen}
              aria-controls="join-fields"
              onClick={() => {
                setJoinOpen(true);
                window.setTimeout(() => document.getElementById('join-id')?.focus(), 0);
              }}
            >
              Punya ID grup?
              <ArrowRight size={20} strokeWidth={2.5} aria-hidden="true" />
            </button>
            <div id="join-fields" className="form" hidden={!joinOpen}>
            <Field id="join-id" label="ID grup" figure value={joinId} onChange={(e) => setJoinId(e.target.value)} onBlur={() => touch('joinId')} placeholder="Contoh: kos-melati-lt-2" className="field--id" autoComplete="off" error={touched.joinId ? joinErr.id : ''} />
            <Field id="join-name" label="Nama kamu" value={joinName} onChange={(e) => setJoinName(e.target.value)} onBlur={() => touch('joinName')} placeholder="Contoh: Tiara" autoComplete="name" error={touched.joinName ? joinErr.name : ''} />
            <button type="submit" className="btn btn--plain btn--block" disabled={Boolean(joinReason)}>Gabung</button>
            {joinReason && !joinShownErr ? <p className="why">Isi ID grup dan nama kamu untuk gabung.</p> : null}
            </div>
          </form>

          <section className="r-sec" aria-label="Angka grup">
            <dl className="rows" style={{ marginTop: 0 }}>
              <div><dt>Pesanan berjalan</dt><dd className="fig">{metrics.activeOrders}</dd></div>
              <div><dt>Kumpul titipan</dt><dd className="fig">{metrics.collecting}</dd></div>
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

      </div>
    </div>
  );
}
