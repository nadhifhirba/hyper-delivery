import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type DeliveryItem = {
  id: string;
  name: string;
  person: string;
  price: number;
};

export type OrderState = 'kumpul' | 'dipesan';

export type ActiveOrder = {
  state: OrderState;
  platform: string;
  store: string;
  deliveryFee: number;
  items: DeliveryItem[];
};

export type Group = {
  id: string;
  name: string;
  location: string;
  members: string[];
  activeOrder: ActiveOrder | null;
};

export type HistoryOrder = ActiveOrder & {
  id: string;
  groupId: string;
  groupName: string;
  location: string;
  completedAt: string;
};

type CreateGroupInput = {
  name: string;
  location: string;
  creator: string;
};

type AddItemInput = {
  name: string;
  person: string;
  price: number;
};

type StartOrderInput = {
  platform: string;
  store: string;
  deliveryFee: number;
};

type HyperDeliveryStore = {
  groups: Group[];
  history: HistoryOrder[];
  createGroup: (input: CreateGroupInput) => string;
  joinGroup: (groupId: string, member: string) => void;
  startOrder: (groupId: string, order: StartOrderInput) => void;
  updateDeliveryFee: (groupId: string, deliveryFee: number) => void;
  addItem: (groupId: string, item: AddItemInput) => void;
  removeItem: (groupId: string, itemId: string) => DeliveryItem | null;
  restoreItem: (groupId: string, item: DeliveryItem, index: number) => void;
  lockOrder: (groupId: string) => void;
  unlockOrder: (groupId: string) => void;
  completeOrder: (groupId: string) => void;
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

let idSeq = 0;
const formatId = (prefix: string, value: string) => {
  idSeq += 1;
  return `${prefix}-${slugify(value)}-${Math.floor(Date.now() / 1000).toString(36)}${idSeq.toString(36)}`;
};

export const matchMember = (members: string[], name: string) => {
  const clean = name.trim().replace(/\s+/g, ' ');
  return members.find((m) => m.toLowerCase() === clean.toLowerCase()) ?? clean;
};

export const shareFor = (fee: number, people: number) => Math.floor(fee / Math.max(people, 1));

export type GroupStatusKind = 'open' | 'collecting' | 'ordered';

export const groupStatus = (group: Group): { label: string; live: boolean; kind: GroupStatusKind } =>
  !group.activeOrder
    ? { label: 'Terbuka', live: false, kind: 'open' }
    : group.activeOrder.state === 'dipesan'
      ? { label: 'Dipesan', live: true, kind: 'ordered' }
      : { label: 'Kumpul titipan', live: true, kind: 'collecting' };

const listNames = (names: string[]) =>
  names.length <= 2 ? names.join(' dan ') : `${names.slice(0, 2).join(', ')} dan ${names.length - 2} lainnya`;

export const nextStep = (group: Group) => {
  const order = group.activeOrder;
  if (!order) return 'Mulai titipan pertama';
  if (order.state === 'dipesan') return 'Sudah dipesan, tinggal kirim struk ke grup';
  const joined = new Set(order.items.map((item) => item.person.trim()));
  const idle = group.members.filter((member) => !joined.has(member));
  if (order.items.length === 0) return 'Belum ada yang titip';
  if (idle.length === 0) return `Semua sudah titip, tinggal pesan di ${order.platform}`;
  return `${listNames(idle)} belum pesan`;
};

export const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);

export const uniqueParticipants = (items: DeliveryItem[]) =>
  Array.from(new Set(items.map((item) => item.person.trim()).filter(Boolean)));

export const calculateSplit = (order: ActiveOrder) => {
  const participants = uniqueParticipants(order.items);
  const participantCount = Math.max(participants.length, 1);
  const deliveryShare = Math.floor(order.deliveryFee / participantCount);
  const remainder = order.deliveryFee - deliveryShare * participantCount;

  const breakdown = participants.map((person, index) => {
    const items = order.items.filter((item) => item.person.trim() === person);
    const itemTotal = items.reduce((sum, item) => sum + item.price, 0);
    const share = deliveryShare + (index < remainder ? 1 : 0);
    return {
      person,
      itemTotal,
      deliveryShare: share,
      total: itemTotal + share,
      items,
    };
  });

  const totalItems = order.items.reduce((sum, item) => sum + item.price, 0);

  return {
    participants,
    participantCount,
    deliveryShare,
    remainder,
    breakdown,
    totalItems,
    grandTotal: totalItems + order.deliveryFee,
  };
};

