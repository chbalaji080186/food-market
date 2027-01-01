import { getStore } from '@netlify/blobs';
import type { Context } from '@netlify/functions';
import { SERVICE_AREAS, SITE } from '../../lib/site.ts';
import { PRODUCTS } from '../../lib/data.ts';

/** Production and previews use separate stores, so testing on a preview never touches live data. */
export function catalogStore(context: Context) {
  const name = context.deploy?.context === 'production' ? 'catalog' : 'catalog-preview';
  return getStore({ name, consistency: 'strong' });
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Same username/password check as the /admin edge function (defence in depth). */
export function isAdmin(req: Request) {
  const user = Netlify.env.get('ADMIN_USER'), pass = Netlify.env.get('ADMIN_PASSWORD');
  const h = req.headers.get('authorization') ?? '';
  if (!user || !pass || !h.startsWith('Basic ')) return false;
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
    const i = decoded.indexOf(':');
    return i > -1 && safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass);
  } catch {
    return false;
  }
}

export type CustomProduct = {
  id: string; slug: string; name: string; category: string; brand: string; unit: string;
  mrp: number; price: number; stock: number; description: string; image: string; bestseller: boolean; custom: true;
};
export type Overrides = Record<string, { price?: number; stock?: number; bestseller?: boolean }>;

// ---- Orders, grocery lists and store settings ----

export type OrderStatus = 'Placed' | 'Packed' | 'Out for delivery' | 'Delivered' | 'Cancelled';
export const ORDER_STATUSES: OrderStatus[] = ['Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'];
export type ListStatus = 'New' | 'In progress' | 'Order created';
export const LIST_STATUSES: ListStatus[] = ['New', 'In progress', 'Order created'];

export type Address = { id: string; label: string; name: string; phone: string; line: string; area: string; pincode: string };
export type StoredOrder = {
  id: string; token: string; createdAt: string;
  items: { id: string; name: string; unit: string; price: number; qty: number }[];
  subtotal: number; deliveryFee: number; total: number;
  address: Address; slot: string; payment: 'COD' | 'UPI'; status: OrderStatus; customer: string;
  /** Id of the signed-in customer who placed it; guests have none. */
  account?: string;
};
export type StoredList = { id: string; token: string; createdAt: string; name: string; phone: string; note: string; status: ListStatus };
export type Settings = { freeDeliveryAbove: number; deliveryFee: number; areas: { name: string; pincode: string; eta: number }[] };

export const DEFAULT_SETTINGS: Settings = { freeDeliveryAbove: SITE.freeDeliveryAbove, deliveryFee: SITE.deliveryFee, areas: SERVICE_AREAS };

export async function readSettings(store: ReturnType<typeof getStore>): Promise<Settings> {
  const saved = ((await store.get('settings', { type: 'json' })) as Partial<Settings> | null) ?? {};
  // Old placeholder areas (pincodes 5000xx) are replaced by the real Nellore defaults.
  if (saved.areas?.some((a) => a.pincode.startsWith('5000'))) delete saved.areas;
  return { ...DEFAULT_SETTINGS, ...saved };
}

/** Current price and stock for every product (built-in + admin-added, after admin edits). */
export async function priceBook(store: ReturnType<typeof getStore>) {
  const [custom, overrides] = await Promise.all([
    store.get('products', { type: 'json' }) as Promise<CustomProduct[] | null>,
    store.get('overrides', { type: 'json' }) as Promise<Overrides | null>,
  ]);
  const book = new Map<string, { name: string; unit: string; price: number; stock: number }>();
  for (const p of [...PRODUCTS, ...(custom ?? [])]) {
    const o = overrides?.[p.id] ?? {};
    book.set(p.id, { name: p.name, unit: p.unit, price: o.price ?? p.price, stock: o.stock ?? p.stock });
  }
  return book;
}

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
export const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
export const clip = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
