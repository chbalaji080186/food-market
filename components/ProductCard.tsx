'use client';

import Link from 'next/link';
import type { Product } from '@/lib/data';
import { discountPct, productHref, rupees } from '@/lib/data';
import { useStore } from '@/lib/store';
import { IconHeart, IconMinus, IconPlus } from './Icons';
import ProductImage from './ProductImage';

/** Add button that turns into a quantity control of the same size, so nothing around it moves. */
export function QtyStepper({ id, size = 'md' }: { id: string; size?: 'md' | 'lg' }) {
  const { cart, setQty, add, productById } = useStore();
  const qty = cart[id] ?? 0;
  const p = productById(id);
  const h = size === 'lg' ? 'h-12 text-lg' : 'h-11 text-base';
  if (!p || p.stock <= 0) return <p className={`flex w-full items-center justify-center rounded-lg bg-mist font-medium text-ink/75 ${h}`}>Out of stock</p>;
  if (!qty)
    return (
      <button onClick={() => add(id)} aria-label={`Add ${p.name} to cart`} className={`btn-outline w-full ${h}`}>
        Add
      </button>
    );
  const b = 'flex h-full w-11 items-center justify-center hover:bg-brand-600 active:bg-brand-700';
  return (
    <div className={`flex w-full items-center justify-between overflow-hidden rounded-lg bg-brand-500 font-bold text-white ${h}`}>
      <button onClick={() => setQty(id, qty - 1)} className={b} aria-label={`Remove one ${p.name}`}><IconMinus /></button>
      <span aria-live="polite" className="tabular-nums">{qty}</span>
      <button onClick={() => setQty(id, qty + 1)} disabled={qty >= 20} className={`${b} disabled:opacity-50`} aria-label={`Add one more ${p.name}`}><IconPlus /></button>
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWish } = useStore();
  const off = discountPct(product);
  const wished = wishlist.includes(product.id);
  return (
    <article className="relative flex h-full flex-col">
      <button
        onClick={() => toggleWish(product.id)}
        aria-pressed={wished}
        aria-label={`Save ${product.name} to wishlist`}
        className={`absolute right-0 top-0 z-10 flex h-11 w-11 items-center justify-center ${wished ? 'text-offer' : 'text-ink/70 hover:text-ink'}`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white"><IconHeart filled={wished} className="h-5 w-5" /></span>
      </button>
      <Link href={productHref(product)} className="group flex flex-1 flex-col">
        <ProductImage product={product} size={400} className="aspect-square w-full" />
        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 leading-tight">
          <span className="text-xl font-bold tabular-nums">{rupees(product.price)}</span>
          {off > 0 && (
            <>
              <s className="text-[15px] tabular-nums text-ink/70"><span className="sr-only">MRP </span>{rupees(product.mrp)}</s>
              <span className="text-[15px] font-semibold text-offer">{off}% off</span>
            </>
          )}
        </p>
        <h3 className="mt-1 line-clamp-2 text-base font-medium leading-snug tracking-normal group-hover:text-brand-600">{product.name}</h3>
        <p className="text-[15px] text-ink/70">{product.unit}</p>
      </Link>
      <div className="mt-2.5"><QtyStepper id={product.id} /></div>
    </article>
  );
}