export const buildWhatsAppSummary = (group: Group, order: ActiveOrder) => {
  const split = calculateSplit(order);
  const lines = [
    `Patungan ongkir ${group.name}`,
    `${order.store} lewat ${order.platform}, antar ke ${group.location}`,
    '',
    ...split.breakdown.map((row) => `${row.person}: ${formatRupiah(row.itemTotal)} + ongkir ${formatRupiah(row.deliveryShare)} = ${formatRupiah(row.total)}`),
    '',
    `Ongkir ${formatRupiah(order.deliveryFee)} dibagi ${split.participantCount} orang. Total ${formatRupiah(split.grandTotal)}.`,
    ...(split.participants.length > 1 ? [`Pesan bareng, ongkir tiap orang hemat ${formatRupiah(order.deliveryFee - split.deliveryShare)} dibanding pesan sendiri.`] : []),
    'Transfer ke yang pesan ya.',
  ];

  return lines.join('\n');
};

const seedGroups: Group[] = [
  {
    id: 'kos-melati-lt-2',
    name: 'Kos Melati Lt. 2',
    location: 'Jl. Melati No. 22, Jakarta Selatan',
    members: ['Wulan', 'Anjas', 'Tiara'],
    activeOrder: {
      state: 'kumpul',
      platform: 'GoFood',
      store: 'Ayam Bakar Pak Ujang',
      deliveryFee: 17500,
      items: [
        { id: 'item-1', name: 'Ayam Bakar Komplit', person: 'Wulan', price: 32500 },
        { id: 'item-2', name: 'Es Teh Manis', person: 'Wulan', price: 6500 },
        { id: 'item-3', name: 'Nasi Goreng Kampung', person: 'Anjas', price: 27500 },
      ],
    },
  },
  {
    id: 'kompleks-alamanda-blok-c',
    name: 'Kompleks Alamanda Blok C',
    location: 'Kompleks Alamanda, Bekasi Barat',
    members: ['Nadia', 'Bayu', 'Salsa', 'Damar'],
    activeOrder: null,
  },
  {
    id: 'griya-asri-tower-b',
    name: 'Griya Asri Tower B',
    location: 'Griya Asri, Depok Timur',
    members: ['Iqbal', 'Maya', 'Ferry'],
    activeOrder: {
      state: 'dipesan',
      platform: 'GrabFood',
      store: 'Bakmi Langganan Pakde',
      deliveryFee: 21000,
      items: [
        { id: 'item-4', name: 'Bakmi Pangsit', person: 'Iqbal', price: 29000 },
        { id: 'item-5', name: 'Pangsit Goreng', person: 'Maya', price: 18000 },
        { id: 'item-6', name: 'Es Jeruk', person: 'Maya', price: 9000 },
        { id: 'item-7', name: 'Bakmi Ayam Cincang', person: 'Ferry', price: 31000 },
      ],
    },
  },
];

const seedHistory: HistoryOrder[] = [
  {
    id: 'hist-001',
    groupId: 'kos-melati-lt-2',
    groupName: 'Kos Melati Lt. 2',
    location: 'Jl. Melati No. 22, Jakarta Selatan',
    state: 'dipesan',
    platform: 'GoFood',
    store: 'Sate Sore',
    deliveryFee: 15500,
    items: [
      { id: 'item-8', name: 'Sate Ayam', person: 'Wulan', price: 24500 },
      { id: 'item-9', name: 'Sop Buntut', person: 'Tiara', price: 37500 },
    ],
    completedAt: '2026-12-07T12:25:00.000Z',
  },
  {
    id: 'hist-002',
    groupId: 'griya-asri-tower-b',
    groupName: 'Griya Asri Tower B',
    location: 'Griya Asri, Depok Timur',
    state: 'dipesan',
    platform: 'GrabFood',
    store: 'Kopi Senja',
    deliveryFee: 14000,
    items: [
      { id: 'item-10', name: 'Kopi Susu', person: 'Maya', price: 22000 },
      { id: 'item-11', name: 'Roti Bakar', person: 'Ferry', price: 19000 },
    ],
    completedAt: '2026-12-08T03:40:00.000Z',
  },
];

