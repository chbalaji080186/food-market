'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Logo from './Logo';
import { GROUPS, categoriesInGroup, rupees } from '@/lib/data';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';
import { IconCart, IconChevron, IconGrid, IconHeart, IconPhone, IconPin, IconSearch, IconUser } from './Icons';
import LocationModal from './LocationModal';

export default function Header() {
  const store = useStore();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState('');
  const [locOpen, setLocOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => setMenu(false), [path]);

  useEffect(() => {
    if (!menu) return;
    const outside = (e: Event) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenu(false); menuBtn.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', esc);
    };
  }, [menu]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    router.push(`/search/?q=${encodeURIComponent(q.trim())}`);
  };

  const iconLink = 'relative flex min-h-11 items-center gap-2 rounded-lg px-2.5 font-semibold hover:bg-mist';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white">
        <div className="container-site grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-2 lg:flex lg:h-[76px] lg:gap-5 lg:py-0">
          <Logo />

          <button onClick={() => setLocOpen(true)} className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg px-1.5 text-left hover:bg-mist lg:w-[190px] lg:shrink-0">
            <IconPin className="h-5 w-5 shrink-0 text-brand-500" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm text-ink/75">{store.location ? `Delivery in about ${store.location.eta} min` : 'Deliver to'}</span>
              <span className="flex items-center gap-0.5 font-semibold">
                <span className="truncate">{store.location ? store.location.name : 'Choose your area'}</span>
                <IconChevron className="h-4 w-4 shrink-0" />
              </span>
            </span>
          </button>

          <Link href="/account/#wishlist" className={`${iconLink} lg:hidden`} aria-label={`Wishlist, ${store.wishlist.length} items`}>
            <IconHeart className="h-6 w-6" />
          </Link>

          <form onSubmit={submit} role="search" className="relative col-span-3 min-w-0 lg:flex-1">
            <label htmlFor="search-q" className="sr-only">Search products</label>
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/70" />
            <input
              id="search-q"
              name="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search rice, milk, toor dal…"
              className="input bg-mist pl-11 lg:min-h-12"
            />
          </form>

          <nav className="hidden items-center lg:flex" aria-label="Account">
            <Link href={store.user ? '/account/' : '/login/'} className={iconLink}>
              <IconUser className="h-6 w-6" />
              <span className="max-w-[7rem] truncate">{store.user ? store.user.name.split(' ')[0] || 'Account' : 'Sign in'}</span>
            </Link>
            <Link href="/account/#wishlist" className={iconLink} aria-label={`Wishlist, ${store.wishlist.length} items`}>
              <IconHeart className="h-6 w-6" />
              {store.wishlist.length > 0 && <span className="tabular-nums">{store.wishlist.length}</span>}
            </Link>
            <Link href="/cart/" className="btn-primary ml-2 min-h-12 min-w-[8.5rem]">
              <IconCart className="h-6 w-6" />
              {store.cartCount > 0 ? <span className="tabular-nums">{store.cartCount} · {rupees(store.cartSubtotal)}</span> : 'Cart'}
            </Link>
          </nav>
        </div>

        {/* Aisles: one link per department, or every category from the menu */}
        <div className="hidden border-t border-ink/10 lg:block">
          <div className="container-site relative flex h-12 items-center gap-1" ref={menuRef}>
            <button ref={menuBtn} onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="all-categories" className="-ml-3 flex h-10 items-center gap-2 whitespace-nowrap rounded-lg px-3 font-bold hover:bg-mist">
              <IconGrid /> All categories
              <IconChevron className={`h-4 w-4 transition-transform duration-150 ease-out ${menu ? 'rotate-180' : ''}`} />
            </button>
            {GROUPS.map((g) => (
              <Link key={g.slug} href={`/categories/#${g.slug}`} className="hidden h-10 items-center whitespace-nowrap rounded-lg px-3 font-medium hover:bg-mist xl:flex">{g.name}</Link>
            ))}
            <Link href="/offers/" className="flex h-10 items-center rounded-lg px-3 font-semibold text-offer hover:bg-mist">Offers</Link>
            <Link href="/upload-list/" className="flex h-10 items-center whitespace-nowrap rounded-lg px-3 font-medium hover:bg-mist">Upload list</Link>
            <a href={`tel:${SITE.phoneHref}`} className="ml-auto flex h-10 items-center gap-2 whitespace-nowrap rounded-lg px-2 font-medium hover:bg-mist">
              <IconPhone className="h-4 w-4" /> {SITE.phone}
            </a>

            {menu && (
              <div id="all-categories" className="absolute inset-x-6 top-[calc(100%+1px)] z-50 grid grid-cols-5 gap-6 rounded-b-2xl bg-white p-6 shadow-pop">
                {GROUPS.map((g) => (
                  <div key={g.slug}>
                    <Link href={`/categories/#${g.slug}`} onClick={() => setMenu(false)} className="font-bold hover:text-brand-600">{g.name}</Link>
                    <ul className="mt-2">
                      {categoriesInGroup(g.slug).map((c) => (
                        <li key={c.slug}>
                          <Link href={`/category/${c.slug}/`} onClick={() => setMenu(false)} className="-mx-2 block rounded-md px-2 py-1.5 text-ink/80 hover:bg-mist hover:text-brand-600">{c.name}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <LocationModal open={locOpen} onClose={() => setLocOpen(false)} />

      <div role="status" aria-live="polite" className={`pointer-events-none fixed inset-x-4 bottom-[calc(var(--tabbar)+0.75rem)] z-[60] flex justify-center transition-[opacity,transform] duration-200 ease-out lg:bottom-6 ${store.toast ? '' : 'translate-y-3 opacity-0'}`}>
        {store.toast && <p className="rounded-lg bg-ink px-4 py-2.5 font-semibold text-white shadow-pop">{store.toast}</p>}
      </div>
    </>
  );
}
