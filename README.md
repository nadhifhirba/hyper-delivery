# Hyper Delivery

Patungan ongkir on a paper waybill: one shared delivery fee, split evenly across the people who ordered.

![Hyper Delivery home screen](public/readme/hero.png)

## What it does

- Create a delivery group with a name, destination, and creator.
- Join an existing group by its ID.
- Start an order for a group, add items per person, update the delivery fee.
- See the split per person and copy a WhatsApp-ready summary.
- Past orders stay in Riwayat with the final breakdown.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production check: `npm run build`.

## Status

Front end only. State lives in a Zustand store with seeded demo groups; nothing is persisted to a
server, so a page reload returns to the seed data. The WhatsApp action opens `wa.me` with a
pre-filled message. The copy action needs a secure context (localhost or https) for
`navigator.clipboard`.

Stack: Next.js 16 (App Router), React 19, Tailwind 4, Zustand, lucide-react. Type: Space Mono,
JetBrains Mono, Saira Stencil One.
