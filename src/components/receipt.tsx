import { Bolt } from '@/components/bolt';

export function ReceiptHead({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="r-sec r-head">
      <span className="r-brand"><Bolt className="bolt-sm" />{title}</span>
      <span className="label fig">{meta}</span>
    </div>
  );
}
