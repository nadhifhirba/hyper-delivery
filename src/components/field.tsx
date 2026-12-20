import type { InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  figure?: boolean;
  hint?: string;
};

export function Field({ id, label, error, figure, hint, className, ...rest }: FieldProps) {
  const described = [error ? `${id}-err` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ');
  return (
    <div className="field-wrap">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`field${figure ? ' fig' : ''}${error ? ' field--bad' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        {...rest}
      />
      {error ? <p id={`${id}-err`} className="field-err">{error}</p> : null}
      {hint && !error ? <p id={`${id}-hint`} className="field-hint fig" aria-live="polite">{hint}</p> : null}
    </div>
  );
}

const SHORT = /^(\d+(?:[.,]\d{1,3})?)\s*(rb|ribu|k|jt|juta)$/i;

export function shortAmount(raw: string): number | null {
  const match = SHORT.exec(raw.trim().replace(/^rp\.?\s*/i, ''));
  if (!match) return null;
  const base = Number(match[1].replace(',', '.'));
  const unit = match[2].toLowerCase();
  return Math.round(base * (unit === 'jt' || unit === 'juta' ? 1_000_000 : 1_000));
}

export function normalizeAmount(raw: string) {
  const short = shortAmount(raw);
  if (short !== null) return String(short);
  const text = raw.trim().replace(/^rp\.?\s*/i, '');
  return /^-?\d{1,3}(\.\d{3})+$/.test(text) ? text.replace(/\./g, '') : text;
}

export function typeRupiah(raw: string) {
  const text = raw.replace(/^\s*rp\.?\s*/i, '');
  if (text.trim() === '') return '';
  if (!/^-?[\d.]*$/.test(text.trim())) return raw;
  const minus = text.trim().startsWith('-');
  const digits = text.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);
  if (digits === '') return minus ? 'Rp -' : '';
  return `Rp ${minus ? '-' : ''}${Number(digits).toLocaleString('id-ID')}`;
}

export function moneyText(value: number) {
  return `Rp ${value.toLocaleString('id-ID')}`;
}

export function numberError(raw: string, opts: { label: string; min: number; max: number }): string {
  const text = normalizeAmount(raw);
  if (text === '') return `${opts.label} wajib diisi.`;
  if (!/^-?\d+$/.test(text)) return `${opts.label} harus angka, contoh 27500 atau 27,5rb.`;
  const value = Number(text);
  if (value < 0) return `${opts.label} tidak boleh minus.`;
  if (value < opts.min) return `${opts.label} minimal ${opts.min.toLocaleString('id-ID')}.`;
  if (value > opts.max) return `${opts.label} terlalu besar, maksimal ${opts.max.toLocaleString('id-ID')}.`;
  return '';
}
