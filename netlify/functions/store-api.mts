// Public store API (no login):
//   GET  /api/settings          delivery fee, free-delivery threshold, delivery areas
//   POST /api/orders            place an order (prices are re-checked on the server)
//   POST /api/orders/status     a customer's own orders by id + private token; { cancel: id } cancels while still "Placed"
//   POST /api/lists             upload a grocery list photo
import type { Context } from '@netlify/functions';
import { isServiced, notServiced, openSlots } from '../../lib/site.ts';
import { currentAccount, linkOrder } from '../lib/auth.mts';
import { catalogStore, clip, json, newId, newToken, priceBook, readSettings, type StoredList, type StoredOrder } from '../lib/shared.mts';

const PHONE = /^\d{10}$/, PIN = /^\d{6}$/;
const MAX_LIST_IMAGE = 3 * 1024 * 1024;

export default async (req: Request, context: Context) => {
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  const store = catalogStore(context);

  if (path === '/api/settings' && req.method === 'GET') return json(await readSettings(store));
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  if (path === '/api/orders') {
    const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
    if (!items.length) return json({ error: 'Your cart is empty.' }, 400);
    const a = body.address ?? {};
    const address = {
      id: clip(a.id, 40), label: clip(a.label, 20) || 'Home', name: clip(a.name, 60), phone: clip(a.phone, 10),
      line: clip(a.line, 200), area: clip(a.area, 60), pincode: clip(a.pincode, 6),
    };
    if (!address.name || !PHONE.test(address.phone) || !address.line || !address.area || !PIN.test(address.pincode))
      return json({ error: 'Please check the delivery address (10-digit phone, 6-digit pincode).' }, 400);

    const slot = clip(body.slot, 60);
    if (!openSlots().includes(slot)) return json({ error: 'That delivery time has passed. Please go back and choose another.' }, 409);
    // No online payment is connected yet, so an order can never arrive already paid.
    if (body.payment !== 'COD') return json({ error: 'UPI payment is not available yet. Please choose Cash on Delivery.' }, 400);
    const settings = await readSettings(store);
    if (!isServiced(settings.areas, address.pincode)) return json({ error: notServiced(settings.areas) }, 400);

    const book = await priceBook(store);
    const lines: StoredOrder['items'] = [];
    for (const it of items) {
      const p = book.get(String(it.id));
      const qty = Math.min(20, Math.max(1, Math.floor(Number(it.qty) || 0)));
      if (!p) return json({ error: 'An item in your cart is no longer available. Please refresh.' }, 409);
      if (p.stock <= 0) return json({ error: `${p.name} is out of stock.` }, 409);
      lines.push({ id: String(it.id), name: p.name, unit: p.unit, price: p.price, qty });
    }
    // A signed-in customer's order is linked to their account, so they see it on every device.
    const account = body.signedIn ? await currentAccount(req, store) : null;
    if (body.signedIn && !account) return json({ error: 'Your sign-in has ended. Sign in again, or place the order as a guest.', signedOut: true }, 401);

    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const deliveryFee = subtotal >= settings.freeDeliveryAbove ? 0 : settings.deliveryFee;
    const order: StoredOrder = {
      id: newId('FM'), token: newToken(), createdAt: new Date().toISOString(), items: lines,
      subtotal, deliveryFee, total: subtotal + deliveryFee, address,
      slot, payment: 'COD',
      status: 'Placed', customer: clip(body.customer, 60) || address.name,
    };
    if (account) order.account = account.user.id;
    await store.setJSON(`orders/${order.id}`, order);
    if (account) await linkOrder(store, account.user.id, order.id);
    const { account: _a, ...pub } = order;
    return json({ ok: true, order: pub });
  }

  if (path === '/api/orders/status') {
    const wanted = (Array.isArray(body.orders) ? body.orders : []).slice(0, 50) as { id: string; token: string }[];
    const out: Omit<StoredOrder, 'token' | 'account'>[] = [];
    for (const w of wanted) {
      const id = clip(w?.id, 40);
      if (!/^[A-Z0-9]+$/.test(id)) continue;
      const o = (await store.get(`orders/${id}`, { type: 'json' })) as StoredOrder | null;
      if (!o || o.token !== w.token) continue;
      if (body.cancel === id && o.status === 'Placed') {
        o.status = 'Cancelled';
        await store.setJSON(`orders/${id}`, o);
      }
      const { token: _t, account: _a, ...pub } = o;
      out.push(pub);
    }
    return json({ ok: true, orders: out });
  }

  if (path === '/api/lists') {
    const name = clip(body.name, 60), phone = clip(body.phone, 10), note = clip(body.note, 500);
    if (!name || !PHONE.test(phone)) return json({ error: 'Enter your name and a 10-digit phone number.' }, 400);
    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(body.image ?? ''));
    if (!m) return json({ error: 'Add a photo of your list (JPG, PNG or WebP).' }, 400);
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > MAX_LIST_IMAGE) return json({ error: 'Photo is too large (max 3 MB).' }, 400);
    const list: StoredList = { id: newId('L'), token: newToken(), createdAt: new Date().toISOString(), name, phone, note, status: 'New' };
    await store.set(`listimg/${list.id}`, bytes, { metadata: { contentType: m[1] } });
    await store.setJSON(`lists/${list.id}`, list);
    return json({ ok: true, id: list.id });
  }

  return json({ error: 'Not found' }, 404);
};

export const config = { path: ['/api/settings', '/api/orders', '/api/orders/status', '/api/lists'] };
