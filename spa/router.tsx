// Single-page build for hosts that serve one HTML file (e.g. a Claude artifact link).
// Routes live in the URL hash: #category-rice-atta, #product-toor-dal-1-kg, #cart, #account-orders …
import { createContext, useContext, useEffect, useState } from 'react';

export type Loc = { hash: string; query: URLSearchParams };
const RouterCtx = createContext<{ loc: Loc; navigate: (href: string) => void } | null>(null);

const ACCOUNT_TABS = ['profile', 'orders', 'addresses', 'wishlist', 'delete-account'];

/** Convert a Next.js-style href ("/category/x/", "/search/?q=dal", "/account/#orders") to a hash. */
export function toHash(href: string): { hash: string; query: URLSearchParams } {
  if (href.startsWith('#')) return { hash: href.slice(1), query: new URLSearchParams() };
  const [beforeAnchor, anchor = ''] = href.split('#');
  const [path, qs = ''] = beforeAnchor.split('?');
  const parts = path.split('/').filter(Boolean);
  const query = new URLSearchParams(qs);
  let hash = parts.join('-');
  if (anchor) hash = hash ? `${hash}-${anchor}` : anchor;
  return { hash, query };
}

export type Route =
  | { name: 'home' } | { name: 'categories'; anchor?: string } | { name: 'category'; slug: string }
  | { name: 'product'; slug: string } | { name: 'account' } | { name: 'admin' } | { name: 'page'; page: string }
  | { name: 'simple'; page: string };

const SIMPLE = ['item', 'photo-credits', 'search', 'offers', 'cart', 'checkout', 'order-confirmation', 'upload-list', 'login'];
const INFO = ['about', 'help', 'contact', 'privacy', 'terms', 'refund-policy'];
const ADMIN_TABS = ['dashboard', 'products', 'lists', 'delivery'];

export function parse(hash: string): Route {
  if (!hash) return { name: 'home' };
  if (hash.startsWith('category-')) return { name: 'category', slug: hash.slice(9) };
  if (hash.startsWith('product-')) return { name: 'product', slug: hash.slice(8) };
  if (hash === 'categories' || hash.startsWith('categories-')) return { name: 'categories', anchor: hash.slice(11) || undefined };
  if (hash === 'account' || hash.startsWith('account-') || ACCOUNT_TABS.includes(hash)) return { name: 'account' };
  if (hash === 'admin' || hash.startsWith('admin-') || ADMIN_TABS.includes(hash)) return { name: 'admin' };
  if (SIMPLE.includes(hash)) return { name: 'simple', page: hash };
  if (INFO.includes(hash)) return { name: 'page', page: hash };
  return { name: 'home' };
}

const QKEY = 'food-market-spa-query';
const readQuery = () => {
  try { return new URLSearchParams(sessionStorage.getItem(QKEY) ?? ''); } catch { return new URLSearchParams(); }
};

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState<Loc>(() => ({ hash: location.hash.slice(1), query: readQuery() }));

  useEffect(() => {
    const on = () => setLoc((l) => ({ hash: location.hash.slice(1), query: l.query }));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);

  const navigate = (href: string) => {
    const next = toHash(href);
    try { sessionStorage.setItem(QKEY, next.query.toString()); } catch {}
    setLoc(next);
    if (location.hash.slice(1) !== next.hash) location.hash = next.hash;
    window.scrollTo({ top: 0 });
  };

  return <RouterCtx.Provider value={{ loc, navigate }}>{children}</RouterCtx.Provider>;
}

export function useSpaRouter() {
  const r = useContext(RouterCtx);
  if (!r) throw new Error('RouterProvider missing');
  return r;
}
