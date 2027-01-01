'use client';

// Client-side store. The cart and a guest's data live in the browser (localStorage). A signed-in customer's
// profile, addresses, wishlist and orders live on the server (netlify/functions/auth-api.mts) and are copied here.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, PRODUCTS, type Product } from './data';
import { claimable, dropDemoUser, signIn, signOut, type Personal } from './accounts';
import { SERVICE_AREAS, SITE, type ServiceArea } from './site';

export type OrderStatus = 'Placed' | 'Packed' | 'Out for delivery' | 'Delivered' | 'Cancelled';
export type Address = { id: string; label: string; name: string; phone: string; line: string; area: string; pincode: string };
export type OrderItem = { id: string; name: string; unit: string; price: number; qty: number };
export type Order = {
  id: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  address: Address;
  slot: string;
  payment: 'COD' | 'UPI';
  status: OrderStatus;
  customer: string;
  /** Private key that lets this browser look up the order's live status on the server. */
  token?: string;
};
export type UploadedList = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  note: string;
  image: string; // data URL (demo) — Supabase Storage URL in production
  status: 'New' | 'In progress' | 'Order created';
};
/** `id` comes from the server. Sign-ins saved by the old demo have none. */
export type User = { id?: string; name: string; phone: string; email?: string };
export type Customer = {
  id: string; guest: boolean; name: string; email: string; phone: string; addresses: Address[];
  joined: string | null; lastSignIn: string | null; orderIds: string[]; spent: number; lastOrder: string | null;
};
type AccountData = Omit<Personal<Order, Address>, 'cart'> & { user: User };
type Result = { ok: boolean; error?: string };
export type Settings = { freeDeliveryAbove: number; deliveryFee: number; areas: ServiceArea[] };
type Overrides = Record<string, { price?: number; stock?: number; bestseller?: boolean }>;

type State = {
  cart: Record<string, number>;
  wishlist: string[];
  orders: Order[];
  addresses: Address[];
  lists: UploadedList[];
  user: User | null;
  location: ServiceArea | null;
  overrides: Overrides;
  settings: Settings;
  /** Other customers who used this browser, kept apart from the current one. */
  parked: Record<string, Personal<Order, Address>>;
};

const initial: State = {
  cart: {},
  wishlist: [],
  orders: [],
  addresses: [],
  lists: [],
  user: null,
  location: null,
  overrides: {},
  settings: { freeDeliveryAbove: SITE.freeDeliveryAbove, deliveryFee: SITE.deliveryFee, areas: SERVICE_AREAS },
  parked: {},
};

const KEY = 'food-market-v1';

type Store = State & {
  ready: boolean;
  products: Product[];
  productById: (id: string) => Product | undefined;
  setQty: (id: string, qty: number) => void;
  add: (id: string) => void;
  toggleWish: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  deliveryFee: number;
  placeOrder: (o: Omit<Order, 'id' | 'createdAt' | 'status' | 'items' | 'subtotal' | 'deliveryFee' | 'total' | 'customer'>) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  refreshMyOrders: () => Promise<void>;
  cancelOrder: (id: string) => Promise<void>;
  /** Admin view (live site: all customers' orders and lists from the server). */
  adminOrders: Order[];
  adminLists: UploadedList[];
  adminCustomers: Customer[];
  loadAdmin: () => Promise<void>;
  adminSetOrderStatus: (id: string, s: OrderStatus) => Promise<void>;
  adminSetListStatus: (id: string, s: UploadedList['status']) => Promise<void>;
  setOrderStatus: (id: string, s: OrderStatus) => void;
  addOrders: (o: Order[]) => void;
  saveAddress: (a: Omit<Address, 'id'> & { id?: string }) => Address;
  removeAddress: (id: string) => void;
  addList: (l: Omit<UploadedList, 'id' | 'createdAt' | 'status'>) => Promise<{ ok: boolean; id?: string; error?: string }>;
  setListStatus: (id: string, s: UploadedList['status']) => void;
  /** Email a one-time code. The challenge goes back to verifyCode with the code. */
  sendCode: (email: string) => Promise<Result & { challenge?: string }>;
  verifyCode: (challenge: string, code: string) => Promise<Result & { user?: User; reason?: 'wrong' | 'expired' }>;
  updateProfile: (p: { name: string; phone: string }) => Promise<Result>;
  logout: () => Promise<Result>;
  deleteAccount: () => Promise<Result>;
  setLocation: (a: ServiceArea) => void;
  setOverride: (id: string, o: Overrides[string]) => void;
  /** 'online' when the Netlify catalog API answers (live site); 'offline' in previews without a backend. */
  api: 'loading' | 'online' | 'offline';
  addProduct: (p: NewProduct, imageDataUrl: string) => Promise<{ ok: boolean; error?: string }>;
  deleteProduct: (id: string) => Promise<{ ok: boolean; error?: string }>;
  setSettings: (s: Partial<Settings>) => void;
  toast: string | null;
  notify: (msg: string) => void;
};

