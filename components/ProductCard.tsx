'use client';

import Link from 'next/link';
import type { Product } from '@/lib/data';
import { discountPct, rupees } from '@/lib/data';
import { useStore } from '@/lib/store';
import { IconHeart } from './Icons';
import PackArt from './PackArt';

export function QtyStepper({ id, size = 'md' }: { id: string; size?: 'md' | 'lg' }) {
  const { cart, setQty, add, productById } = useStore();
  const qty = cart[id] ?? 0;
  const p = productById(id);
  const out = !p || p.stock <= 0;
  const h = size === 'lg' ? 'h-12 text-base' : 'h-10 text-sm';
  if (out) return <button disabled className={`btn w-full bg-black/5 text-ink/50 ${h}`}>Out of stock</button>;
  if (!qty)
    return (
      <button onClick={() => add(id)} className={`btn-outline w-full ${h}`}>
        Add to Cart
      </button>
    );
  return (
    <div className={`flex w-full items-center justify-between overflow-hidden rounded-lg bg-brand-500 font-bold text-white ${h}`}>
      <button onClick={() => setQty(id, qty - 1)} className="h-full px-4 hover:bg-brand-600" aria-label="Decrease quantity">−</button>
      <span aria-live="polite">{qty}</span>
      <button onClick={() => setQty(id, qty + 1)} className="h-full px-4 hover:bg-brand-600" aria-label="Increase quantity">+</button>
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWish } = useStore();
  const off = discountPct(product);
  const wished = wishlist.includes(product.id);
  return (
    <div className="card group relative flex flex-col p-3 transition hover:-translate-y-0.5 hover:shadow-lg">
      {off > 0 && <span className="chip absolute left-3 top-3 z-10 bg-accent-400 text-ink">{off}% OFF</span>}
      <button
        onClick={() => toggleWish(product.id)}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        className={`absolute right-3 top-3 z-10 rounded-full bg-white p-1.5 shadow transition ${wished ? 'text-red-500' : 'text-ink/50 opacity-0 group-hover:opacity-100 focus:opacity-100'}`}
      >
        <IconHeart filled={wished} className="h-5 w-5" />
      </button>
      <Link href={`/product/${product.slug}/`} className="block">
        <PackArt shape={product.shape} color={product.color} name={product.name} brand={product.brand} className="aspect-square w-full" />
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-ink/45">{product.brand}</p>
        <h3 className="line-clamp-2 min-h-[42px] font-sans text-[15px] font-semibold leading-snug group-hover:text-brand-600">{product.name}</h3>
        <p className="mt-0.5 text-sm text-ink/55">{product.unit}</p>
      </Link>
      <div className="mb-3 mt-2 flex items-baseline gap-2">
        <span className="text-lg font-bold">{rupees(product.price)}</span>
        {off > 0 && <span className="text-sm text-ink/45 line-through">{rupees(product.mrp)}</span>}
      </div>
      <div className="mt-auto"><QtyStepper id={product.id} /></div>
    </div>
  );
}
