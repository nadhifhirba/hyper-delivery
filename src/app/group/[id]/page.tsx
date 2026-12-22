'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, ChevronDown, Copy, Lock, Send, X } from 'lucide-react';
import { Field, moneyText, normalizeAmount, numberError, shortAmount, typeRupiah } from '@/components/field';
import { GroupBoard } from '@/components/group-board';
import { ReceiptHead } from '@/components/receipt';
import { StatusTag } from '@/components/status-tag';
import { Tally } from '@/components/tally';
import { useStoreHydrated } from '@/components/store-sync';
import { buildWhatsAppSummary, calculateSplit, formatRupiah, groupStatus, shareFor, useHyperDeliveryStore, type DeliveryItem } from '@/lib/store';

export default function GroupDetailPage() {
  const params = useParams<{ id: string }>();
  const groupId = params.id;
  const search = useSearchParams();
  const welcome = search.get('baru') ? 'Grup jadi. Salin ID di bawah dan bagikan ke anggota, lalu mulai pesanan.'
    : search.get('gabung') ? 'Kamu sudah masuk grup. Titip item di bawah.' : '';

  const group = useHyperDeliveryStore((state) => state.groups.find((entry) => entry.id === groupId));
  const startOrder = useHyperDeliveryStore((state) => state.startOrder);
  const updateDeliveryFee = useHyperDeliveryStore((state) => state.updateDeliveryFee);
  const addItem = useHyperDeliveryStore((state) => state.addItem);
  const completeOrder = useHyperDeliveryStore((state) => state.completeOrder);
  const removeItem = useHyperDeliveryStore((state) => state.removeItem);
  const restoreItem = useHyperDeliveryStore((state) => state.restoreItem);
  const lockOrder = useHyperDeliveryStore((state) => state.lockOrder);
  const unlockOrder = useHyperDeliveryStore((state) => state.unlockOrder);
  const hydrated = useStoreHydrated();

  const [platform, setPlatform] = useState('GoFood');
  const [storeName, setStoreName] = useState('');
  const [deliveryFeeDraft, setDeliveryFeeDraft] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPerson, setItemPerson] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [status, setStatus] = useState('');
  const [confirmDone, setConfirmDone] = useState(false);
  const [feeLive, setFeeLive] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [removed, setRemoved] = useState<{ item: DeliveryItem; index: number } | null>(null);
  const [idCopied, setIdCopied] = useState(false);
  const [otherPerson, setOtherPerson] = useState(false);
  const [added, setAdded] = useState('');
  const [freshKey, setFreshKey] = useState('');

  const split = useMemo(() => (group?.activeOrder ? calculateSplit(group.activeOrder) : null), [group]);
  const summary = useMemo(() => {
    if (!group?.activeOrder) return '';
    return buildWhatsAppSummary(group, group.activeOrder);
  }, [group]);

  const groupName = group?.name;
  useEffect(() => {
    if (groupName) document.title = `${groupName} · Kilat`;
  }, [groupName]);

  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), 8000);
    return () => window.clearTimeout(timer);
  }, [removed]);

  if (!group && !hydrated) {
    return <div className="page page--group" aria-busy="true" />;
  }

  if (!group) {
    return (
      <div className="page">
        <section className="page__lead">
          <h1>Grup<br />hilang.</h1>
        </section>
        <div className="receipts">
          <div className="receipt">
            <div className="r-sec">
              <p className="title">Grup tidak ditemukan</p>
              <p className="sub">ID <span className="fig">{decodeURIComponent(groupId)}</span> tidak terdaftar. Cek lagi ID grupnya.</p>
              <Link href="/" className="back" style={{ marginTop: 16, marginBottom: 0 }}><ArrowLeft size={18} aria-hidden="true" />Kembali ke beranda</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));
  const feeRange = { label: 'Ongkir', min: 0, max: 200000 };
  const startErr = {
    store: storeName.trim() === '' ? 'Nama toko wajib diisi.' : '',
    fee: numberError(deliveryFeeDraft, feeRange),
  };
  const startReason = startErr.store || startErr.fee;
  const itemErr = {
    name: itemName.trim() === '' ? 'Nama item wajib diisi.' : '',
    person: itemPerson.trim() === '' ? (otherPerson ? 'Nama pemesan wajib diisi.' : 'Pilih pemesan.') : '',
    price: numberError(itemPrice, { label: 'Harga', min: 1, max: 5000000 }).replace('Harga minimal 1.', 'Harga minimal Rp 1.'),
  };
  const priceShown = touched.iprice || itemPrice.trim() !== '';
  const shortPrice = shortAmount(itemPrice);
  const itemReason = itemErr.name || itemErr.person || itemErr.price;
  const itemPristine = itemName === '' && itemPerson === '' && itemPrice === '';
  const feeShown = touched.fee || deliveryFeeDraft.trim() !== '';
  const startShownErr = (touched.store && startErr.store) || (feeShown && startErr.fee);
  const itemShownErr = (touched.iname && itemErr.name) || (touched.iperson && itemErr.person) || (priceShown && itemErr.price);
  const liveFeeErr = feeLive === null ? '' : numberError(feeLive, feeRange);

  const handleStartOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (startReason) return;
    startOrder(group.id, {
      platform,
      store: storeName.trim(),
      deliveryFee: Number(normalizeAmount(deliveryFeeDraft)),
    });
    setStatus('Pesanan dimulai. Sekarang masukkan item.');
    setStoreName('');
    setDeliveryFeeDraft('');
    setTouched((t) => ({ ...t, store: false, fee: false }));
  };

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (itemReason) return;
    addItem(group.id, {
      name: itemName.trim(),
      person: itemPerson.trim(),
      price: Number(normalizeAmount(itemPrice)),
    });
    setItemName('');
    setItemPerson('');
    setOtherPerson(false);
    setItemPrice('');
    setTouched((t) => ({ ...t, iname: false, iperson: false, iprice: false }));
    setRemoved(null);
    setStatus('');
    setAdded(`${itemName.trim()} masuk ke struk.`);
    setFreshKey(`${itemPerson.trim()}|${itemName.trim()}`);
  };

  const handleRemove = (item: DeliveryItem) => {
    const index = group.activeOrder?.items.findIndex((entry) => entry.id === item.id) ?? -1;
    if (index < 0 || !removeItem(group.id, item.id)) return;
    setAdded('');
    setRemoved({ item, index });
    setStatus('');
  };

  const handleUndo = () => {
    if (!removed) return;
    restoreItem(group.id, removed.item, removed.index);
    setRemoved(null);
    setStatus(`${removed.item.name} kembali ke struk.`);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(group.id).then(
      () => { setIdCopied(true); setTimeout(() => setIdCopied(false), 2400); },
      () => setStatus('Gagal menyalin ID. Tekan lama ID-nya untuk menyalin manual.'),
    );
  };

  const handleLock = () => {
    lockOrder(group.id);
    setAdded('');
    setFeeLive(null);
    setRemoved(null);
    setConfirmDone(false);
    setStatus('Item dan ongkir dikunci. Struk ini yang dipakai untuk tagihan.');
  };

  const handleUnlock = () => {
    unlockOrder(group.id);
    setStatus('Kunci dibuka. Item dan ongkir bisa diubah lagi.');
  };

  const handleFeeChange = (raw: string) => {
    if (group.activeOrder?.state === 'dipesan') return;
    const value = typeRupiah(raw);
    setFeeLive(value);
    if (group.activeOrder && !numberError(value, feeRange)) {
      updateDeliveryFee(group.id, Number(normalizeAmount(value)));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summary).then(
      () => setStatus('Teks WhatsApp sudah disalin.'),
      () => setStatus('Gagal menyalin. Buka teksnya dan salin manual.'),
    );
  };

  const waHref = summary ? `https://wa.me/?text=${encodeURIComponent(summary)}` : '#';
  const order = group.activeOrder;
  const idle = order && split ? group.members.filter((m) => !split.participants.includes(m)) : [];
  const longName = group.name.length > 14;
  const joined = split ? split.participants.length : 0;
  const inviteHref = (member: string) => {
    if (!order) return '#';
    const now = shareFor(order.deliveryFee, joined);
    const next = shareFor(order.deliveryFee, joined + 1);
    const lines = [
      `Hai ${member}, kami lagi pesan ${order.store} lewat ${order.platform}, antar ke ${group.location || group.name}.`,
      joined > 0
        ? `Ongkir ${formatRupiah(order.deliveryFee)} sekarang dibagi ${joined} orang, ${formatRupiah(now)} per orang. Kalau kamu ikut, turun jadi ${formatRupiah(next)} per orang.`
        : `Ongkir ${formatRupiah(order.deliveryFee)}. Kalau kamu ikut, ongkirnya dibagi dan jadi lebih ringan.`,
      `Mau titip apa? Kabari sebelum pesanannya ditutup.`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };
  const canClose = Boolean(order && order.items.length > 0);
  const locked = order?.state === 'dipesan';
  const st = groupStatus(group);

  const infoCard = (
    <div className="receipt receipt--info">
      <ReceiptHead title="Kilat" />
      {welcome ? <p className="notice notice--top" role="status"><Check size={18} aria-hidden="true" />{welcome}</p> : null}
      <section className="r-sec">
        <div className="r-head">
          <h2 className="title">{order ? <>{order.store}<span className="title__via"> · {order.platform}</span></> : 'Belum ada pesanan'}</h2>
          <StatusTag kind={st.kind} label={st.label} />
        </div>
        {order ? (
          <p className="state-line">
            {locked ? <><Lock size={16} aria-hidden="true" />Sudah dipesan lewat {order.platform}. Item dan ongkir dikunci, tagihan tidak berubah lagi.</> : <>Anggota masih bisa menitip item sebelum dipesan.</>}
          </p>
        ) : null}
        <div className="id-row">
          <span className="id-pair">
            <span className="label id-label">ID grup</span>
            <span className="fig id-line">{group.id}</span>
          </span>
          <button type="button" className="btn btn--plain btn--sm" onClick={handleCopyId} aria-live="polite">
            {idCopied ? 'Tersalin' : <>Salin ID<span className="fig id-inline"> {group.id}</span></>}
            <Copy size={16} aria-hidden="true" />
          </button>
        </div>
        <dl className="rows">
          <div><dt>Anggota</dt><dd className="fig">{group.members.length}</dd></div>
          <div>
            <dt>Ongkir</dt>
            <dd className="fig">
              {order ? (locked ? formatRupiah(order.deliveryFee) : <>{formatRupiah(order.deliveryFee)}<a href="#fee-live" className="btn btn--plain btn--sm fee-edit" aria-label="Ubah ongkir">Ubah</a></>) : 'Belum diisi'}
            </dd>
          </div>
          <div><dt>Ikut bayar</dt><dd className="fig">{split ? split.participants.length : 0} dari {group.members.length} orang</dd></div>
        </dl>
        <div className="members" aria-label="Anggota grup">
          {group.members.map((member) => (
            idle.includes(member)
              ? <span key={member} className="tag tag--idle">{member}<span className="sr-only">, </span><span className="tag__note">belum pesan</span></span>
              : <span key={member} className="tag">{member}</span>
          ))}
        </div>
      </section>
      {!order ? (
        <>
          <form onSubmit={handleStartOrder} className="r-sec form" aria-labelledby="start-heading">
            <h2 id="start-heading" className="title">Mulai pesanan</h2>
            <div className="field-wrap">
              <label htmlFor="platform">Platform</label>
              <select id="platform" value={platform} onChange={(event) => setPlatform(event.target.value)} className="field">
                <option>GoFood</option>
                <option>GrabFood</option>
                <option>ShopeeFood</option>
                <option>Kurir Lokal</option>
              </select>
            </div>
            <Field id="store" label="Toko atau restoran" value={storeName} onChange={(event) => setStoreName(event.target.value)} onBlur={() => touch('store')} placeholder="Contoh: Ayam Bakar Pak Ujang" error={touched.store ? startErr.store : ''} />
            <Field id="fee-start" label="Ongkir" figure value={deliveryFeeDraft} onChange={(event) => setDeliveryFeeDraft(typeRupiah(event.target.value))} onBlur={() => touch('fee')} inputMode="numeric" placeholder="Contoh: Rp 17.500" error={feeShown ? startErr.fee : ''} />
            <button type="submit" className="btn btn--block" disabled={Boolean(startReason)}>Mulai pesanan</button>
            {startReason && !startShownErr ? <p className="why">Isi nama toko dan ongkir untuk mulai.</p> : null}
          </form>

          <div className="r-sec">
            <h2 className="title">Cara kerja</h2>
            <ol className="step-list">
              <li>Buka pesanan baru dari grup ini.</li>
              <li>Tiap orang menitip item, struk langsung terhitung.</li>
              <li>Setelah dipesan di aplikasi, kunci item supaya tagihan tidak berubah.</li>
              <li>Kirim struk ke WhatsApp, lalu tutup pesanan saat makanan sampai.</li>
            </ol>
          </div>
          <p role="status" aria-live="polite" className={status ? 'notice' : 'sr-only'}>{status}</p>
        </>
      ) : null}
    </div>
  );

  if (!order || !split) {
    return (
      <div className="page">
        <section className="page__lead" aria-label="Grup">
          <Link href="/" className="back"><ArrowLeft size={18} aria-hidden="true" />Semua grup</Link>
          <h1 className={longName ? 'is-long' : undefined}>{group.name}</h1>
          <p className="lead-note">{group.location}</p>
          <GroupBoard currentId={group.id} title="Grup lain" />
        </section>
        <div className="receipts">{infoCard}</div>
      </div>
    );
  }

  return (
    <div className="page page--group">
      <section className="page__lead" aria-label="Grup">
        <Link href="/" className="back"><ArrowLeft size={18} aria-hidden="true" />Semua grup</Link>
        <h1 className={longName ? 'is-long' : undefined}>{group.name}</h1>
        <p className="lead-note">{group.location}</p>
      </section>

      <div className="receipts receipts--order">
        {infoCard}

        <div className="receipt receipt--bill">
          <section className="r-sec" aria-labelledby="bill-heading">
            <div className="r-head">
              <h2 id="bill-heading" className="title">Struk</h2>
              {locked ? <StatusTag kind="ordered" label="Dikunci" /> : null}
            </div>
            <div style={{ marginTop: 16 }}>
              {split.breakdown.map((row) => (
                <div key={row.person} className="bill-row">
                  <div className="bill-row__head">
                    <span>{row.person}</span>
                    <span className="fig"><Tally value={row.total} format={formatRupiah} /></span>
                  </div>
                  <dl>
                    {row.items.map((item) => (
                      <div key={item.id} className={freshKey === `${item.person}|${item.name}` ? 'is-fresh' : undefined}>
                        <dt>{item.name}</dt>
                        <dd className="fig">
                          {formatRupiah(item.price)}
                          {locked ? null : (
                            <button type="button" className="bill-x" onClick={() => handleRemove(item)} aria-label={`Hapus ${item.name} milik ${row.person}`}>
                              <X size={18} strokeWidth={2.5} aria-hidden="true" />
                            </button>
                          )}
                        </dd>
                      </div>
                    ))}
                    <div>
                      <dt>Ongkir</dt>
                      <dd className="fig"><Tally value={row.deliveryShare} format={formatRupiah} /></dd>
                    </div>
                  </dl>
                </div>
              ))}
              {split.breakdown.length === 0 && <p className="sub">Belum ada item. Tambahkan item, struknya langsung terhitung.</p>}
            </div>
            {removed ? createPortal(
              <p className="undo undo--toast" role="status">
                {removed.item.name} milik {removed.item.person} dihapus dari struk.
                <button type="button" className="undo__btn" onClick={handleUndo}>Kembalikan</button>
              </p>,
              document.body,
            ) : null}
            {split.breakdown.length > 0 && (
              <dl className="rows">
                <div><dt>Item</dt><dd className="fig">{formatRupiah(split.totalItems)}</dd></div>
                <div><dt>Ongkir</dt><dd className="fig">{formatRupiah(order.deliveryFee)}</dd></div>
                <div className="grand"><dt>Total</dt><dd className="fig"><Tally value={split.grandTotal} format={formatRupiah} /></dd></div>
                {joined > 1 ? <div className="saved"><dt>Hemat per orang</dt><dd className="fig"><Tally value={order.deliveryFee - split.deliveryShare} format={formatRupiah} /></dd><dd className="saved__vs">vs ongkir sendiri <span className="fig">{formatRupiah(order.deliveryFee)}</span></dd></div> : null}
              </dl>
            )}
          </section>

          <section className="r-sec" aria-labelledby="wa-heading">
            <h2 id="wa-heading" className="title">Kirim ke grup</h2>
            <details className="wa-box">
              <summary>Lihat teks WhatsApp<ChevronDown className="wa-box__chev" size={18} aria-hidden="true" /></summary>
              <label htmlFor="summary" className="sr-only">Teks WhatsApp siap kirim</label>
              <textarea id="summary" readOnly value={summary} className="field" rows={Math.min(summary.split('\n').length + 1, 14)} />
            </details>
            <div className="btn-row">
              {split.breakdown.length > 0 ? (
                <a href={waHref} target="_blank" rel="noreferrer" className="btn">
                  Kirim ke WhatsApp
                  <Send size={18} aria-hidden="true" />
                </a>
              ) : (
                <button type="button" className="btn" disabled>Kirim ke WhatsApp</button>
              )}
              <button type="button" onClick={handleCopy} className="btn btn--plain" disabled={!summary}>
                Salin teks
                <Copy size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="btn-row">
              {!locked ? (
                <>
                  <button type="button" onClick={handleLock} className="btn btn--plain" disabled={!canClose} aria-describedby="lock-why">
                    <Lock size={18} aria-hidden="true" />
                    Sudah dipesan, kunci item
                  </button>
                  <p id="lock-why" className="why">
                    {canClose ? 'Tekan setelah pesanan dibuat di aplikasi. Item tidak bisa ditambah atau dihapus lagi.' : 'Belum bisa dikunci. Tambahkan minimal satu item dulu.'}
                  </p>
                </>
              ) : confirmDone ? (
                <>
                  <button type="button" onClick={() => { completeOrder(group.id); setConfirmDone(false); setFeeLive(null); setRemoved(null); }} className="btn btn--danger">Ya, tutup pesanan</button>
                  <button type="button" onClick={() => setConfirmDone(false)} className="btn btn--plain">Batal</button>
                  <p className="why">Pesanan pindah ke Riwayat dan grup siap untuk pesanan berikutnya.</p>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => setConfirmDone(true)} className="btn btn--plain">Tutup pesanan</button>
                  <p className="why">Tutup setelah makanan sampai dan semua sudah transfer.</p>
                </>
              )}
            </div>
          </section>
        </div>

        <div className="receipt receipt--work">
          {locked ? (
            <section className="r-sec locked" aria-labelledby="locked-heading">
              <h2 id="locked-heading" className="title"><Lock size={20} aria-hidden="true" /> Item dikunci</h2>
              <p className="sub">Pesanan sudah dibuat lewat {order.platform}, jadi item dan ongkir tidak bisa diubah lagi.</p>
              <button type="button" className="btn btn--plain" onClick={handleUnlock}>Buka kunci</button>
              <p className="why">Buka kunci hanya kalau ada item yang ketinggalan atau ongkir di aplikasi berbeda.</p>
            </section>
          ) : (
            <form onSubmit={handleAddItem} className="r-sec form" aria-labelledby="item-heading">
              <h2 id="item-heading" className="title">Tambah item</h2>
              <Field id="item-name" label="Item" value={itemName} onChange={(event) => setItemName(event.target.value)} onBlur={() => touch('iname')} placeholder="Contoh: Nasi Goreng Kampung" error={touched.iname ? itemErr.name : ''} />
              <fieldset className="field-wrap who">
                <legend>Pemesan</legend>
                <div className="who__chips">
                  {group.members.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="who__chip"
                      aria-pressed={!otherPerson && itemPerson === m}
                      onClick={() => { setOtherPerson(false); setItemPerson(m); }}
                    >
                      <span>{m}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="who__chip who__chip--other"
                    aria-pressed={otherPerson}
                    onClick={() => { setOtherPerson(true); setItemPerson(''); }}
                  >
                    <span>Orang lain</span>
                  </button>
                </div>
              </fieldset>
              {otherPerson ? (
                <Field id="item-person" label="Nama pemesan baru" value={itemPerson} onChange={(event) => setItemPerson(event.target.value)} onBlur={() => touch('iperson')} autoFocus error={touched.iperson ? itemErr.person : ''} />
              ) : null}
              <Field id="item-price" label="Harga" figure value={itemPrice} onChange={(event) => setItemPrice(typeRupiah(event.target.value))} onBlur={() => touch('iprice')} inputMode="text" placeholder="Contoh: Rp 27.500 atau 27,5rb" error={priceShown ? itemErr.price : ''} hint={shortPrice !== null && !itemErr.price ? `Tercatat ${formatRupiah(shortPrice)}` : undefined} />
              <button type="submit" className="btn btn--block" disabled={Boolean(itemReason)}>Tambah item</button>
              <p className={added && itemPristine ? 'why why--slot why--done' : 'why why--slot'} aria-live="polite">
                {added && itemPristine ? (
                  <><Check size={18} aria-hidden="true" />{added}</>
                ) : itemReason && !itemShownErr ? (
                  itemPristine ? 'Isi item, pilih pemesan, dan isi harga untuk menambah ke struk.' : `Belum lengkap: ${[itemErr.name && 'item', itemErr.person && 'pemesan', itemErr.price && 'harga'].filter(Boolean).join(', ')}.`
                ) : null}
              </p>
            </form>
          )}

          <section className="r-sec" aria-labelledby="split-heading">
            <h2 id="split-heading" className="title">Ongkir dibagi rata</h2>
            <div style={{ marginTop: 12 }}>
              <Field id="fee-live" label={locked ? 'Ongkir, dikunci' : 'Ongkir'} figure value={locked ? moneyText(order.deliveryFee) : feeLive ?? moneyText(order.deliveryFee)} onChange={(event) => handleFeeChange(event.target.value)} inputMode="numeric" error={locked ? '' : liveFeeErr} readOnly={locked} aria-readonly={locked || undefined} className={locked ? 'field--locked' : undefined} />
            </div>
            <p className="rule-note">
              {split.participants.length > 0 ? (
                <>
                  <span className="fig">{formatRupiah(order.deliveryFee)} ÷ {split.participants.length}</span> = <span className="fig share"><Tally value={split.deliveryShare} format={formatRupiah} /></span> per orang.
                  {split.remainder > 0 && <> Sisa <span className="fig">{formatRupiah(split.remainder)}</span> masuk ke tagihan {split.participants.slice(0, split.remainder).join(', ')}.</>}
                  {idle.length > 0 && <> {idle.join(', ')} belum pesan, jadi belum kena ongkir.</>}
                </>
              ) : (
                <>Ongkir baru dibagi setelah ada item. Yang belum pesan tidak ikut bayar ongkir.</>
              )}
              {!locked && liveFeeErr && <> Struk tetap memakai ongkir <span className="fig">{formatRupiah(order.deliveryFee)}</span> sampai angka baru benar.</>}
            </p>
            {locked ? null : idle.length > 0 || joined === 0 ? (
              <div className="invite" aria-labelledby="invite-heading">
                <h3 id="invite-heading" className="invite__title">Ajak satu lagi, ongkir turun</h3>
                <ul className="invite__list">
                  {(joined === 0 ? group.members : idle).map((member) => (
                    <li key={member} className="invite__row">
                      <span className="invite__who">
                        <span className="invite__name">{member}</span>
                        <span className="invite__math">
                          {joined === 0
                            ? <>Belum ada yang pesan. Ajak duluan supaya ongkir bisa dibagi.</>
                            : <>Kalau ikut, ongkir per orang <span className="fig">{formatRupiah(shareFor(order.deliveryFee, joined))}</span> jadi <span className="fig">{formatRupiah(shareFor(order.deliveryFee, joined + 1))}</span>.</>}
                        </span>
                      </span>
                      <a className="btn btn--plain invite__btn" href={inviteHref(member)} target="_blank" rel="noreferrer">
                        Ajak<span className="sr-only"> {member} lewat WhatsApp</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="invite__done">Semua anggota sudah ikut pesan, ongkirnya sudah dibagi paling ringan.</p>
            )}
          </section>
          <p role="status" aria-live="polite" className={status ? 'notice' : 'sr-only'}>{status}</p>
        </div>

      </div>
    </div>
  );
}