export type NewProduct = { name: string; category: string; brand: string; unit: string; mrp: number; price: number; stock: number; description: string; bestseller: boolean };

const Ctx = createContext<Store | null>(null);

async function call(url: string, body?: unknown): Promise<{ ok: boolean; error?: string; [k: string]: any }> {
  try {
    const res = await fetch(url, body === undefined ? { cache: 'no-store', credentials: 'same-origin' } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? (res.status === 401 ? 'Please sign in to the admin again.' : `Server error (${res.status})`) };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Could not reach the server. Check your internet connection.' };
  }
}

async function postAdmin(body: unknown): Promise<{ ok: boolean; error?: string; [k: string]: unknown }> {
  try {
    const res = await fetch('/admin/api/catalog', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error ?? (res.status === 401 ? 'Please sign in to the admin again.' : `Server error (${res.status})`) };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: 'Could not reach the server.' };
  }
}

const uid = (p: string) => p + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
    // Follow sign-in and sign-out in other tabs, so an old tab can't bring back the previous customer's data.
    const sync = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return;
      try { setState({ ...initial, ...JSON.parse(e.newValue) }); } catch {}
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout((notify as any)._t);
    (notify as any)._t = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Catalog from the server: products added in the admin + price/stock edits (shared by all visitors).
  const [api, setApi] = useState<'loading' | 'online' | 'offline'>('loading');
  const [custom, setCustom] = useState<Product[]>([]);
  const [serverOverrides, setServerOverrides] = useState<Overrides>({});
  const [serverSettings, setServerSettings] = useState<Settings | null>(null);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminLists, setAdminLists] = useState<UploadedList[]>([]);
  const [adminCustomers, setAdminCustomers] = useState<Customer[]>([]);
  const settingsTimer = useRef<number>();
  const syncTimer = useRef<number>();

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog', { cache: 'no-store' });
      if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) throw new Error();
      const data = await res.json();
      setCustom(
        (data.products ?? []).map((p: Product) => {
          const cat = CATEGORIES.find((c) => c.slug === p.category);
          return { ...p, shape: cat?.shape ?? 'box', color: cat?.color ?? '#1f7a45', custom: true };
        }),
      );
      setServerOverrides(data.overrides ?? {});
      const st = await fetch('/api/settings', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (st) setServerSettings(st);
      setApi('online');
    } catch {
      setApi('offline');
    }
  }, []);
  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const overrides = api === 'online' ? serverOverrides : state.overrides;
  const settings: Settings = api === 'online' && serverSettings ? serverSettings : state.settings;
  const products = useMemo(
    () => [...PRODUCTS, ...custom].map((p) => ({ ...p, ...overrides[p.id] })),
    [custom, overrides],
  );
  const productById = useCallback((id: string) => products.find((p) => p.id === id), [products]);

  const cartSubtotal = Object.entries(state.cart).reduce((s, [id, q]) => s + (productById(id)?.price ?? 0) * q, 0);
  const cartCount = Object.values(state.cart).reduce((s, q) => s + q, 0);
  const deliveryFee = cartSubtotal === 0 || cartSubtotal >= settings.freeDeliveryAbove ? 0 : settings.deliveryFee;

  // ---- Signed-in customer ----
  const latest = useRef(state);
  latest.current = state;

  /** Show what the server holds for this account, after adding anything this customer did here as a guest. */
  const adopt = useCallback(async (data: AccountData) => {
    const mine = claimable(latest.current, data.user);
    let account = data;
    let merged = false;
    if (mine.orders.length || mine.addresses.length || mine.wishlist.length) {
      const r = await call('/api/auth/merge', { as: data.user.id, ...mine, orders: mine.orders.map((o) => ({ id: o.id, token: o.token })) });
      if (r.ok) { account = r as unknown as AccountData; merged = true; }
    }
    setState((s) => signIn(s, account, merged));
  }, []);

  /** Send a change to the account. If the sign-in has ended, sign out here too. */
  const save = useCallback(async (action: string, body: object) => {
    const r = await call(`/api/auth/${action}`, { as: latest.current.user?.id, ...body });
    if (r.signedOut) setState((s) => signOut(s, true));
    if (!r.ok) notify(r.error ?? 'Could not save');
    return r;
  }, [notify]);

  // On opening the site, check the sign-in this browser remembers. The server decides, not the saved copy.
  const loadAccount = useCallback(async () => {
    const r = await call('/api/auth/me');
    if (!r.ok) return;
    if (r.user) await adopt(r as unknown as AccountData);
    else setState((s) => (s.user?.id ? signOut(s, true) : s));
  }, [adopt]);
  const remembered = ready && !!state.user;
  useEffect(() => {
    if (!remembered || api !== 'online') return;
    if (latest.current.user?.id) loadAccount();
    else setState(dropDemoUser);
  }, [remembered, api, loadAccount]);

  const store: Store = {
    ...state,
    settings,
    ready,
    products,
    productById,
    cartCount,
    cartSubtotal,
    deliveryFee,
    toast,
    notify,
    setQty: (id, qty) =>
      setState((s) => {
        const cart = { ...s.cart };
        if (qty <= 0) delete cart[id];
        else cart[id] = Math.min(qty, 20);
        return { ...s, cart };
      }),
    add: (id) => {
      setState((s) => ({ ...s, cart: { ...s.cart, [id]: Math.min((s.cart[id] ?? 0) + 1, 20) } }));
      notify('Added to cart');
    },
    toggleWish: (id) => {
      const has = state.wishlist.includes(id);
      setState((s) => ({ ...s, wishlist: has ? s.wishlist.filter((w) => w !== id) : [...s.wishlist.filter((w) => w !== id), id] }));
      notify(has ? 'Removed from wishlist' : 'Saved to wishlist');
      if (state.user?.id) save('wishlist', { id, on: !has });
    },
    clearCart: () => setState((s) => ({ ...s, cart: {} })),
    placeOrder: async (o) => {
      const items: OrderItem[] = Object.entries(state.cart).map(([id, qty]) => {
        const p = productById(id)!;
        return { id, name: p.name, unit: p.unit, price: p.price, qty };
      });
      const order: Order = {
        ...o,
        id: uid('FM'),
        createdAt: new Date().toISOString(),
        items,
        subtotal: cartSubtotal,
        deliveryFee,
        total: cartSubtotal + deliveryFee,
        status: 'Placed',
        customer: state.user?.name || o.address.name,
      };
      if (api !== 'online') {
        setState((s) => ({ ...s, orders: [order, ...s.orders], cart: {} }));
        return { ok: true, order };
      }
      // Live site: the server re-checks prices and stock and stores the order for the admin.
      const r = await call('/api/orders', {
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        address: o.address, slot: o.slot, payment: o.payment, customer: order.customer, signedIn: !!state.user?.id,
      });
      if (r.signedOut) setState((s) => signOut(s, true));
      if (!r.ok) return { ok: false, error: r.error };
      const saved = r.order as Order;
      setState((s) => ({ ...s, orders: [saved, ...s.orders], cart: {} }));
      return { ok: true, order: saved };
    },
    refreshMyOrders: async () => {
      if (state.user?.id) return loadAccount();
      const mine = state.orders.filter((o) => o.token).map((o) => ({ id: o.id, token: o.token }));
      if (api !== 'online' || !mine.length) return;
      const r = await call('/api/orders/status', { orders: mine });
      if (!r.ok) return;
      const live = new Map((r.orders as Order[]).map((o) => [o.id, o.status]));
      setState((s) => ({ ...s, orders: s.orders.map((o) => (live.has(o.id) ? { ...o, status: live.get(o.id)! } : o)) }));
    },
    cancelOrder: async (id) => {
      const o = state.orders.find((x) => x.id === id);
      if (!o) return;
      if (api !== 'online' || !o.token) {
        setState((s) => ({ ...s, orders: s.orders.map((x) => (x.id === id ? { ...x, status: 'Cancelled' } : x)) }));
        return;
      }
      const r = await call('/api/orders/status', { orders: [{ id, token: o.token }], cancel: id });
      const st = r.ok ? (r.orders as Order[])[0]?.status : undefined;
      if (st) setState((s) => ({ ...s, orders: s.orders.map((x) => (x.id === id ? { ...x, status: st } : x)) }));
      notify(st === 'Cancelled' ? 'Order cancelled' : 'This order is already being packed. Please call us to cancel.');
    },
    adminOrders,
    adminLists,
    adminCustomers,
    loadAdmin: async () => {
      if (api !== 'online') return;
      const [o, l, c] = await Promise.all([call('/admin/api/orders'), call('/admin/api/lists'), call('/admin/api/customers')]);
      if (o.ok) setAdminOrders(o.orders);
      if (l.ok) setAdminLists(l.lists);
      if (c.ok) setAdminCustomers(c.customers);
      if (!o.ok || !l.ok || !c.ok) notify(o.error ?? l.error ?? c.error ?? 'Could not load orders');
    },
    adminSetOrderStatus: async (id, status) => {
      if (api !== 'online') return store.setOrderStatus(id, status);
      setAdminOrders((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
      const r = await call('/admin/api/orders', { id, status });
      notify(r.ok ? `Order ${id}: ${status}` : r.error ?? 'Could not update');
    },
    adminSetListStatus: async (id, status) => {
      if (api !== 'online') return store.setListStatus(id, status);
      setAdminLists((list) => list.map((l) => (l.id === id ? { ...l, status } : l)));
      const r = await call('/admin/api/lists', { id, status });
      if (!r.ok) notify(r.error ?? 'Could not update');
    },
    addOrders: (list) => setState((s) => ({ ...s, orders: [...list, ...s.orders] })),
    setOrderStatus: (id, status) =>
      setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) })),
    saveAddress: (a) => {
      const addr: Address = { ...a, id: a.id ?? uid('A') };
      setState((s) => ({
        ...s,
        addresses: s.addresses.some((x) => x.id === addr.id)
          ? s.addresses.map((x) => (x.id === addr.id ? addr : x))
          : [...s.addresses, addr],
      }));
      if (state.user?.id) save('address', { save: addr });
      return addr;
    },
    removeAddress: (id) => {
      setState((s) => ({ ...s, addresses: s.addresses.filter((a) => a.id !== id) }));
      if (state.user?.id) save('address', { remove: id });
    },
    addList: async (l) => {
      if (api === 'online') {
        const r = await call('/api/lists', l);
        return r.ok ? { ok: true, id: r.id } : { ok: false, error: r.error };
      }
      const list: UploadedList = { ...l, id: uid('L'), createdAt: new Date().toISOString(), status: 'New' };
      try {
        setState((s) => ({ ...s, lists: [list, ...s.lists] }));
      } catch {
        return { ok: false, error: 'Could not save the list. Please try a smaller photo.' };
      }
      return { ok: true, id: list.id };
    },
    setListStatus: (id, status) =>
      setState((s) => ({ ...s, lists: s.lists.map((l) => (l.id === id ? { ...l, status } : l)) })),
    sendCode: (email) => call('/api/auth/start', { email }),
    verifyCode: async (challenge, code) => {
      const r = await call('/api/auth/verify', { challenge, code });
      if (!r.ok) return r;
      await adopt(r as unknown as AccountData);
      return { ok: true, user: r.user };
    },
    updateProfile: async (p) => {
      const r = await call('/api/auth/profile', { as: state.user?.id, ...p });
      if (r.signedOut) setState((s) => signOut(s, true));
      if (r.ok) await adopt(r as unknown as AccountData);
      return r;
    },
    logout: async () => {
      // Stay signed in if the server can't be told, or the next person here could still open this account.
      const r = await call('/api/auth/logout', {});
      if (r.ok) setState((s) => signOut(s));
      return r;
    },
    deleteAccount: async () => {
      const r = await call('/api/auth/delete', { as: state.user?.id });
      if (r.ok || r.signedOut) setState((s) => signOut({ ...s, cart: {} }));
      return r;
    },
    setLocation: (location) => setState((s) => ({ ...s, location })),
    setOverride: (id, o) => {
      if (api !== 'online') {
        setState((s) => ({ ...s, overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...o } } }));
        return;
      }
      setServerOverrides((prev) => {
        const next = { ...prev, [id]: { ...prev[id], ...o } };
        window.clearTimeout(syncTimer.current);
        syncTimer.current = window.setTimeout(async () => {
          const r = await postAdmin({ action: 'overrides', overrides: next });
          notify(r.ok ? 'Saved' : r.error ?? 'Could not save');
        }, 700);
        return next;
      });
    },
    api,
    addProduct: async (p, image) => {
      const r = await postAdmin({ action: 'add', product: p, image });
      if (r.ok) await loadCatalog();
      return r;
    },
    deleteProduct: async (id) => {
      const r = await postAdmin({ action: 'delete', id });
      if (r.ok) await loadCatalog();
      return r;
    },
    setSettings: (st) => {
      if (api !== 'online' || !serverSettings) {
        setState((s) => ({ ...s, settings: { ...s.settings, ...st } }));
        return;
      }
      const next = { ...serverSettings, ...st };
      setServerSettings(next);
      window.clearTimeout(settingsTimer.current);
      settingsTimer.current = window.setTimeout(async () => {
        const r = await call('/admin/api/settings', next);
        notify(r.ok ? 'Delivery settings saved' : r.error ?? 'Could not save settings');
      }, 700);
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
