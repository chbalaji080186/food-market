// Admin API (behind the /admin login, and checked again here):
//   GET  /admin/api/orders              all orders, newest first
//   POST /admin/api/orders              { id, status }
//   GET  /admin/api/customers           accounts, and guests grouped by mobile number
//   GET  /admin/api/lists               all uploaded grocery lists
//   POST /admin/api/lists               { id, status }
//   GET  /admin/api/list-image/:id      a list's photo
//   POST /admin/api/settings            { freeDeliveryAbove, deliveryFee, areas }
import type { Context } from '@netlify/functions';
import type { StoredUser } from '../lib/auth.mts';
import { LIST_STATUSES, ORDER_STATUSES, catalogStore, clip, isAdmin, json, readSettings, type Settings, type StoredList, type StoredOrder } from '../lib/shared.mts';

async function all<T>(store: ReturnType<typeof catalogStore>, prefix: string): Promise<T[]> {
  const { blobs } = await store.list({ prefix });
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: 'json' }) as Promise<T | null>));
  return (items.filter(Boolean) as (T & { createdAt: string })[]).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Totals for each account, then for each guest. Guests have no account, so their orders are grouped by mobile number. */
function customersFrom(users: StoredUser[], orders: StoredOrder[]) {
  const summary = (own: StoredOrder[]) => ({
    orderIds: own.map((o) => o.id),
    spent: own.filter((o) => o.status !== 'Cancelled').reduce((t, o) => t + o.total, 0),
    lastOrder: own[0]?.createdAt ?? null,
  });
  const ids = new Set(users.map((u) => u.id));
  const byAccount = new Map<string, StoredOrder[]>(), byPhone = new Map<string, StoredOrder[]>();
  for (const o of orders) {
    const [map, key] = o.account && ids.has(o.account) ? [byAccount, o.account] : [byPhone, o.address.phone];
    map.set(key, [...(map.get(key) ?? []), o]);
  }
  const accounts = users.map((u) => ({
    id: u.id, guest: false, name: u.name, email: u.email, phone: u.phone, addresses: u.addresses,
    joined: u.createdAt, lastSignIn: u.lastSignIn, ...summary(byAccount.get(u.id) ?? []),
  }));
  const guests = [...byPhone].map(([phone, own]) => ({
    id: `guest-${phone}`, guest: true, name: own[0].address.name, email: '', phone,
    addresses: [...new Map(own.map((o) => [`${o.address.line}|${o.address.pincode}`.toLowerCase(), o.address])).values()],
    joined: null, lastSignIn: null, ...summary(own),
  }));
  return [...accounts, ...guests];
}

export default async (req: Request, context: Context) => {
  if (!isAdmin(req)) return json({ error: 'Login required' }, 401);
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  const store = catalogStore(context);

  if (path.startsWith('/admin/api/list-image/')) {
    const id = context.params?.id ?? '';
    if (!/^L[A-Z0-9]+$/.test(id)) return new Response('Not found', { status: 404 });
    const entry = await store.getWithMetadata(`listimg/${id}`, { type: 'arrayBuffer' });
    if (!entry) return new Response('Not found', { status: 404 });
    return new Response(entry.data, { headers: { 'content-type': String(entry.metadata?.contentType ?? 'image/jpeg'), 'cache-control': 'private, max-age=86400' } });
  }

  if (req.method === 'GET' && path === '/admin/api/orders') {
    const orders = await all<StoredOrder>(store, 'orders/');
    return json({ orders: orders.map(({ token: _t, account: _a, ...o }) => o) });
  }
  if (req.method === 'GET' && path === '/admin/api/customers') {
    const [users, orders] = await Promise.all([all<StoredUser>(store, 'auth/users/'), all<StoredOrder>(store, 'orders/')]);
    return json({ customers: customersFrom(users, orders) });
  }
  if (req.method === 'GET' && path === '/admin/api/lists') {
    const lists = await all<StoredList>(store, 'lists/');
    return json({ lists: lists.map(({ token: _t, ...l }) => ({ ...l, image: `/admin/api/list-image/${l.id}` })) });
  }
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  if (path === '/admin/api/orders' || path === '/admin/api/lists') {
    const isOrder = path.endsWith('orders');
    const id = clip(body.id, 40);
    const status = body.status;
    if (!(isOrder ? ORDER_STATUSES : LIST_STATUSES).includes(status)) return json({ error: 'Unknown status' }, 400);
    const key = `${isOrder ? 'orders' : 'lists'}/${id}`;
    const item = (await store.get(key, { type: 'json' })) as { status: string } | null;
    if (!item) return json({ error: 'Not found' }, 404);
    item.status = status;
    await store.setJSON(key, item);
    return json({ ok: true });
  }

  if (path === '/admin/api/settings') {
    const cur = await readSettings(store);
    const next: Settings = {
      freeDeliveryAbove: Number(body.freeDeliveryAbove) >= 0 ? Math.round(Number(body.freeDeliveryAbove)) : cur.freeDeliveryAbove,
      deliveryFee: Number(body.deliveryFee) >= 0 ? Math.round(Number(body.deliveryFee)) : cur.deliveryFee,
      areas: Array.isArray(body.areas)
        ? body.areas.slice(0, 100).map((a: any) => ({ name: clip(a?.name, 60), pincode: clip(a?.pincode, 6), eta: Math.min(240, Math.max(5, Math.round(Number(a?.eta) || 30))) }))
            .filter((a: { name: string; pincode: string }) => a.name && /^\d{6}$/.test(a.pincode))
        : cur.areas,
    };
    await store.setJSON('settings', next);
    return json({ ok: true, settings: next });
  }

  return json({ error: 'Not found' }, 404);
};

export const config = { path: ['/admin/api/orders', '/admin/api/customers', '/admin/api/lists', '/admin/api/settings', '/admin/api/list-image/:id'] };
