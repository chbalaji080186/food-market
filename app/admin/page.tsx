'use client';

// Store admin. /admin is behind a login (netlify/edge-functions/admin-auth.ts), and so is every /admin/api call.

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LogoMark } from '@/components/Logo';
import ProductImage from '@/components/ProductImage';
import { IconBox, IconGrid, IconTag, IconTruck, IconUpload, IconUser } from '@/components/Icons';
import { CATEGORIES, getCategory, rupees } from '@/lib/data';
import { useStore, type Customer, type OrderStatus } from '@/lib/store';

const TABS = [
  ['dashboard', 'Dashboard', IconGrid],
  ['orders', 'Orders', IconBox],
  ['customers', 'Customers', IconUser],
  ['products', 'Products & Stock', IconTag],
  ['lists', 'Uploaded Lists', IconUpload],
  ['delivery', 'Delivery & Banners', IconTruck],
] as const;
type Tab = (typeof TABS)[number][0];
const STATUSES: OrderStatus[] = ['Placed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'];
const badge: Record<string, string> = {
  Placed: 'bg-accent-300 text-ink', Packed: 'bg-blue-100 text-blue-800', 'Out for delivery': 'bg-purple-100 text-purple-800',
  Delivered: 'bg-brand-100 text-brand-700', Cancelled: 'bg-red-100 text-red-700',
  New: 'bg-accent-300 text-ink', 'In progress': 'bg-blue-100 text-blue-800', 'Order created': 'bg-brand-100 text-brand-700',
};

export default function Admin() {
  const s = useStore();
  const [tab, setTab] = useState<Tab>('dashboard');
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1).replace(/^admin-/, '') as Tab; if (TABS.some((t) => t[0] === h)) setTab(h); };
    read(); addEventListener('hashchange', read); return () => removeEventListener('hashchange', read);
  }, []);
  useEffect(() => {
    if (s.api === 'online') s.loadAdmin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.api]);
  const lists = s.api === 'online' ? s.adminLists : s.lists;
  const go = (t: Tab) => { setTab(t); history.replaceState(null, '', `#admin-${t}`); };

  return (
    <div className="grid min-h-screen grid-cols-[250px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-brand-900 p-4 text-white">
        <div className="mb-8 flex items-center gap-2.5 px-2 pt-2">
          <LogoMark className="h-9 w-9" />
          <span className="leading-tight"><b className="block font-display text-lg">SVS Mart</b><span className="text-xs text-white/60">Store admin</span></span>
        </div>
        {TABS.map(([k, l, I]) => (
          <button key={k} onClick={() => go(k)} className={`mb-1 flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold ${tab === k ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/5'}`}>
            <I className="h-5 w-5" /> {l}
            {k === 'lists' && lists.filter((x) => x.status === 'New').length > 0 && (
              <span className="ml-auto rounded-full bg-accent-400 px-2 text-xs text-ink">{lists.filter((x) => x.status === 'New').length}</span>
            )}
          </button>
        ))}
        <Link href="/" className="mt-auto rounded-xl border border-white/15 px-4 py-2.5 text-center text-sm font-semibold hover:bg-white/10">← View store</Link>
        <p className="mt-3 px-2 text-[11px] text-white/45">{s.api === 'online' ? 'Connected to the store server' : 'Demo mode · data stays in this browser'}</p>
      </aside>
      <main className="p-8">
        {tab === 'dashboard' && <Dashboard go={go} />}
        {tab === 'orders' && <Orders />}
        {tab === 'customers' && <Customers />}
        {tab === 'products' && <Products />}
        {tab === 'lists' && <Lists />}
        {tab === 'delivery' && <Settings />}
      </main>
    </div>
  );
}

/** Orders and lists: from the server on the live site, from this browser in preview mode. */
function useAdminData() {
  const s = useStore();
  const online = s.api === 'online';
  return { s, online, orders: online ? s.adminOrders : s.orders, lists: online ? s.adminLists : s.lists };
}

function H({ t, children }: { t: string; children?: React.ReactNode }) {
  return <div className="mb-6 flex items-center justify-between"><h1 className="text-3xl font-semibold">{t}</h1><div className="flex gap-2">{children}</div></div>;
}

