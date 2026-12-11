'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Copy, Send } from 'lucide-react';
import { Field, normalizeAmount, numberError } from '@/components/field';
import { ReceiptHead } from '@/components/receipt';
import { useStoreHydrated } from '@/components/store-sync';
import { buildWhatsAppSummary, calculateSplit, formatRupiah, useHyperDeliveryStore } from '@/lib/store';

export default function GroupDetailPage() {
  const params = useParams<{ id: string }>();
  const groupId = params.id;

  const group = useHyperDeliveryStore((state) => state.groups.find((entry) => entry.id === groupId));
  const startOrder = useHyperDeliveryStore((state) => state.startOrder);
  const updateDeliveryFee = useHyperDeliveryStore((state) => state.updateDeliveryFee);
  const addItem = useHyperDeliveryStore((state) => state.addItem);
  const completeOrder = useHyperDeliveryStore((state) => state.completeOrder);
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

  const split = useMemo(() => (group?.activeOrder ? calculateSplit(group.activeOrder) : null), [group]);
  const summary = useMemo(() => {
    if (!group?.activeOrder) return '';
    return buildWhatsAppSummary(group, group.activeOrder);
  }, [group]);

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
              <p className="sub">ID ini tidak terdaftar. Cek lagi ID grupnya.</p>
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
    person: itemPerson.trim() === '' ? 'Nama pemesan wajib diisi.' : '',
    price: numberError(itemPrice, { label: 'Harga', min: 1, max: 5000000 }),
  };
  const itemReason = itemErr.name || itemErr.person || itemErr.price;
  const itemPristine = itemName === '' && itemPerson === '' && itemPrice === '';
  const feeShown = touched.fee || deliveryFeeDraft.trim() !== '';
  const startShownErr = (touched.store && startErr.store) || (feeShown && startErr.fee);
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
    setItemPrice('');
    setTouched((t) => ({ ...t, iname: false, iperson: false, iprice: false }));
    setStatus('Item masuk ke struk.');
  };

  const handleFeeChange = (value: string) => {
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
  const canClose = Boolean(order && order.items.length > 0);

  return (
    <div className={order ? 'page page--group' : 'page'}>
      <section className="page__lead" aria-label="Grup">
        <Link href="/" className="back"><ArrowLeft size={18} aria-hidden="true" />Semua grup</Link>
        <h1 className={longName ? 'is-long' : undefined}>{group.name}</h1>
        <p className="lead-note">{group.location}</p>
      </section>

      <div className="receipts">
        <div className="receipt">
          <ReceiptHead title="Kilat" />
          <section className="r-sec">
            <div className="r-head">
              <h2 className="title">{order ? order.store : 'Belum ada pesanan'}</h2>
              <span className={order ? 'tag tag--live' : 'tag'}>{order ? 'Dipesan' : 'Terbuka'}</span>
            </div>
            <p className="label" style={{ marginTop: 6 }}>ID grup, ketik ini saat gabung:<span className="fig id-line">{group.id}</span></p>
            <dl className="rows">
              <div><dt>Anggota</dt><dd className="fig">{group.members.length}</dd></div>
              <div><dt>Platform</dt><dd>{order ? order.platform : 'Belum dipilih'}</dd></div>
              <div>
                <dt>Ongkir</dt>
                <dd className="fig">
                  {order ? <a href="#fee-live" className="ref-link">{formatRupiah(order.deliveryFee)}<span className="ref-link__hint">ubah</span></a> : 'Belum diisi'}
                </dd>
              </div>
              <div><dt>Ikut bayar</dt><dd className="fig">{split ? split.participants.length : 0} orang</dd></div>
            </dl>
            <div className="members" aria-label="Anggota grup">
              {group.members.map((member) => (
                <span key={member} className="tag">{member}</span>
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
                <Field id="fee-start" label="Ongkir (Rp)" figure value={deliveryFeeDraft} onChange={(event) => setDeliveryFeeDraft(event.target.value)} onBlur={() => touch('fee')} inputMode="numeric" placeholder="Contoh: 17500" error={feeShown ? startErr.fee : ''} />
                <button type="submit" className="btn btn--block" disabled={Boolean(startReason)}>Mulai pesanan</button>
                {startReason ? <p className="why">{startShownErr ? 'Belum bisa mulai. Betulkan isian yang bertanda merah.' : `Belum bisa mulai. ${startReason}`}</p> : null}
              </form>

              <div className="r-sec">
                <h2 className="title">Cara kerja</h2>
                <ol className="step-list">
                  <li>Buka pesanan baru dari grup ini.</li>
                  <li>Tambahkan item masing-masing orang.</li>
                  <li>Ongkir dibagi rata ke yang ikut pesan.</li>
                  <li>Kirim struk ke WhatsApp, lalu tandai selesai.</li>
                </ol>
              </div>
            </>
          ) : (
            <>
              <form onSubmit={handleAddItem} className="r-sec form" aria-labelledby="item-heading">
                <h2 id="item-heading" className="title">Tambah item</h2>
                <Field id="item-name" label="Item" value={itemName} onChange={(event) => setItemName(event.target.value)} onBlur={() => touch('iname')} placeholder="Contoh: Nasi Goreng Kampung" error={touched.iname ? itemErr.name : ''} />
                <Field id="item-person" label="Pemesan" value={itemPerson} onChange={(event) => setItemPerson(event.target.value)} onBlur={() => touch('iperson')} placeholder="Contoh: Anjas" list="members-list" error={touched.iperson ? itemErr.person : ''} />
                <datalist id="members-list">
                  {group.members.map((m) => <option key={m} value={m} />)}
                </datalist>
                <Field id="item-price" label="Harga (Rp)" figure value={itemPrice} onChange={(event) => setItemPrice(event.target.value)} onBlur={() => touch('iprice')} inputMode="numeric" placeholder="Contoh: 27500" error={touched.iprice ? itemErr.price : ''} />
                <button type="submit" className="btn btn--block" disabled={Boolean(itemReason)}>Tambah item</button>
                {itemReason ? <p className="why">{itemPristine ? 'Isi item, pemesan, dan harga untuk menambah ke struk.' : `Belum bisa ditambah. ${itemReason}`}</p> : null}
              </form>

              <section className="r-sec" aria-labelledby="split-heading">
                <h2 id="split-heading" className="title">Ongkir dibagi rata</h2>
                <div style={{ marginTop: 12 }}>
                  <Field id="fee-live" label="Ongkir (Rp)" figure value={feeLive ?? String(order.deliveryFee)} onChange={(event) => handleFeeChange(event.target.value)} inputMode="numeric" error={liveFeeErr} />
                </div>
                <p className="rule-note">
                  {split && split.participants.length > 0 ? (
                    <>
                      <span className="fig">{formatRupiah(order.deliveryFee)} ÷ {split.participants.length}</span> = <span className="fig">{formatRupiah(split.deliveryShare)}</span> per orang.
                      {split.remainder > 0 && <> Sisa <span className="fig">{formatRupiah(split.remainder)}</span> masuk ke tagihan {split.participants.slice(0, split.remainder).join(', ')}.</>}
                      {idle.length > 0 && <> {idle.join(', ')} belum pesan, jadi belum kena ongkir.</>}
                    </>
                  ) : (
                    <>Ongkir baru dibagi setelah ada item. Yang belum pesan tidak ikut bayar ongkir.</>
                  )}
                  {liveFeeErr && <> Struk tetap memakai ongkir <span className="fig">{formatRupiah(order.deliveryFee)}</span> sampai angka baru benar.</>}
                </p>
              </section>
            </>
          )}
          <p role="status" aria-live="polite" className={status ? 'notice' : 'sr-only'}>{status}</p>
        </div>

        {order ? (
          <div className="receipt">
              <section className="r-sec" aria-labelledby="bill-heading">
                <h2 id="bill-heading" className="title">Struk</h2>
                <div style={{ marginTop: 16 }}>
                  {(split?.breakdown ?? []).map((row) => (
                    <div key={row.person} className="bill-row">
                      <div className="bill-row__head">
                        <span>{row.person}</span>
                        <span className="fig">{formatRupiah(row.total)}</span>
                      </div>
                      <dl>
                        {row.items.map((item) => (
                          <div key={item.id}>
                            <dt>{item.name}</dt>
                            <dd className="fig">{formatRupiah(item.price)}</dd>
                          </div>
                        ))}
                        <div>
                          <dt>Ongkir</dt>
                          <dd className="fig">{formatRupiah(row.deliveryShare)}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                  {(split?.breakdown ?? []).length === 0 && <p className="sub">Belum ada item. Tambahkan item, struknya langsung terhitung.</p>}
                </div>
                {split && split.breakdown.length > 0 && (
                  <dl className="rows">
                    <div><dt>Item</dt><dd className="fig">{formatRupiah(split.totalItems)}</dd></div>
                    <div><dt>Ongkir</dt><dd className="fig">{formatRupiah(order.deliveryFee)}</dd></div>
                    <div className="grand"><dt>Total</dt><dd className="fig">{formatRupiah(split.grandTotal)}</dd></div>
                  </dl>
                )}
              </section>

              <section className="r-sec" aria-labelledby="wa-heading">
                <h2 id="wa-heading" className="title">Kirim ke grup</h2>
                <details className="wa-box">
                  <summary>Lihat teks WhatsApp</summary>
                  <label htmlFor="summary" className="sr-only">Teks WhatsApp siap kirim</label>
                  <textarea id="summary" readOnly value={summary} className="field" rows={Math.min(summary.split('\n').length + 1, 14)} />
                </details>
                <div className="btn-row">
                  {split && split.breakdown.length > 0 ? (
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
                  {confirmDone ? (
                    <>
                      <button type="button" onClick={() => { completeOrder(group.id); setConfirmDone(false); setFeeLive(null); }} className="btn btn--danger">Ya, tutup pesanan</button>
                      <button type="button" onClick={() => setConfirmDone(false)} className="btn btn--plain">Batal</button>
                      <p className="why">Pesanan pindah ke Riwayat dan item di struk ini dikosongkan.</p>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => setConfirmDone(true)} className="btn btn--plain" disabled={!canClose} aria-describedby={canClose ? undefined : 'close-why'}>Tutup pesanan</button>
                      {!canClose && <p id="close-why" className="why">Belum bisa ditutup. Tambahkan minimal satu item dulu, pesanan kosong tidak masuk Riwayat.</p>}
                    </>
                  )}
                </div>
              </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
