const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const resiNumber = (id: string) => String((hash(id) % 9000) + 1000);

// Bars are stacked top to bottom because the strip runs down the waybill's edge.
export const barcodeRows = (seed: string) => {
  let state = hash(seed) || 1;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const rows: { y: number; h: number }[] = [];
  let y = 0;
  for (let i = 0; i < 46; i += 1) {
    const bar = 1 + Math.floor(next() * 4);
    rows.push({ y, h: bar });
    y += bar + 1 + Math.floor(next() * 3);
  }
  return { rows, total: y };
};