function Dashboard({ go }: { go: (t: Tab) => void }) {
  const { s, online, orders, lists } = useAdminData();
  const live = orders.filter((o) => o.status !== 'Cancelled');
  const revenue = live.reduce((t, o) => t + o.total, 0);
  const pending = orders.filter((o) => ['Placed', 'Packed', 'Out for delivery'].includes(o.status)).length;
  const low = s.products.filter((p) => p.stock < 10);
  const sold = useMemo(() => {
    const m: Record<string, number> = {};
    live.forEach((o) => o.items.forEach((i) => (m[i.name] = (m[i.name] ?? 0) + i.qty)));
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [live]);
  const maxSold = sold[0]?.[1] ?? 1;

  return (
    <>
      <H t="Dashboard">{online ? <button onClick={() => s.loadAdmin()} className="btn-outline bg-white">Refresh</button> : <SampleData />}</H>
      <div className="grid grid-cols-4 gap-5">
        {[
          ['Revenue', rupees(revenue), `${live.length} orders`],
          ['Open orders', String(pending), 'Placed, packed or on the way'],
          ['New lists', String(lists.filter((l) => l.status === 'New').length), 'Waiting for a call back'],
          ['Low stock', String(low.length), 'Products under 10 units'],
        ].map(([l, v, sub]) => (
          <div key={l} className="card p-6"><p className="text-sm font-semibold text-ink/55">{l}</p><p className="mt-1 text-4xl font-bold">{v}</p><p className="mt-1 text-xs text-ink/50">{sub}</p></div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-6">
        <div className="card p-6">
          <div className="mb-4 flex justify-between"><h2 className="font-sans text-lg font-bold">Recent orders</h2><button onClick={() => go('orders')} className="text-sm font-semibold text-brand-600">View all</button></div>
          {orders.length === 0 ? <p className="py-8 text-center text-sm text-ink/55">{online ? 'No orders yet. New orders from customers will appear here.' : 'No orders yet. Place one from the store, or add sample data.'}</p> : (
            <table className="w-full text-sm"><tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="border-t border-black/5"><td className="py-2.5 font-semibold">{o.id}</td><td>{o.customer}</td><td>{rupees(o.total)}</td><td className="text-right"><span className={`chip ${badge[o.status]}`}>{o.status}</span></td></tr>
              ))}
            </tbody></table>
          )}
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-sans text-lg font-bold">Top products</h2>
          {sold.length === 0 ? <p className="py-8 text-center text-sm text-ink/55">Sales will show here.</p> : (
            <ul className="space-y-3">
              {sold.map(([n, q]) => (
                <li key={n} className="text-sm"><div className="flex justify-between"><span>{n}</span><b>{q}</b></div><div className="mt-1 h-2 rounded-full bg-brand-50"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(q / maxSold) * 100}%` }} /></div></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function SampleData() {
  const s = useStore();
  const add = () => {
    const names = ['Priya S', 'Ravi K', 'Anitha M', 'Suresh B', 'Lakshmi P'];
    const statuses: OrderStatus[] = ['Placed', 'Packed', 'Out for delivery', 'Delivered', 'Delivered'];
    const orders = names.map((n, k) => {
      const items = s.products.filter((_, i) => (i + k) % 9 === 0).slice(0, 4).map((p, j) => ({ id: p.id, name: p.name, unit: p.unit, price: p.price, qty: j + 1 }));
      const subtotal = items.reduce((t, i) => t + i.price * i.qty, 0);
      const deliveryFee = subtotal >= s.settings.freeDeliveryAbove ? 0 : s.settings.deliveryFee;
      const area = s.settings.areas[k % s.settings.areas.length];
      return {
        id: `FMDEMO${k + 1}`,
        createdAt: new Date(Date.now() - k * 3600_000).toISOString(),
        items, subtotal, deliveryFee, total: subtotal + deliveryFee,
        address: { id: `AD${k}`, label: 'Home', name: n, phone: `90000000${k}${k}`, line: `${k + 3}-1${k} Main Street`, area: area?.name ?? 'Market Road', pincode: area?.pincode ?? '500001' },
        slot: 'Express (within 30 min)', payment: (k % 2 ? 'UPI' : 'COD') as 'UPI' | 'COD', status: statuses[k], customer: n,
      };
    });
    s.addOrders(orders.filter((o) => !s.orders.some((x) => x.id === o.id)));
    s.notify('Sample orders added');
  };
  return <button onClick={add} className="btn-outline bg-white">+ Add sample orders</button>;
}

function toCsv(rows: (string | number)[][]) {
  // Customers type some of this text. A leading apostrophe stops Excel from running it as a formula.
  const cell = (c: string | number) => `"${String(c).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  return rows.map((r) => r.map(cell).join(',')).join('\n');
}

function Orders() {
  const { s, online, orders } = useAdminData();
  const [filter, setFilter] = useState<string>('All');
  const list = orders.filter((o) => filter === 'All' || o.status === filter);
  const csv = () => toCsv([
    ['Order ID', 'Date', 'Customer', 'Phone', 'Area', 'Items', 'Total', 'Payment', 'Slot', 'Status'],
    ...list.map((o) => [o.id, o.createdAt, o.customer, o.address.phone, o.address.area, o.items.map((i) => `${i.name} x${i.qty}`).join('; '), o.total, o.payment, o.slot, o.status]),
  ]);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' }));
    a.download = `food-market-orders-${new Date().toLocaleDateString('en-CA')}.csv`;
    a.click();
  };
  const copy = async () => { try { await navigator.clipboard.writeText(csv()); s.notify('CSV copied'); } catch { s.notify('Copy not allowed here'); } };
  return (
    <>
      <H t="Orders">
        {online && <button onClick={() => s.loadAdmin()} className="btn-ghost border border-black/10 bg-white">Refresh</button>}
        <select className="input w-48 bg-white" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option>All</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}
        </select>
        <button onClick={copy} className="btn-ghost border border-black/10 bg-white">Copy CSV</button>
        <button onClick={download} className="btn-primary">Export CSV</button>
      </H>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-ink/60"><tr><th className="px-5 py-3">Order</th><th>Customer</th><th>Items</th><th>Slot</th><th>Payment</th><th>Total</th><th className="pr-5">Status</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={7} className="py-12 text-center text-ink/55">No orders.</td></tr>}
            {list.map((o) => (
              <tr key={o.id} className="border-t border-black/5 align-top">
                <td className="px-5 py-3"><b>{o.id}</b><br /><span className="text-xs text-ink/50">{new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span></td>
                <td className="py-3">{o.customer}<br /><span className="text-xs text-ink/50">{o.address.phone} · {o.address.area}</span></td>
                <td className="max-w-[260px] py-3 text-xs text-ink/70">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td>
                <td className="py-3 text-xs">{o.slot}</td>
                <td className="py-3">{o.payment}</td>
                <td className="py-3 font-bold">{rupees(o.total)}</td>
                <td className="py-3 pr-5">
                  <select value={o.status} onChange={(e) => s.adminSetOrderStatus(o.id, e.target.value as OrderStatus)} className={`rounded-lg border-0 px-2 py-1.5 text-xs font-bold ${badge[o.status]}`} aria-label={`Status of ${o.id}`}>
                    {STATUSES.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const day = (d: string | null, time = false) => (d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', ...(time && { timeStyle: 'short' }) }) : '—');
const addressText = (a: Customer['addresses'][number]) => `${a.line}, ${a.area} – ${a.pincode}`;

function Customers() {
  const { s, online, orders } = useAdminData();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<'All' | 'Accounts' | 'Guests'>('All');
  const [open, setOpen] = useState<string | null>(null);
  const all = online ? s.adminCustomers : [];
  const text = q.trim().toLowerCase();
  const list = all
    .filter((c) => (kind === 'All' || c.guest === (kind === 'Guests')) && (!text || [c.name, c.email, c.phone, ...c.addresses.map(addressText)].join(' ').toLowerCase().includes(text)))
    .sort((a, b) => (b.lastOrder ?? b.joined ?? '').localeCompare(a.lastOrder ?? a.joined ?? ''));
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([toCsv([
      ['Name', 'Type', 'Email', 'Mobile', 'Addresses', 'Signed up', 'Last sign-in', 'Orders', 'Total spent', 'Last order'],
      ...list.map((c) => [c.name, c.guest ? 'Guest' : 'Account', c.email, c.phone, c.addresses.map(addressText).join('; '), c.joined ?? '', c.lastSignIn ?? '', c.orderIds.length, c.spent, c.lastOrder ?? '']),
    ])], { type: 'text/csv' }));
    a.download = `svs-mart-customers-${new Date().toLocaleDateString('en-CA')}.csv`;
    a.click();
  };
  const accounts = all.filter((c) => !c.guest).length;
  return (
    <>
      <H t="Customers">
        {online && <button onClick={() => s.loadAdmin()} className="btn-ghost border border-black/10 bg-white">Refresh</button>}
        <input className="input w-64 bg-white" placeholder="Name, email, mobile or area" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
        <select className="input w-36 bg-white" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Customer type"><option>All</option><option>Accounts</option><option>Guests</option></select>
        <button onClick={download} disabled={!list.length} className="btn-primary">Export CSV</button>
      </H>
      <p className="mb-4 text-sm text-ink/65">{accounts} with an account, {all.length - accounts} {all.length - accounts === 1 ? 'guest' : 'guests'}. Guests ordered without signing in, so their orders are grouped by mobile number and there is no email or sign-up date. Cancelled orders are not counted in total spent.</p>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-ink/60"><tr><th className="px-5 py-3">Customer</th><th>Contact</th><th>Signed up</th><th>Last sign-in</th><th>Orders</th><th>Total spent</th><th className="pr-5" /></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={7} className="py-12 text-center text-ink/55">{!online ? 'Customers show here on the live and preview sites.' : all.length ? 'No customers match.' : 'No customers yet.'}</td></tr>}
            {list.map((c) => (
              <CustomerRows key={c.id} c={c} open={open === c.id} toggle={() => setOpen(open === c.id ? null : c.id)} orders={orders.filter((o) => c.orderIds.includes(o.id))} />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function CustomerRows({ c, open, toggle, orders }: { c: Customer; open: boolean; toggle: () => void; orders: ReturnType<typeof useAdminData>['orders'] }) {
  return (
    <>
      <tr className="border-t border-black/5">
        <td className="px-5 py-3"><b>{c.name || 'No name yet'}</b><span className={`chip ml-2 ${c.guest ? 'bg-black/5 text-ink/70' : 'bg-brand-100 text-brand-700'}`}>{c.guest ? 'Guest' : 'Account'}</span></td>
        <td className="py-3">{c.phone || '—'}{c.email && <><br /><span className="break-all text-xs text-ink/60">{c.email}</span></>}</td>
        <td className="py-3">{day(c.joined)}</td>
        <td className="py-3">{day(c.lastSignIn, true)}</td>
        <td className="py-3 tabular-nums">{c.orderIds.length}</td>
        <td className="py-3 font-bold tabular-nums">{rupees(c.spent)}</td>
        <td className="py-3 pr-5 text-right"><button onClick={toggle} aria-expanded={open} className="font-semibold text-brand-600 hover:underline">{open ? 'Hide' : 'Details'}</button></td>
      </tr>
      {open && (
        <tr className="bg-mist">
          <td colSpan={7} className="px-5 py-5">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-8">
              <div>
                <h2 className="mb-2 font-sans text-sm font-bold">Delivery addresses</h2>
                {c.addresses.length === 0 ? <p className="text-ink/60">None saved.</p> : (
                  <ul className="space-y-3">{c.addresses.map((a) => <li key={a.id + a.line}><b>{a.label}</b> · {a.name}, {a.phone}<br /><span className="text-ink/70">{addressText(a)}</span></li>)}</ul>
                )}
              </div>
              <div>
                <h2 className="mb-2 font-sans text-sm font-bold">{orders.length > 10 ? 'Last 10 orders' : 'Orders'}</h2>
                {orders.length === 0 ? <p className="text-ink/60">No orders yet.</p> : (
                  <table className="w-full"><tbody>{orders.slice(0, 10).map((o) => (
                    <tr key={o.id} className="border-t border-black/5 align-top">
                      <td className="py-2 pr-3"><b>{o.id}</b><br /><span className="text-xs text-ink/60">{day(o.createdAt, true)}</span></td>
                      <td className="py-2 pr-3 text-xs text-ink/70">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td>
                      <td className="py-2 pr-3 font-semibold tabular-nums">{rupees(o.total)}</td>
                      <td className="py-2 text-right"><span className={`chip ${badge[o.status]}`}>{o.status}</span></td>
                    </tr>
                  ))}</tbody></table>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function Products() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [adding, setAdding] = useState(false);
  const list = s.products.filter((p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete “${name}” from the store? This cannot be undone.`)) return;
    const r = await s.deleteProduct(id);
    s.notify(r.ok ? 'Product deleted' : r.error ?? 'Could not delete');
  };
  return (
    <>
      <H t="Products & Stock">
        <input className="input w-56 bg-white" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        <select className="input w-52 bg-white" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <button onClick={() => setAdding(true)} className="btn-primary">+ Add product</button>
      </H>
      {s.api === 'offline' && (
        <p className="mb-4 rounded-xl bg-accent-300/40 px-4 py-3 text-sm">
          Preview mode: the store server isn’t reachable here, so adding products is off and edits stay in this browser. On the live site, changes are saved for all customers.
        </p>
      )}
      {adding && <AddProduct onClose={() => setAdding(false)} />}
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-ink/60"><tr><th className="px-5 py-3">Product</th><th>Category</th><th>MRP</th><th>Selling price</th><th>Stock</th><th>Best seller</th><th className="pr-5" /></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-t border-black/5">
                <td className="px-5 py-2.5"><div className="flex items-center gap-3"><ProductImage product={p} size={96} className="h-11 w-11 shrink-0" /><span><b>{p.name}</b>{p.custom && <span className="chip ml-2 bg-brand-100 text-brand-700">Added</span>}<br /><span className="text-xs text-ink/50">{p.brand} · {p.unit}</span></span></div></td>
                <td className="text-ink/70">{getCategory(p.category)?.name}</td>
                <td>{rupees(p.mrp)}</td>
                <td><input type="number" min={1} max={p.mrp} className="input w-24 py-1.5" value={p.price} onChange={(e) => s.setOverride(p.id, { price: Math.max(1, Math.min(p.mrp, +e.target.value || 1)) })} aria-label={`Price of ${p.name}`} /></td>
                <td><input type="number" min={0} className={`input w-24 py-1.5 ${p.stock < 10 ? 'border-red-300 bg-red-50' : ''}`} value={p.stock} onChange={(e) => s.setOverride(p.id, { stock: Math.max(0, +e.target.value || 0) })} aria-label={`Stock of ${p.name}`} /></td>
                <td><input type="checkbox" className="h-5 w-5 accent-brand-500" checked={p.bestseller} onChange={(e) => s.setOverride(p.id, { bestseller: e.target.checked })} aria-label={`Best seller ${p.name}`} /></td>
                <td className="pr-5 text-right">{p.custom && <button onClick={() => remove(p.id, p.name)} className="text-xs font-semibold text-red-600 hover:underline">Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink/50">{s.api === 'online' ? 'Price, stock and best-seller changes are saved to the store automatically and show for all customers.' : 'Changes apply in this browser only.'}</p>
    </>
  );
}

// Shrinks the photo in the browser before upload (max 1200px, JPEG) so uploads are fast and small.
function resizeImage(file: File, max = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('That file is not an image we can read.'));
    img.src = URL.createObjectURL(file);
  });
}

function AddProduct({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const blank = { name: '', category: CATEGORIES[0].slug, brand: '', unit: '', mrp: '', price: '', stock: '20', description: '', bestseller: false };
  const [f, setF] = useState(blank);
  const [image, setImage] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const pick = async (file?: File) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setErr('Please choose a JPG, PNG or WebP photo.');
    if (file.size > 15 * 1024 * 1024) return setErr('Photo is too large (max 15 MB before resizing).');
    try { setErr(''); setImage(await resizeImage(file)); } catch (e) { setErr((e as Error).message); }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const mrp = Number(f.mrp), price = Number(f.price);
    if (!f.name.trim() || !f.unit.trim()) return setErr('Name and pack size are required.');
    if (!(mrp > 0) || !(price > 0) || price > mrp) return setErr('Enter MRP and a selling price no higher than MRP.');
    if (!image) return setErr('Please add a product photo.');
    setSaving(true); setErr('');
    const r = await s.addProduct({ ...f, name: f.name.trim(), unit: f.unit.trim(), brand: f.brand.trim(), description: f.description.trim(), mrp, price, stock: Number(f.stock) || 0 }, image);
    setSaving(false);
    if (!r.ok) return setErr(r.error ?? 'Could not save the product.');
    s.notify(`“${f.name.trim()}” added to the store`);
    onClose();
  };

  const field = 'input py-2';
  return (
    <form onSubmit={save} className="card mb-6 grid grid-cols-[220px_minmax(0,1fr)] gap-6 p-6">
      <label className={`flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center text-sm ${image ? 'border-transparent' : 'border-black/15 hover:border-brand-500'}`}>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="New product" className="h-full w-full object-cover" />
        ) : (
          <span className="p-4 text-ink/60"><b className="block text-brand-600">Upload photo</b>JPG, PNG or WebP. Square photos look best.</span>
        )}
      </label>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2"><label className="label" htmlFor="np-name">Product name *</label><input id="np-name" className={field} value={f.name} onChange={set('name')} placeholder="e.g. Fresh Carrot" /></div>
        <div><label className="label" htmlFor="np-unit">Pack size *</label><input id="np-unit" className={field} value={f.unit} onChange={set('unit')} placeholder="e.g. 500 g" /></div>
        <div><label className="label" htmlFor="np-cat">Category *</label><select id="np-cat" className={field} value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
        <div><label className="label" htmlFor="np-brand">Brand</label><input id="np-brand" className={field} value={f.brand} onChange={set('brand')} placeholder="SVS Mart" /></div>
        <div><label className="label" htmlFor="np-stock">Stock</label><input id="np-stock" type="number" min={0} className={field} value={f.stock} onChange={set('stock')} /></div>
        <div><label className="label" htmlFor="np-mrp">MRP (₹) *</label><input id="np-mrp" type="number" min={1} className={field} value={f.mrp} onChange={set('mrp')} /></div>
        <div><label className="label" htmlFor="np-price">Selling price (₹) *</label><input id="np-price" type="number" min={1} className={field} value={f.price} onChange={set('price')} /></div>
        <label className="mt-7 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-5 w-5 accent-brand-500" checked={f.bestseller} onChange={(e) => setF({ ...f, bestseller: e.target.checked })} /> Show in Best Sellers</label>
        <div className="col-span-3"><label className="label" htmlFor="np-desc">Description</label><textarea id="np-desc" rows={2} className={field} value={f.description} onChange={set('description')} /></div>
        {err && <p className="col-span-3 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700" role="alert">{err}</p>}
        <div className="col-span-3 flex gap-3">
          <button disabled={saving || s.api !== 'online'} className="btn-primary px-6">{saving ? 'Saving…' : 'Save product'}</button>
          <button type="button" onClick={onClose} className="btn-ghost border border-black/10">Cancel</button>
        </div>
      </div>
    </form>
  );
}

function Lists() {
  const { s, online, lists } = useAdminData();
  const [open, setOpen] = useState<string | null>(null);
  const cur = lists.find((l) => l.id === open);
  return (
    <>
      <H t="Uploaded Lists">{online && <button onClick={() => s.loadAdmin()} className="btn-ghost border border-black/10 bg-white">Refresh</button>}</H>
      {lists.length === 0 ? <div className="card p-14 text-center text-ink/55">No lists yet. Customers upload them from the “Upload List” page.</div> : (
        <div className="grid grid-cols-3 gap-5">
          {lists.map((l) => (
            <div key={l.id} className="card overflow-hidden">
              <button onClick={() => setOpen(l.id)} className="block w-full bg-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.image} alt={`List from ${l.name}`} className="h-48 w-full object-cover" />
              </button>
              <div className="p-5">
                <div className="flex items-center justify-between"><b>{l.name}</b><span className={`chip ${badge[l.status]}`}>{l.status}</span></div>
                <p className="text-sm text-ink/60">{l.phone} · {new Date(l.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                {l.note && <p className="mt-2 text-sm text-ink/75">“{l.note}”</p>}
                <select value={l.status} onChange={(e) => s.adminSetListStatus(l.id, e.target.value as any)} className="input mt-3 py-2" aria-label="List status">
                  <option>New</option><option>In progress</option><option>Order created</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
      {cur && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-8" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.image} alt={`List from ${cur.name}`} className="max-h-full max-w-full rounded-xl" />
        </div>
      )}
    </>
  );
}

function Settings() {
  const s = useStore();
  const [areaName, setAreaName] = useState('');
  const [pin, setPin] = useState('');
  const [eta, setEta] = useState(30);
  return (
    <>
      <H t="Delivery & Banners" />
      <div className="grid grid-cols-2 gap-6">
        <div className="card space-y-4 p-6">
          <h2 className="font-sans text-lg font-bold">Delivery fees</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="st-free">Free delivery above (₹)</label><input id="st-free" type="number" className="input" value={s.settings.freeDeliveryAbove} onChange={(e) => s.setSettings({ freeDeliveryAbove: Math.max(0, +e.target.value || 0) })} /></div>
            <div><label className="label" htmlFor="st-fee">Delivery fee (₹)</label><input id="st-fee" type="number" className="input" value={s.settings.deliveryFee} onChange={(e) => s.setSettings({ deliveryFee: Math.max(0, +e.target.value || 0) })} /></div>
          </div>
          <h2 className="pt-4 font-sans text-lg font-bold">Hero banners</h2>
          <p className="text-sm text-ink/65">Banners live in <code className="rounded bg-black/5 px-1">components/HomeBanners.tsx</code> (the `banners` table in Supabase for production): kicker, title, text, button and link for each slide.</p>
        </div>
        <div className="card p-6">
          <h2 className="mb-4 font-sans text-lg font-bold">Delivery areas</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-ink/55"><tr><th className="pb-2">Area</th><th>Pincode</th><th>ETA</th><th /></tr></thead>
            <tbody>
              {s.settings.areas.map((a) => (
                <tr key={`${a.name}-${a.pincode}`} className="border-t border-black/5">
                  <td className="py-2 font-semibold">{a.name}</td><td>{a.pincode}</td><td>{a.eta} min</td>
                  <td className="text-right"><button onClick={() => s.setSettings({ areas: s.settings.areas.filter((x) => !(x.pincode === a.pincode && x.name === a.name)) })} className="text-xs font-semibold text-red-600">Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!areaName.trim() || !/^\d{6}$/.test(pin) || s.settings.areas.some((a) => a.pincode === pin && a.name.toLowerCase() === areaName.trim().toLowerCase())) return s.notify('Enter a new area name and 6-digit pincode');
              s.setSettings({ areas: [...s.settings.areas, { name: areaName.trim(), pincode: pin, eta }] });
              setAreaName(''); setPin('');
            }}
            className="mt-4 grid grid-cols-[1fr_110px_80px_auto] gap-2"
          >
            <input className="input py-2" placeholder="Area name" value={areaName} onChange={(e) => setAreaName(e.target.value)} aria-label="Area name" />
            <input className="input py-2" placeholder="Pincode" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} aria-label="Pincode" />
            <input type="number" className="input py-2" value={eta} onChange={(e) => setEta(+e.target.value || 30)} aria-label="ETA minutes" />
            <button className="btn-primary py-2">Add</button>
          </form>
        </div>
      </div>
    </>
  );
}
