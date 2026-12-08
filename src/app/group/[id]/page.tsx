'use client';

import Link from 'next/link';
import { useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, Copy, Send } from 'lucide-react';
import { Stamp, Strip } from '@/components/waybill';
import { resiNumber } from '@/lib/resi';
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
      <div className="waybill">
        <Strip id="hilang" compact />
        <div className="waybill__body">
          <section className="section stack">
            <h1 className="title">Grup tidak ditemukan</h1>
            <p className="sub">Resi ini tidak terdaftar. Cek lagi ID grupnya.</p>
            <Link href="/" className="back"><ArrowLeft size={18} aria-hidden="true" />Kembali ke beranda</Link>
          </section>
        </div>
      </div>
    );
  }

  const handleStartOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startOrder(group.id, {
      platform,
      store: storeName.trim(),
      deliveryFee: Number(deliveryFeeDraft),
    });
    setStatus('Pesanan baru dimulai.');
    setStoreName('');
    setDeliveryFeeDraft('');
  };

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    addItem(group.id, {
      name: itemName.trim(),
      person: itemPerson.trim(),
      price: Number(itemPrice),
    });
    setItemName('');
    setItemPerson('');
    setItemPrice('');
    setStatus('Item ditambahkan ke pesanan.');
  };

  const handleFeeChange = (value: string) => {
    setDeliveryFeeDraft(value);
    if (group.activeOrder) {
      updateDeliveryFee(group.id, Number(value || 0));
    }
  };

  const waHref = summary ? `https://wa.me/?text=${encodeURIComponent(summary)}` : '#';
  const order = group.activeOrder;

  return (
    <>
      <div className="waybill">
        <Strip id={group.id} />
        <div className="waybill__body">
          <section className="section stack">
            <Link href="/" className="back" style={{ alignSelf: 'flex-start' }}><ArrowLeft size={18} aria-hidden="true" />Kembali</Link>
            <div className="head">
              <div>
                <p className="label">Resi</p>
                <p className="resi-no">{resiNumber(group.id)}</p>
              </div>
              {order ? <Stamp>Dipesan</Stamp> : <Stamp tone="ink">Terbuka</Stamp>}
            </div>
            <div>
              <h1 className="title">{group.name}</h1>
              <p className="sub">{group.location}</p>
            </div>
          </section>

          <section className="stats section--tint" style={{ borderTop: 'var(--rule)' }} aria-label="Ringkasan grup">
            <div>
              <p className="label">Anggota</p>
              <p className="value">{group.members.length}</p>
            </div>
            <div>
              <p className="label">Platform</p>
              <p className="value">{order ? order.platform : '-'}</p>
            </div>
            <div>
              <p className="label">Ongkir</p>
              <p className="value">{order ? formatRupiah(order.deliveryFee) : 'Belum diisi'}</p>
            </div>
            <div>
              <p className="label">Peserta order</p>
              <p className="value">{split ? split.participants.length : 0}</p>
            </div>
          </section>

          <section className="section" style={{ borderTop: 'var(--rule)' }}>
            <h2 className="label">Anggota grup</h2>
            <div className="members">
              {group.members.map((member) => (
                <span key={member} className="tag">{member}</span>
              ))}
            </div>
          </section>

          {!order ? (
            <section className="cols" style={{ borderTop: 'var(--rule)' }}>
              <form onSubmit={handleStartOrder} className="section stack" aria-labelledby="start-heading">
                <h2 id="start-heading" className="title">Mulai pesanan</h2>
                <p className="sub">Isi platform, toko, dan ongkir awal supaya anggota bisa langsung menambahkan item.</p>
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
                  <label htmlFor="store">Nama toko atau restoran</label>
                  <input id="store" value={storeName} onChange={(event) => setStoreName(event.target.value)} className="field" placeholder="Ayam Bakar Mang Ujang" />
                </div>
                <div className="field-wrap">
                  <label htmlFor="fee-start">Biaya antar</label>
                  <input id="fee-start" value={deliveryFeeDraft} onChange={(event) => setDeliveryFeeDraft(event.target.value)} type="number" min="0" inputMode="numeric" className="field" placeholder="18000" />
                </div>
                <button type="submit" className="btn">Mulai pesanan</button>
              </form>

              <div className="section">
                <h2 className="title">Cara kerja</h2>
                <ol className="step-list">
                  <li>Buka pesanan baru dari grup ini.</li>
                  <li>Tambahkan item masing-masing orang.</li>
                  <li>Ongkir dibagi rata ke seluruh peserta yang order.</li>
                  <li>Kirim ringkasan ke WhatsApp dan tandai selesai.</li>
                </ol>
              </div>
            </section>
          ) : (
            <>
              <section className="section section--ink" style={{ borderTop: 'var(--rule)' }}>
                <h2 className="title">{order.store}</h2>
                <p className="sub">Pesanan aktif via {order.platform}. Total tagihan {formatRupiah(split?.grandTotal ?? 0)}, item {formatRupiah(split?.totalItems ?? 0)}</p>
              </section>

              <section className="cols cols--rule">
                <form onSubmit={handleAddItem} className="section stack" aria-labelledby="item-heading">
                  <h2 id="item-heading" className="title">Tambah item</h2>
                  <div className="field-wrap">
                    <label htmlFor="item-name">Nama item</label>
                    <input id="item-name" value={itemName} onChange={(event) => setItemName(event.target.value)} className="field" placeholder="Nasi Goreng Kampung" />
                  </div>
                  <div className="field-wrap">
                    <label htmlFor="item-person">Nama pemesan</label>
                    <input id="item-person" value={itemPerson} onChange={(event) => setItemPerson(event.target.value)} className="field" placeholder="Rafi" />
                  </div>
                  <div className="field-wrap">
                    <label htmlFor="item-price">Harga item</label>
                    <input id="item-price" value={itemPrice} onChange={(event) => setItemPrice(event.target.value)} type="number" min="0" inputMode="numeric" className="field" placeholder="28000" />
                  </div>
                  <button type="submit" className="btn">Tambah item</button>
                </form>

                <div className="section stack">
                  <h2 className="title">Ongkir dibagi rata</h2>
                  <div className="field-wrap">
                    <label htmlFor="fee-live">Biaya antar</label>
                    <input
                      id="fee-live"
                      value={deliveryFeeDraft || String(order.deliveryFee)}
                      onChange={(event) => handleFeeChange(event.target.value)}
                      type="number"
                      min="0"
                      inputMode="numeric"
                      className="field"
                    />
                  </div>
                  <p className="sub">Setiap orang membayar total itemnya ditambah ongkir yang dibagi sama rata ke semua orang yang punya item di pesanan ini.</p>
                  <button type="button" onClick={() => completeOrder(group.id)} className="btn btn--plain">Selesaikan pesanan</button>
                </div>
              </section>
            </>
          )}

          <p role="status" aria-live="polite" className={status ? 'notice' : 'sr-only'}>{status}</p>
        </div>
      </div>

      {order && (
        <div className="waybill">
          <Strip id={`${group.id}-tagihan`} compact />
          <div className="waybill__body">
            <section className="section">
              <h2 className="title">Rincian tagihan</h2>
              <div style={{ marginTop: 16 }}>
                {(split?.breakdown ?? []).map((row) => (
                  <div key={row.person} className="bill-row">
                    <div className="bill-row__head">
                      <strong>{row.person}</strong>
                      <strong>{formatRupiah(row.total)}</strong>
                    </div>
                    <dl>
                      {row.items.map((item) => (
                        <div key={item.id}>
                          <dt>{item.name}</dt>
                          <dd>{formatRupiah(item.price)}</dd>
                        </div>
                      ))}
                      <div>
                        <dt className="label">Ongkir</dt>
                        <dd>{formatRupiah(row.deliveryShare)}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
                {(split?.breakdown ?? []).length === 0 && <p className="sub">Belum ada item. Tambahkan item untuk melihat pembagian.</p>}
              </div>
            </section>

            <section className="section">
              <h2 className="title">Ringkasan WhatsApp</h2>
              <label htmlFor="summary" className="sr-only">Ringkasan siap kirim</label>
              <textarea id="summary" readOnly value={summary} className="field" style={{ marginTop: 16 }} />
              <div className="btn-row" style={{ marginTop: 16 }}>
                <a href={waHref} target="_blank" rel="noreferrer" className="btn">
                  Pesan bareng
                  <Send size={18} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(summary).then(() => setStatus('Ringkasan disalin ke clipboard.'))}
                  className="btn btn--plain"
                >
                  Salin ringkasan
                  <Copy size={18} aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
