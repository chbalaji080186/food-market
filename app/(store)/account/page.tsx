'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/ProductCard';
import { IconBox, IconHeart, IconPin, IconTrash, IconUser, IconX } from '@/components/Icons';
import { rupees } from '@/lib/data';
import { isServiced, notServiced } from '@/lib/site';
import { useStore, type OrderStatus } from '@/lib/store';

const TABS = [
  ['profile', 'Profile', IconUser],
  ['orders', 'Orders', IconBox],
  ['addresses', 'Addresses', IconPin],
  ['wishlist', 'Wishlist', IconHeart],
  ['delete-account', 'Delete account', IconTrash],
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
      <PageHeader title="My account" crumbs={[['Account']]} subtitle={s.user ? `Signed in as ${s.user.name || s.user.email}` : 'You are not signed in. Sign in to see your orders on any device.'} />
      <div className="container-site mt-5 grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Account sections" className="snap-row bleed !gap-2 self-start lg:!flex-col lg:!gap-1">
          {TABS.map(([k, l, I]) => (
            <button key={k} onClick={() => go(k)} aria-current={tab === k ? 'true' : undefined} className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-left font-semibold lg:gap-3 ${tab === k ? 'bg-brand-50 text-brand-700' : k === 'delete-account' ? 'text-offer hover:bg-mist' : 'hover:bg-mist'}`}>
              <I className="h-5 w-5" /> {l}
              {k === 'orders' && s.orders.length > 0 && <span className="tabular-nums lg:ml-auto">{s.orders.length}</span>}
              {k === 'wishlist' && s.wishlist.length > 0 && <span className="tabular-nums lg:ml-auto">{s.wishlist.length}</span>}
            </button>
          ))}
          {s.user ? (
            <button onClick={async () => { const r = await s.logout(); s.notify(r.ok ? 'Signed out' : r.error ?? 'Could not sign out'); }} className="btn shrink-0 whitespace-nowrap border border-ink/20 hover:bg-mist lg:mt-2">Sign out</button>
          ) : (
            <Link href="/login/" className="btn-primary order-first shrink-0 lg:order-none lg:mt-2">Sign in</Link>
          )}
        </nav>

        <section>
          {tab === 'profile' && <Profile />}
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-2xl">Orders</h2>
              {s.orders.length === 0 && <Empty text="No orders yet." cta={['Start shopping', '/']} />}
              {s.orders.map((o) => {
                const step = FLOW.indexOf(o.status);
                return (
                  <div key={o.id} className="card p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-bold">Order {o.id}</p>
                        <p className="text-ink/75">{new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {o.items.length} {o.items.length === 1 ? 'item' : 'items'} · {o.payment}</p>
                      </div>
                      <p className="text-xl font-bold">{rupees(o.total)}</p>
                    </div>
                    {o.status === 'Cancelled' ? (
                      <p className="mt-4 rounded-lg bg-mist px-4 py-2 font-semibold text-offer">Cancelled</p>
                    ) : (
                      <ol className="mt-5 grid grid-cols-4 gap-1.5">
                        {FLOW.map((f, i) => (
                          <li key={f} className="text-sm font-semibold leading-tight">
                            <span className={`mb-2 block h-2 rounded-full ${i <= step ? 'bg-brand-500' : 'bg-black/10'}`} />
                            <span className={i <= step ? 'text-brand-600' : 'text-ink/75'}>{f}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <p className="mt-4 text-ink/80">{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => { o.items.forEach((i) => s.setQty(i.id, (s.cart[i.id] ?? 0) + i.qty)); s.notify('Items added to cart'); }}
                        className="btn-outline py-2"
                      >Reorder</button>
                      {o.status === 'Placed' && <button onClick={() => s.cancelOrder(o.id)} className="btn border border-ink/20 hover:bg-mist">Cancel order</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {tab === 'addresses' && <Addresses />}
          {tab === 'wishlist' && (
            <div>
              <h2 className="mb-4 text-2xl">Wishlist</h2>
              {s.wishlist.length === 0 ? <Empty text="Tap the heart on any product to save it here." cta={['Browse products', '/categories/']} /> : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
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
  return <div className="rounded-xl bg-mist px-5 py-10 text-center text-ink/80">{text}<div className="mt-4"><Link href={cta[1]} className="btn-primary">{cta[0]}</Link></div></div>;
}

function Profile() {
  const s = useStore();
  const [name, setName] = useState(s.user?.name ?? '');
  const [phone, setPhone] = useState(s.user?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  // The server's copy can arrive after the page opens.
  useEffect(() => { setName(s.user?.name ?? ''); setPhone(s.user?.phone ?? ''); }, [s.user?.name, s.user?.phone]);
  if (!s.user) return <Empty text="Sign in to manage your profile." cta={['Sign in', '/login/']} />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true); setErr('');
        const r = await s.updateProfile({ name, phone });
        setSaving(false);
        if (r.ok) s.notify('Profile saved'); else setErr(r.error ?? 'Could not save');
      }}
      className="max-w-xl space-y-4"
    >
      <h2 className="text-2xl">Profile</h2>
      <div><label className="label" htmlFor="pf-name">Name</label><input id="pf-name" name="name" autoComplete="name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label" htmlFor="pf-phone">Mobile</label><input id="pf-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" className="input" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
      <div><label className="label" htmlFor="pf-email">Email</label><input id="pf-email" type="email" className="input bg-mist" value={s.user.email ?? ''} readOnly /></div>
      {err && <p className="font-semibold text-offer" role="alert">{err}</p>}
      <button disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save changes'}</button>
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
        <h2 className="text-2xl">Saved addresses</h2>
        <button onClick={() => setF(blank)} className="btn-primary">+ Add address</button>
      </div>
      {f && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!f.name || !/^\d{10}$/.test(f.phone) || !f.line || !f.area || !/^\d{6}$/.test(f.pincode)) return s.notify('Please fill all fields correctly');
            if (!isServiced(s.settings.areas, f.pincode)) return s.notify(notServiced(s.settings.areas));
            s.saveAddress(f); setF(null); s.notify('Address saved');
          }}
          className="card relative mb-5 grid gap-4 p-4 pt-12 sm:grid-cols-2 sm:p-6 sm:pt-12"
        >
          <button type="button" onClick={() => setF(null)} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center" aria-label="Close"><IconX /></button>
          {(['name', 'phone', 'line', 'area', 'pincode'] as const).map((k) => (
            <div key={k} className={k === 'line' ? 'sm:col-span-2' : ''}>
              <label className="label" htmlFor={`ad-${k}`}>{{ name: 'Full name', phone: 'Phone', line: 'House, street, landmark', area: 'Area', pincode: 'Pincode' }[k]}</label>
              <input id={`ad-${k}`} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            </div>
          ))}
          <div><label className="label" htmlFor="ad-label">Label</label><select id="ad-label" className="input" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })}><option>Home</option><option>Work</option><option>Other</option></select></div>
          <div className="sm:col-span-2"><button className="btn-primary">Save address</button></div>
        </form>
      )}
      {s.addresses.length === 0 && !f && <div className="rounded-xl bg-mist px-5 py-10 text-center text-ink/80">No saved addresses yet.</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        {s.addresses.map((a) => (
          <div key={a.id} className="card p-5">
            <span className="chip bg-brand-50 text-brand-600">{a.label}</span>
            <p className="mt-2 font-semibold">{a.name} · {a.phone}</p>
            <p className="text-ink/80">{a.line}, {a.area} – {a.pincode}</p>
            <button onClick={() => s.removeAddress(a.id)} className="min-h-11 font-semibold text-offer hover:underline">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DeleteAccount() {
  const s = useStore();
  const [confirm, setConfirm] = useState('');
  if (!s.user) return <Empty text="Sign in to delete your account." cta={['Sign in', '/login/']} />;
  return (
    <div className="max-w-xl">
      <h2 className="text-2xl text-offer">Delete account</h2>
      <p className="mt-2 text-ink/80">This permanently removes your profile, saved addresses, wishlist and order history. Orders already placed will still be delivered, and we keep their records as tax law requires. This cannot be undone.</p>
      <label className="label mt-5" htmlFor="del-confirm">Type DELETE to confirm</label>
      <input id="del-confirm" autoComplete="off" spellCheck={false} className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button
        disabled={confirm !== 'DELETE'}
        onClick={async () => { const r = await s.deleteAccount(); setConfirm(''); s.notify(r.ok ? 'Your account has been deleted' : r.error ?? 'Could not delete the account'); }}
        className="btn mt-4 bg-offer text-white hover:bg-[#9f1419]"
      >Delete my account</button>
    </div>
  );
}
