'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { CATEGORIES, GROUPS, categoriesInGroup, categoryImage, rupees } from '@/lib/data';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';
import { IconCart, IconChevron, IconClock, IconGrid, IconHeart, IconPhone, IconPin, IconSearch, IconUser } from './Icons';
import LocationModal from './LocationModal';
import { CategoryImage } from './ProductImage';

const HINTS = ['rice', 'milk', 'toor dal', 'detergent', 'chips', 'tea', 'onions'];

export default function Header() {
  const store = useStore();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [hint, setHint] = useState(0);
  const [locOpen, setLocOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [activeGroup, setActiveGroup] = useState(GROUPS[0].slug);

  useEffect(() => {
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (store.ready && !store.location) setLocOpen(true);
  }, [store.ready, store.location]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (cat) params.set('cat', cat);
    router.push(`/search/?${params.toString()}`);
  };

  return (
    <>
      {/* Utility bar */}
      <div className="bg-brand-800 text-[13px] text-white/85">
        <div className="container-site flex h-9 items-center justify-between">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><IconClock className="h-4 w-4" /> Delivery hours: {SITE.deliveryHours}</span>
            <span className="flex items-center gap-1.5"><IconPhone className="h-4 w-4" /> Customer care: {SITE.phone}</span>
          </div>
          <div className="flex items-center gap-5">
            <span>Free delivery above {rupees(store.settings.freeDeliveryAbove)}</span>
            <Link href="/account/#orders" className="font-semibold text-accent-300 hover:underline">Track Order</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="container-site flex h-20 items-center gap-6">
          <Logo />

          <form onSubmit={submit} className="flex h-12 min-w-0 flex-1 items-stretch overflow-hidden rounded-xl border-2 border-brand-500 bg-white" role="search">
            <label htmlFor="search-cat" className="sr-only">Category</label>
            <select
              id="search-cat"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className="w-40 shrink-0 cursor-pointer border-r border-black/10 bg-brand-50 px-3 text-sm font-semibold text-brand-700 outline-none"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <label htmlFor="search-q" className="sr-only">Search products</label>
            <input
              id="search-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search for ${HINTS[hint]}…`}
              className="min-w-0 flex-1 px-4 text-[15px] outline-none"
            />
            <button type="submit" className="flex shrink-0 items-center gap-2 bg-brand-500 px-6 font-semibold text-white hover:bg-brand-600">
              <IconSearch /> Search
            </button>
          </form>

          <button onClick={() => setLocOpen(true)} className="flex max-w-[190px] items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-brand-50">
            <IconPin className="h-6 w-6 shrink-0 text-brand-500" />
            <span className="leading-tight">
              <span className="block text-[11px] font-semibold text-ink/55">
                {store.location ? `Delivering in ~${store.location.eta} min` : 'Set delivery location'}
              </span>
              <span className="block truncate text-sm font-bold">{store.location ? store.location.name : 'Choose area'}</span>
            </span>
          </button>

          <nav className="flex items-center gap-1" aria-label="Account">
            <Link href={store.user ? '/account/' : '/login/'} className="flex flex-col items-center rounded-xl px-3 py-1.5 text-xs font-semibold hover:bg-brand-50">
              <IconUser className="h-6 w-6" />
              {store.user ? store.user.name.split(' ')[0] : 'Sign In'}
            </Link>
            <Link href="/account/#wishlist" className="relative flex flex-col items-center rounded-xl px-3 py-1.5 text-xs font-semibold hover:bg-brand-50">
              <IconHeart className="h-6 w-6" />
              Wishlist
              {store.wishlist.length > 0 && (
                <span className="absolute right-2 top-0 rounded-full bg-accent-400 px-1.5 text-[10px] font-bold text-ink">{store.wishlist.length}</span>
              )}
            </Link>
            <Link href="/cart/" className="ml-2 flex items-center gap-2.5 rounded-xl bg-brand-500 px-4 py-2.5 text-white hover:bg-brand-600">
              <span className="relative">
                <IconCart className="h-6 w-6" />
                <span className="absolute -right-2 -top-2 rounded-full bg-accent-400 px-1.5 text-[10px] font-bold text-ink">{store.cartCount}</span>
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[11px] text-white/75">My Cart</span>
                <span className="block text-sm font-bold">{rupees(store.cartSubtotal)}</span>
              </span>
            </Link>
          </nav>
        </div>

        {/* Nav bar with mega menu */}
        <div className="border-t border-black/5 bg-white">
          <div className="container-site relative flex h-12 items-center gap-1 text-sm font-semibold">
            <div onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)} className="h-full">
              <button
                onClick={() => setMega((m) => !m)}
                aria-expanded={mega}
                className="flex h-full items-center gap-2 whitespace-nowrap rounded-t-lg bg-brand-500 px-5 text-white"
              >
                <IconGrid /> All Categories <IconChevron className="h-4 w-4" />
              </button>
              {mega && (
                <div className="absolute left-6 right-6 top-12 z-50 flex overflow-hidden rounded-b-2xl rounded-tr-2xl border border-black/5 bg-white shadow-2xl">
                  <ul className="w-64 shrink-0 bg-brand-50 py-3">
                    {GROUPS.map((g) => (
                      <li key={g.slug}>
                        <Link
                          href={`/categories/#${g.slug}`}
                          onMouseEnter={() => setActiveGroup(g.slug)}
                          onClick={() => setMega(false)}
                          className={`flex items-center justify-between px-5 py-3 ${activeGroup === g.slug ? 'bg-white text-brand-600' : 'hover:text-brand-600'}`}
                        >
                          {g.name} <IconChevron className="h-4 w-4 -rotate-90" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="grid flex-1 grid-cols-4 gap-3 p-5">
                    {categoriesInGroup(activeGroup).map((c) => (
                      <Link key={c.slug} href={`/category/${c.slug}/`} onClick={() => setMega(false)} className="group flex items-center gap-3 rounded-xl p-2 hover:bg-brand-50">
                        <CategoryImage c={c} image={categoryImage(c.slug)} className="h-14 w-14 shrink-0" />
                        <span className="text-[13px] font-semibold group-hover:text-brand-600">{c.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {[
              ['Fresh Produce', '/category/vegetables/'],
              ['Daily Essentials', '/categories/#grocery-kitchen'],
              ['Dairy & Breakfast', '/categories/#dairy-breakfast'],
              ['Offers', '/offers/'],
              ['Upload List', '/upload-list/'],
              ['Help', '/help/'],
            ].map(([label, href]) => (
              <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2 hover:bg-brand-50 hover:text-brand-600 xl:px-4 ${label === 'Offers' ? 'text-accent-600' : ''}`}>
                {label}
              </Link>
            ))}
            <span className="ml-auto hidden items-center gap-2 whitespace-nowrap text-[13px] font-semibold text-brand-600 xl:flex">
              <span className="h-2 w-2 rounded-full bg-brand-500" /> Store open · Cash on Delivery & UPI accepted
            </span>
          </div>
        </div>
      </header>

      <LocationModal open={locOpen} onClose={() => setLocOpen(false)} />

      {store.toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {store.toast}
        </div>
      )}
    </>
  );
}
