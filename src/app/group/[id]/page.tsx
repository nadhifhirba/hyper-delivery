'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Copy, Send } from 'lucide-react';
import { ReceiptHead } from '@/components/receipt';
import { buildWhatsAppSummary, calculateSplit, formatRupiah, useHyperDeliveryStore } from '@/lib/store';

export default function GroupDetailPage() {
  const params = useParams<{ id: string }>();
  const groupId = params.id;

  const group = useHyperDeliveryStore((state) => state.groups.find((entry) => entry.id === groupId));
  const startOrder = useHyperDeliveryStore((state) => state.startOrder);
  const updateDeliveryFee = useHyperDeliveryStore((state) => state.updateDeliveryFee);
  const addItem = useHyperDeliveryStore((state) => state.addItem);
  const completeOrder = useHyperDeliveryStore((state) => state.completeOrder);

  const [platform, setPlatform] = useState('GoFood');
  const [storeName, setStoreName] = useState('');
  const [deliveryFeeDraft, setDeliveryFeeDraft] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemPerson, setItemPerson] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [status, setStatus] = useState('');

  const split = useMemo(() => (group?.activeOrder ? calculateSplit(group.activeOrder) : null), [group]);
  const summary = useMemo(() => {
    if (!group?.activeOrder) return '';
    return buildWhatsAppSummary(group, group.activeOrder);
  }, [group]);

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

  const handleStartOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!storeName.trim() || !(Number(deliveryFeeDraft) >= 0) || deliveryFeeDraft === '') {
      setStatus('Isi nama toko dan biaya antar dulu.');
      return;
    }
    startOrder(group.id, {
      platform,
      store: storeName.trim(),
      deliveryFee: Number(deliveryFeeDraft),
    });
    setStatus('Pesanan dimulai. Sekarang masukkan item.');
    setStoreName('');
    setDeliveryFeeDraft('');
  };

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!itemName.trim() || !itemPerson.trim() || itemPrice === '') {
      setStatus('Isi item, nama pemesan, dan harga dulu.');
      return;
    }
    addItem(group.id, {
      name: itemName.trim(),
      person: itemPerson.trim(),
      price: Number(itemPrice),
    });
    setItemName('');
    setItemPerson('');
    setItemPrice('');
    setStatus('Item masuk ke struk.');
  };

  const handleFeeChange = (value: string) => {
    setDeliveryFeeDraft(value);
    if (group.activeOrder) {
      updateDeliveryFee(group.id, Number(value || 0));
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

  return (
    <div className="page">
      <section className="page__lead" aria-label="Grup">
        <Link href="/" className="back"><ArrowLeft size={18} aria-hidden="true" />Semua grup</Link>
        <h1 className={longName ? 'is-long' : undefined}>{group.name}</h1>
        <p className="lead-note">{group.location}</p>
      </section>

      <div className="receipts">
        <div className="receipt">
          <ReceiptHead title="Kilat" meta="9 Des 2026" />
          <section className="r-sec">
            <div className="r-head">
              <h2 className="title">{order ? order.store : 'Belum ada pesanan'}</h2>
              <span className={order ? 'tag tag--live' : 'tag'}>{order ? 'Dipesan' : 'Terbuka'}</span>
            </div>
            <p className="label" style={{ marginTop: 6 }}>ID grup, ketik ini saat gabung:<span className="fig id-line">{group.id}</span></p>
            <dl className="rows">
              <div><dt>Anggota</dt><dd className="fig">{group.members.length}</dd></div>
              <div><dt>Platform</dt><dd>{order ? order.platform : 'Belum dipilih'}</dd></div>
              <div><dt>Ongkir</dt><dd className="fig">{order ? formatRupiah(order.deliveryFee) : 'Belum diisi'}</dd></div>
              <div><dt>Ikut bayar ongkir</dt><dd className="fig">{split ? split.participants.length : 0} orang</dd></div>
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
                <div className="field-wrap">
                  <label htmlFor="store">Toko atau restoran</label>
                  <input id="store" value={storeName} onChange={(event) => setStoreName(event.target.value)} className="field" placeholder="Ayam Bakar Pak Ujang" />
                </div>
                <div className="field-wrap">
                  <label htmlFor="fee-start">Biaya antar (Rp)</label>
                  <input id="fee-start" value={deliveryFeeDraft} onChange={(event) => setDeliveryFeeDraft(event.target.value)} type="number" min="0" inputMode="numeric" className="field fig" placeholder="17500" />
                </div>
                <button type="submit" className="btn btn--block">Mulai pesanan</button>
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
                <div className="field-wrap">
                  <label htmlFor="item-name">Item</label>
                  <input id="item-name" value={itemName} onChange={(event) => setItemName(event.target.value)} className="field" placeholder="Nasi Goreng Kampung" />
                </div>
                <div className="field-wrap">
                  <label htmlFor="item-person">Pemesan</label>
                  <input id="item-person" value={itemPerson} onChange={(event) => setItemPerson(event.target.value)} className="field" placeholder="Anjas" list="members-list" />
                  <datalist id="members-list">
                    {group.members.map((m) => <option key={m} value={m} />)}
                  </datalist>
                </div>
                <div className="field-wrap">
                  <label htmlFor="item-price">Harga (Rp)</label>
                  <input id="item-price" value={itemPrice} onChange={(event) => setItemPrice(event.target.value)} type="number" min="0" inputMode="numeric" className="field fig" placeholder="27500" />
                </div>
                <button type="submit" className="btn btn--block">Tambah item</button>
              </form>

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

              <section className="r-sec" aria-labelledby="split-heading">
                <h2 id="split-heading" className="title">Ongkir dibagi rata</h2>
                <div className="field-wrap" style={{ marginTop: 12 }}>
                  <label htmlFor="fee-live">Biaya antar (Rp)</label>
                  <input
                    id="fee-live"
                    value={deliveryFeeDraft || String(order.deliveryFee)}
                    onChange={(event) => handleFeeChange(event.target.value)}
                    type="number"
                    min="0"
                    inputMode="numeric"
                    className="field fig"
                  />
                </div>
                <p className="rule-note">
                  {split && split.participants.length > 0 ? (
                    <>
                      <span className="fig">{formatRupiah(order.deliveryFee)} ÷ {split.participants.length}</span> = <span className="fig">{formatRupiah(split.deliveryShare)}</span> per orang.
                      {idle.length > 0 && <> {idle.join(', ')} belum pesan, jadi belum kena ongkir.</>}
                    </>
                  ) : (
                    <>Ongkir baru dibagi setelah ada item. Yang belum pesan tidak ikut bayar ongkir.</>
                  )}
                </p>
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
                  <button type="button" onClick={() => completeOrder(group.id)} className="btn btn--plain">Selesaikan pesanan</button>
                </div>
              </section>
            </>
          )}

          <p role="status" aria-live="polite" className={status ? 'notice' : 'sr-only'}>{status}</p>
        </div>
      </div>
    </div>
  );
}
