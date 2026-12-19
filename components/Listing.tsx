'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/lib/data';
import { CATEGORIES, discountPct, rupees } from '@/lib/data';
import ProductCard from './ProductCard';

const PER_PAGE = 15;

export default function Listing({
  products,
  showCategoryFilter = true,
  related,
  emptyText = 'No products match these filters.',
}: {
  products: Product[];
  showCategoryFilter?: boolean;
  related?: { slug: string; name: string; active?: boolean }[];
  emptyText?: string;
}) {
  const maxPrice = Math.max(100, ...products.map((p) => p.price));
  const [cats, setCats] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [price, setPrice] = useState(maxPrice);
  const [minOff, setMinOff] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [page, setPage] = useState(1);

  const allBrands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);
  const allCats = useMemo(() => CATEGORIES.filter((c) => products.some((p) => p.category === c.slug)), [products]);

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        (!cats.length || cats.includes(p.category)) &&
        (!brands.length || brands.includes(p.brand)) &&
        p.price <= price &&
        discountPct(p) >= minOff &&
        (!inStock || p.stock > 0),
    );
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'discount') list = [...list].sort((a, b) => discountPct(b) - discountPct(a));
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, cats, brands, price, minOff, inStock, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => {
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    setPage(1);
  };
  const reset = () => { setCats([]); setBrands([]); setPrice(maxPrice); setMinOff(0); setInStock(false); setPage(1); };

  const box = 'h-4 w-4 accent-brand-500';
  const head = 'mb-3 text-sm font-bold uppercase tracking-wide text-ink/60';

  return (
    <div className="container-site mt-8 grid grid-cols-[260px_minmax(0,1fr)] gap-8">
      <aside className="space-y-6 self-start rounded-2xl bg-white p-5 shadow-card">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-lg font-bold">Filters</h2>
          <button onClick={reset} className="text-sm font-semibold text-brand-600 hover:underline">Clear all</button>
        </div>

        {related && related.length > 0 && (
          <div>
            <h3 className={head}>Subcategories</h3>
            <ul className="space-y-1">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/category/${r.slug}/`} className={`block rounded-lg px-3 py-2 text-sm ${r.active ? 'bg-brand-50 font-bold text-brand-600' : 'hover:bg-black/5'}`}>
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showCategoryFilter && allCats.length > 1 && (
          <div>
            <h3 className={head}>Category</h3>
            <div className="max-h-56 space-y-2 overflow-auto pr-1">
              {allCats.map((c) => (
                <label key={c.slug} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="checkbox" className={box} checked={cats.includes(c.slug)} onChange={() => toggle(cats, setCats, c.slug)} /> {c.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <h3 className={head}>Brand</h3>
          <div className="max-h-56 space-y-2 overflow-auto pr-1">
            {allBrands.map((b) => (
              <label key={b} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className={box} checked={brands.includes(b)} onChange={() => toggle(brands, setBrands, b)} /> {b}
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 className={head}>Price</h3>
          <input type="range" min={0} max={maxPrice} step={5} value={price} onChange={(e) => { setPrice(+e.target.value); setPage(1); }} className="w-full accent-brand-500" aria-label="Maximum price" />
          <p className="text-sm text-ink/70">Up to <b>{rupees(price)}</b></p>
        </div>

        <div>
          <h3 className={head}>Discount</h3>
          <div className="space-y-2">
            {[0, 10, 15, 20].map((d) => (
              <label key={d} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name="disc" className={box} checked={minOff === d} onChange={() => { setMinOff(d); setPage(1); }} />
                {d === 0 ? 'Any' : `${d}% or more`}
              </label>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className={box} checked={inStock} onChange={(e) => { setInStock(e.target.checked); setPage(1); }} /> In stock only
        </label>
      </aside>

      <div>
        <div className="mb-5 flex items-center justify-between rounded-2xl bg-white px-5 py-3 shadow-card">
          <p className="text-sm text-ink/70"><b className="text-ink">{filtered.length}</b> products</p>
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-52 py-2">
              <option value="relevance">Relevance</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Discount</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </label>
        </div>

        {shown.length === 0 ? (
          <div className="card p-12 text-center text-ink/60">{emptyText}</div>
        ) : (
          <div className="grid grid-cols-3 gap-5 xl:grid-cols-4 2xl:grid-cols-5">
            {shown.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        {pages > 1 && (
          <nav className="mt-8 flex justify-center gap-2" aria-label="Pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-ghost border border-black/10 bg-white">Previous</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)} className={`btn w-10 ${page === i + 1 ? 'bg-brand-500 text-white' : 'border border-black/10 bg-white'}`}>{i + 1}</button>
            ))}
            <button disabled={page === pages} onClick={() => setPage(page + 1)} className="btn-ghost border border-black/10 bg-white">Next</button>
          </nav>
        )}
      </div>
    </div>
  );
}