export const useHyperDeliveryStore = create<HyperDeliveryStore>()(persist((set, get) => ({
  groups: seedGroups,
  history: seedHistory,
  createGroup: (input) => {
    const id = formatId('group', input.name);
    set((state) => ({
      groups: [
        {
          id,
          name: input.name,
          location: input.location,
          members: Array.from(new Set([input.creator.trim()].filter(Boolean))),
          activeOrder: null,
        },
        ...state.groups,
      ],
    }));
    return id;
  },
  joinGroup: (groupId, member) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId
          ? group
          : {
              ...group,
              members: Array.from(new Set([...group.members, member.trim()].filter(Boolean))),
            },
      ),
    })),
  startOrder: (groupId, order) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId
          ? group
          : {
              ...group,
              activeOrder: {
                state: 'kumpul',
                platform: order.platform,
                store: order.store,
                deliveryFee: order.deliveryFee,
                items: [],
              },
            },
      ),
    })),
  updateDeliveryFee: (groupId, deliveryFee) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId || !group.activeOrder || group.activeOrder.state === 'dipesan'
          ? group
          : {
              ...group,
              activeOrder: {
                ...group.activeOrder,
                deliveryFee,
              },
            },
      ),
    })),
  addItem: (groupId, item) =>
    set((state) => ({
      groups: state.groups.map((group) => {
        if (group.id !== groupId || !group.activeOrder || group.activeOrder.state === 'dipesan') return group;
        const person = matchMember(group.members, item.person);
        return {
          ...group,
          members: Array.from(new Set([...group.members, person].filter(Boolean))),
          activeOrder: {
            ...group.activeOrder,
            items: [
              ...group.activeOrder.items,
              {
                id: formatId('item', item.name),
                name: item.name,
                person,
                price: item.price,
              },
            ],
          },
        };
      }),
    })),
  removeItem: (groupId, itemId) => {
    const order = get().groups.find((group) => group.id === groupId)?.activeOrder;
    if (!order || order.state === 'dipesan') return null;
    const item = order.items.find((entry) => entry.id === itemId) ?? null;
    if (!item) return null;
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId || !group.activeOrder
          ? group
          : { ...group, activeOrder: { ...group.activeOrder, items: group.activeOrder.items.filter((entry) => entry.id !== itemId) } },
      ),
    }));
    return item;
  },
  restoreItem: (groupId, item, index) =>
    set((state) => ({
      groups: state.groups.map((group) => {
        if (group.id !== groupId || !group.activeOrder || group.activeOrder.state === 'dipesan' || group.activeOrder.items.some((entry) => entry.id === item.id)) return group;
        const items = [...group.activeOrder.items];
        items.splice(Math.min(index, items.length), 0, item);
        return { ...group, activeOrder: { ...group.activeOrder, items } };
      }),
    })),
  lockOrder: (groupId) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId || !group.activeOrder || group.activeOrder.items.length === 0
          ? group
          : { ...group, activeOrder: { ...group.activeOrder, state: 'dipesan' } },
      ),
    })),
  unlockOrder: (groupId) =>
    set((state) => ({
      groups: state.groups.map((group) =>
        group.id !== groupId || !group.activeOrder
          ? group
          : { ...group, activeOrder: { ...group.activeOrder, state: 'kumpul' } },
      ),
    })),
  completeOrder: (groupId) =>
    set((state) => {
      const target = state.groups.find((group) => group.id === groupId);
      if (!target?.activeOrder || target.activeOrder.items.length === 0 || target.activeOrder.state !== 'dipesan') return state;

      const completedOrder: HistoryOrder = {
        id: formatId('hist', target.name),
        groupId: target.id,
        groupName: target.name,
        location: target.location,
        ...target.activeOrder,
        completedAt: new Date().toISOString(),
      };

      return {
        history: [completedOrder, ...state.history],
        groups: state.groups.map((group) =>
          group.id !== groupId
            ? group
            : {
                ...group,
                activeOrder: null,
              },
        ),
      };
    }),
}), {
  name: 'kilat-grup-v1',
  version: 2,
  migrate: (persisted) => {
    const data = persisted as { groups?: Group[]; history?: HistoryOrder[] };
    return {
      ...data,
      groups: (data.groups ?? seedGroups).map((group) =>
        group.activeOrder ? { ...group, activeOrder: { ...group.activeOrder, state: group.activeOrder.state ?? 'kumpul' } } : group,
      ),
    } as HyperDeliveryStore;
  },
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({ groups: state.groups, history: state.history }),
  skipHydration: true,
}));
