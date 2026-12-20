'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/ProductCard';
import { IconBox, IconHeart, IconPin, IconTrash, IconUser, IconX } from '@/components/Icons';
import { rupees } from '@/lib/data';
import { useStore, type OrderStatus } from '@/lib/store';

const TABS = [
  ['profile', 'Profile', IconUser],
  ['orders', 'My Orders', IconBox],
  ['addresses', 'Addresses', IconPin],
  ['wishlist', 'Wishlist', IconHeart],
  ['delete-account', 'Delete Account', IconTrash],
] as const;
type Tab = (typeof TABS)[number][0];
const FLOW: OrderStatus[] = ['Placed', 'Packed', 'Out for delivery', 'Delivered'];

export default function Account() {
  const s = useStore();
  const [tab, setTab] = useState<Tab>('profile');

  useEffect(() => {
    if (s.api === 'online') s.refreshMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.api]);

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1).replace(/^account-/, '') as Tab;
      if (TABS.some((t) => t[0] === h)) setTab(h);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  };

  return (
    <>
      <PageHeader title="My Account" crumbs={[['Account']]} subtitle={s.user ? `Signed in as ${s.user.name}` : 'Guest — sign in to sync orders across devices'} />
      <div className="container-site mt-8 grid grid-cols-[250px_minmax(0,1fr)] gap-8">
        <aside className="card self-start p-3">
          {TABS.map(([k, l, I]) => (
            <button key={k} onClick={() => go(k)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold ${tab === k ? 'bg-brand-500 text-white' : k === 'delete-account' ? 'text-red-600 hover:bg-red-50' : 'hover:bg-brand-50'}`}>
              <I className="h-5 w-5" /> {l}
              {k === 'orders' && s.orders.length > 0 && <span className="ml-auto text-xs opacity-80">{s.orders.length}</span>}
              {k === 'wishlist' && s.wishlist.length > 0 && <span className="ml-auto text-xs opacity-80">{s.wishlist.length}</span>}
            </button>
          ))}
          {s.user ? (
            <button onClick={() => { s.logout(); s.notify('Signed out'); }} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm font-semibold hover:bg-black/5">Sign out</button>
          ) : (
            <Link href="/login/" className="btn-primary mt-2 w-full">Sign in</Link>
          )}
        </aside>

        <section>
          {tab === 'profile' && <Profile />}
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">My Orders</h2>
              {s.orders.length === 0 && <Empty text="No orders yet." cta={['Start shopping', '/']} />}
              {s.orders.map((o) => {
                const step = FLOW.indexOf(o.status);
                return (
                  <div key={o.id} className="card p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold">Order {o.id}</p>
                        <p className="text-sm text-ink/55">{new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {o.items.length} items · {o.payment}</p>
                      </div>
                      <p className="text-xl font-bold">{rupees(o.total)}</p>
                    </div>
                    {o.status === 'Cancelled' ? (
                      <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">Cancelled</p>
                    ) : (
                      <ol className="mt-5 grid grid-cols-4 gap-2">
                        {FLOW.map((f, i) => (
                          <li key={f} className="text-xs font-semibold">
                            <span className={`mb-2 block h-2 rounded-full ${i <= step ? 'bg-brand-500' : 'bg-black/10'}`} />
                            <span className={i <= step ? 'text-brand-600' : 'text-ink/45'}>{f}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <p className="mt-4 text-sm text-ink/65">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => { o.items.forEach((i) => s.setQty(i.id, (s.cart[i.id] ?? 0) + i.qty)); s.notify('Items added to cart'); }}
                        className="btn-outline py-2"
                      >Reorder</button>
                      {o.status === 'Placed' && <button onClick={() => s.cancelOrder(o.id)} className="btn-ghost border border-black/10 py-2">Cancel order</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {tab === 'addresses' && <Addresses />}
          {tab === 'wishlist' && (
            <div>
              <h2 className="mb-4 text-2xl font-semibold">Wishlist</h2>
              {s.wishlist.length === 0 ? <Empty text="Tap the heart on any product to save it here." cta={['Browse products', '/categories/']} /> : (
                <div className="grid grid-cols-4 gap-5">
                  {s.wishlist.map((id) => s.productById(id)).filter(Boolean).map((p) => <ProductCard key={p!.id} product={p!} />)}
                </div>
              )}
            </div>
          )}
          {tab === 'delete-account' && <DeleteAccount />}
        </section>
      </div>
    </>
  );
}

function Empty({ text, cta }: { text: string; cta: [string, string] }) {
  return <div className="card p-12 text-center text-ink/60">{text}<div className="mt-4"><Link href={cta[1]} className="btn-primary">{cta[0]}</Link></div></div>;
}

function Profile() {
  const s = useStore();
  const [name, setName] = useState(s.user?.name ?? '');
  const [email, setEmail] = useState(s.user?.email ?? '');
  if (!s.user) return <Empty text="Sign in to manage your profile." cta={['Sign in', '/login/']} />;
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); s.login({ ...s.user!, name, email }); s.notify('Profile saved'); }}
      className="card max-w-xl space-y-4 p-7"
    >
      <h2 className="text-2xl font-semibold">Profile</h2>
      <div><label className="label" htmlFor="pf-name">Name</label><input id="pf-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label" htmlFor="pf-phone">Mobile</label><input id="pf-phone" className="input bg-black/5" value={s.user.phone ? '+91 ' + s.user.phone : '—'} readOnly /></div>
      <div><label className="label" htmlFor="pf-email">Email</label><input id="pf-email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <button className="btn-primary">Save changes</button>
    </form>
  );
}

function Addresses() {
  const s = useStore();
  const blank = { label: 'Home', name: s.user?.name ?? '', phone: s.user?.phone ?? '', line: '', area: '', pincode: '' };
  const [f, setF] = useState<typeof blank | null>(null);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Saved addresses</h2>
        <button onClick={() => setF(blank)} className="btn-primary">+ Add address</button>
      </div>
      {f && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!f.name || !/^\d{10}$/.test(f.phone) || !f.line || !f.area || !/^\d{6}$/.test(f.pincode)) return s.notify('Please fill all fields correctly');
            s.saveAddress(f); setF(null); s.notify('Address saved');
          }}
          className="card relative mb-5 grid grid-cols-2 gap-4 p-6"
        >
          <button type="button" onClick={() => setF(null)} className="absolute right-3 top-3 p-1" aria-label="Close"><IconX /></button>
          {(['name', 'phone', 'line', 'area', 'pincode'] as const).map((k) => (
            <div key={k} className={k === 'line' ? 'col-span-2' : ''}>
              <label className="label" htmlFor={`ad-${k}`}>{{ name: 'Full name', phone: 'Phone', line: 'House, street, landmark', area: 'Area', pincode: 'Pincode' }[k]}</label>
              <input id={`ad-${k}`} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            </div>
          ))}
          <div><label className="label" htmlFor="ad-label">Label</label><select id="ad-label" className="input" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })}><option>Home</option><option>Work</option><option>Other</option></select></div>
          <div className="col-span-2"><button className="btn-primary">Save address</button></div>
        </form>
      )}
      {s.addresses.length === 0 && !f && <div className="card p-12 text-center text-ink/60">No saved addresses yet.</div>}
      <div className="grid grid-cols-2 gap-4">
        {s.addresses.map((a) => (
          <div key={a.id} className="card p-5">
            <span className="chip bg-brand-50 text-brand-600">{a.label}</span>
            <p className="mt-2 font-semibold">{a.name} · {a.phone}</p>
            <p className="text-sm text-ink/65">{a.line}, {a.area} – {a.pincode}</p>
            <button onClick={() => s.removeAddress(a.id)} className="mt-3 text-sm font-semibold text-red-600 hover:underline">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeleteAccount() {
  const s = useStore();
  const [confirm, setConfirm] = useState('');
  return (
    <div className="card max-w-xl p-7">
      <h2 className="text-2xl font-semibold text-red-700">Delete account</h2>
      <p className="mt-2 text-sm text-ink/70">This permanently removes your profile, saved addresses, wishlist and order history from this device. Orders already placed will still be delivered. This cannot be undone.</p>
      <label className="label mt-5" htmlFor="del-confirm">Type DELETE to confirm</label>
      <input id="del-confirm" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button
        disabled={confirm !== 'DELETE'}
        onClick={() => { s.deleteAccount(); setConfirm(''); s.notify('Your account data has been deleted'); }}
        className="btn mt-4 bg-red-600 text-white hover:bg-red-700"
      >Delete my account</button>
    </div>
  );
}
