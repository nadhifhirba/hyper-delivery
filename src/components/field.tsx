import type { InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  figure?: boolean;
};

export function Field({ id, label, error, figure, className, ...rest }: FieldProps) {
  return (
    <div className="field-wrap">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={`field${figure ? ' fig' : ''}${error ? ' field--bad' : ''}${className ? ` ${className}` : ''}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...rest}
      />
      {error ? <p id={`${id}-err`} className="field-err">{error}</p> : null}
    </div>
  );
}

export function normalizeAmount(raw: string) {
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
  if (!/^-?\d+$/.test(text)) return `${opts.label} harus angka bulat, tanpa huruf atau koma.`;
  const value = Number(text);
  if (value < 0) return `${opts.label} tidak boleh minus.`;
  if (value < opts.min) return `${opts.label} minimal ${opts.min.toLocaleString('id-ID')}.`;
  if (value > opts.max) return `${opts.label} terlalu besar, maksimal ${opts.max.toLocaleString('id-ID')}.`;
  return '';
}
