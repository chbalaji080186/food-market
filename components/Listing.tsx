'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/lib/data';
import { CATEGORIES, discountPct, rupees } from '@/lib/data';
import ProductCard from './ProductCard';
import { IconFilter, IconX } from './Icons';

const PER_PAGE = 20;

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
  const sheet = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);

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

  const active = cats.length + brands.length + (price < maxPrice ? 1 : 0) + (minOff ? 1 : 0) + (inStock ? 1 : 0);
  const goTo = (n: number) => { setPage(n); top.current?.scrollIntoView(); };

  const box = 'h-5 w-5 shrink-0 accent-brand-500';
  const row = 'flex min-h-11 cursor-pointer items-center gap-3 lg:min-h-9';
  const head = 'mb-1 font-bold';

  // `at` keeps radio names unique, because the filters are rendered twice (sidebar and sheet).
  const filters = (at: string) => (
    <div className="space-y-6">
      <label className={row}>
        <input type="checkbox" className={box} checked={inStock} onChange={(e) => { setInStock(e.target.checked); setPage(1); }} /> In stock only
      </label>

      {showCategoryFilter && allCats.length > 1 && (
        <fieldset>
          <legend className={head}>Category</legend>
          <div className="lg:max-h-64 lg:overflow-auto">
            {allCats.map((c) => (
              <label key={c.slug} className={row}>
                <input type="checkbox" className={box} checked={cats.includes(c.slug)} onChange={() => toggle(cats, setCats, c.slug)} /> {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {allBrands.length > 1 && (
        <fieldset>
          <legend className={head}>Brand</legend>
          <div className="lg:max-h-64 lg:overflow-auto">
            {allBrands.map((b) => (
              <label key={b} className={row}>
                <input type="checkbox" className={box} checked={brands.includes(b)} onChange={() => toggle(brands, setBrands, b)} /> {b}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor={`price-${at}`} className={`${head} flex justify-between`}>Price <span className="font-medium tabular-nums">up to {rupees(price)}</span></label>
        <input id={`price-${at}`} type="range" min={0} max={maxPrice} step={1} value={price} onChange={(e) => { setPrice(+e.target.value); setPage(1); }} className="h-11 w-full accent-brand-500 lg:h-8" />
      </div>

      <fieldset>
        <legend className={head}>Discount</legend>
        {[0, 10, 15, 20].map((d) => (
          <label key={d} className={row}>
            <input type="radio" name={`disc-${at}`} className={box} checked={minOff === d} onChange={() => { setMinOff(d); setPage(1); }} />
            {d === 0 ? 'Any' : `${d}% or more`}
          </label>
        ))}
      </fieldset>
    </div>
  );

  return (
    <div ref={top} className="container-site mt-4 scroll-mt-36 sm:mt-6">
      {related && related.length > 1 && (
        <nav aria-label="Related categories">
          <ul className="snap-row bleed !gap-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/category/${r.slug}/`} aria-current={r.active ? 'page' : undefined} className={`pill ${r.active ? 'pill-on' : ''}`}>{r.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-4 grid gap-8 lg:mt-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden self-start lg:block">
          <div className="mb-2 flex min-h-11 items-center justify-between">
            <h2 className="text-xl">Filters</h2>
            {active > 0 && <button onClick={reset} className="text-link min-h-11">Clear</button>}
          </div>
          {filters('side')}
        </aside>

        <div>
          <div className="mb-4 flex items-center gap-3">
            <p className="mr-auto tabular-nums text-ink/80" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
            <button onClick={() => sheet.current?.showModal()} className="btn border border-ink/20 bg-white px-3 lg:hidden">
              <IconFilter /> Filter{active > 0 && <span className="tabular-nums">({active})</span>}
            </button>
            <label htmlFor="sort" className="sr-only">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="input w-[9.5rem] shrink-0 sm:w-52">
              <option value="relevance">Relevance</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="discount">Biggest discount</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          {shown.length === 0 ? (
            <div className="rounded-xl bg-mist px-5 py-12 text-center">
              <p className="mx-auto max-w-[44ch] text-ink/80">{emptyText}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {active > 0 && <button onClick={reset} className="btn-primary">Clear filters</button>}
                <Link href="/upload-list/" className="btn-outline">Upload your list</Link>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {shown.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
            </ul>
          )}

          {pages > 1 && (
            <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pages">
              <button disabled={page === 1} onClick={() => goTo(page - 1)} className="btn border border-ink/20">Previous</button>
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} onClick={() => goTo(i + 1)} aria-label={`Page ${i + 1}`} aria-current={page === i + 1 ? 'page' : undefined} className={`btn w-11 px-0 tabular-nums ${page === i + 1 ? 'bg-brand-500 text-white' : 'border border-ink/20 hover:bg-mist'}`}>{i + 1}</button>
              ))}
              <button disabled={page === pages} onClick={() => goTo(page + 1)} className="btn border border-ink/20">Next</button>
            </nav>
          )}
        </div>
      </div>

      <dialog ref={sheet} aria-labelledby="filter-title" className="sheet lg:hidden" onClick={(e) => { if (e.target === sheet.current) sheet.current?.close(); }}>
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between border-b border-ink/10 py-2 pl-5 pr-2">
            <h2 id="filter-title" className="text-xl">Filters</h2>
            <button onClick={() => sheet.current?.close()} aria-label="Close filters" className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-mist"><IconX className="h-6 w-6" /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto overscroll-contain px-5 py-4">{filters('sheet')}</div>
          <div className="flex gap-3 border-t border-ink/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <button onClick={reset} disabled={!active} className="btn flex-1 border border-ink/20">Clear</button>
            <button onClick={() => sheet.current?.close()} className="btn-primary flex-[2]">Show {filtered.length} {filtered.length === 1 ? 'product' : 'products'}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
