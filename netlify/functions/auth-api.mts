// Customer account API. Everything except verify needs the sign-in cookie.
//   POST /api/auth/verify    { challenge, code }              signs this browser in
//   GET  /api/auth/me                                         profile, addresses, wishlist and orders
//   POST /api/auth/profile   { name, phone }
//   POST /api/auth/address   { save: address } or { remove: id }
//   POST /api/auth/wishlist  { id, on }
//   POST /api/auth/merge     { orders, addresses, wishlist }  brings a guest's data into the account
//   POST /api/auth/logout
//   POST /api/auth/delete    deletes the account
import type { Context } from '@netlify/functions';
import * as auth from '../lib/auth.mts';
import { catalogStore, clip, json, type Address } from '../lib/shared.mts';

const PHONE = /^\d{10}$/, PIN = /^\d{6}$/;
const list = (v: unknown, max: number): any[] => (Array.isArray(v) ? v.slice(0, max) : []);
const productId = (v: unknown) => clip(v, 80);

function cleanAddress(a: any): Address | null {
  const c = { id: clip(a?.id, 40), label: clip(a?.label, 20) || 'Home', name: clip(a?.name, 60), phone: clip(a?.phone, 10), line: clip(a?.line, 200), area: clip(a?.area, 60), pincode: clip(a?.pincode, 6) };
  return c.id && c.name && PHONE.test(c.phone) && c.line && c.area && PIN.test(c.pincode) ? c : null;
}
const putAddress = (all: Address[], a: Address) => (all.some((x) => x.id === a.id) ? all.map((x) => (x.id === a.id ? a : x)) : [...all, a]).slice(-20);

const withCookie = (res: Response, cookie?: string) => { if (cookie) res.headers.append('set-cookie', cookie); return res; };

export default async (req: Request, context: Context) => {
  const action = new URL(req.url).pathname.replace(/\/$/, '').split('/').pop();
  const store = catalogStore(context);
  const everything = async (u: auth.StoredUser) => ({
    ok: true, user: { id: u.id, email: u.email, name: u.name, phone: u.phone }, addresses: u.addresses, wishlist: u.wishlist, orders: await auth.ordersOf(store, u.id),
  });

  if (req.method === 'GET' && action === 'me') {
    const a = await auth.currentAccount(req, store);
    return a ? withCookie(json(await everything(a.user)), await auth.renew(req, store, a)) : json({ ok: true, user: null });
  }
  // Other websites can't send JSON here with the customer's cookie, so this also blocks forged requests.
  if (req.method !== 'POST' || !(req.headers.get('content-type') ?? '').includes('application/json')) return json({ error: 'Not found' }, 404);
  let body: any;
  try { body = (await req.json()) ?? {}; } catch { return json({ error: 'Invalid JSON' }, 400); }

  if (action === 'verify') {
    const r = await auth.checkCode(store, String(body.challenge ?? ''), String(body.code ?? ''));
    if ('error' in r) return json({ error: r.error === 'wrong' ? 'That code is not right. Check the email and try again.' : 'This code has expired. Ask for a new one.', reason: r.error }, 400);
    const { user, setCookie } = await auth.signIn(store, r.email);
    return withCookie(json(await everything(user)), setCookie);
  }

  const a = await auth.currentAccount(req, store);
  if (action === 'logout') {
    if (a) await auth.signOut(store, a);
    return withCookie(json({ ok: true }), auth.clearCookie);
  }
  // `as` is the account the page is showing. An old tab must not change the account of whoever signed in since.
  if (!a || (body.as && body.as !== a.user.id)) return json({ error: 'Please sign in again.', signedOut: true }, 401);

  if (action === 'delete') {
    await auth.deleteUser(store, a);
    return withCookie(json({ ok: true }), auth.clearCookie);
  }

  let change: ((u: auth.StoredUser) => auth.StoredUser) | null = null;
  if (action === 'profile') {
    const name = clip(body.name, 60), phone = clip(body.phone, 10);
    if (!name) return json({ error: 'Please tell us your name.' }, 400);
    if (!PHONE.test(phone)) return json({ error: 'Enter a valid 10-digit mobile number.' }, 400);
    change = (u) => ({ ...u, name, phone });
  } else if (action === 'address' && body.remove) {
    change = (u) => ({ ...u, addresses: u.addresses.filter((x) => x.id !== body.remove) });
  } else if (action === 'address') {
    const address = cleanAddress(body.save);
    if (!address) return json({ error: 'Please check the address (10-digit phone, 6-digit pincode).' }, 400);
    change = (u) => ({ ...u, addresses: putAddress(u.addresses, address) });
  } else if (action === 'wishlist') {
    const id = productId(body.id);
    change = (u) => ({ ...u, wishlist: [...u.wishlist.filter((w) => w !== id), ...(body.on && id ? [id] : [])].slice(-200) });
  } else if (action === 'merge') {
    for (const o of list(body.orders, 50)) await auth.claimOrder(store, a.user.id, clip(o?.id, 40), clip(o?.token, 64));
    const addresses = list(body.addresses, 20).map(cleanAddress).filter((x): x is Address => !!x);
    const wishlist = list(body.wishlist, 200).map(productId).filter(Boolean);
    change = (u) => ({ ...u, addresses: addresses.reduce(putAddress, u.addresses), wishlist: [...new Set([...u.wishlist, ...wishlist])].slice(-200) });
  }
  if (!change) return json({ error: 'Not found' }, 404);
  const user = await auth.updateUser(store, a, change);
  return user ? json(await everything(user)) : json({ error: 'Please sign in again.', signedOut: true }, 401);
};

export const config = { path: ['/api/auth/verify', '/api/auth/me', '/api/auth/profile', '/api/auth/address', '/api/auth/wishlist', '/api/auth/merge', '/api/auth/logout', '/api/auth/delete'] };
