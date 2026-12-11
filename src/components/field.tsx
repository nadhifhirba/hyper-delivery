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
  const text = raw.trim().replace(/^rp\s*/i, '');
  return /^\d{1,3}(\.\d{3})+$/.test(text) ? text.replace(/\./g, '') : text;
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
