'use client';

import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProductImage from '@/components/ProductImage';
import ProductRow from '@/components/ProductRow';
import { QtyStepper } from '@/components/ProductCard';
import { IconTrash } from '@/components/Icons';
import { productHref, rupees } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function CartPage() {
  const s = useStore();
  const items = Object.entries(s.cart).map(([id, qty]) => ({ p: s.productById(id)!, qty })).filter((x) => x.p);
  const need = Math.max(0, s.settings.freeDeliveryAbove - s.cartSubtotal);
  const pct = Math.min(100, (s.cartSubtotal / s.settings.freeDeliveryAbove) * 100);
  const mrpTotal = items.reduce((t, { p, qty }) => t + p.mrp * qty, 0);

  const total = s.cartSubtotal + s.deliveryFee;

  if (!s.ready) return <PageHeader title="Your cart" crumbs={[['Cart']]} />;

  if (items.length === 0)
    return (
      <>
        <PageHeader title="Your cart is empty" crumbs={[['Cart']]} subtitle="Add items from our categories, or send your grocery list and we’ll build the order for you." />
        <div className="container-site mt-5 flex flex-wrap gap-3">
          <Link href="/categories/" className="btn-primary px-6">Start shopping</Link>
          <Link href="/upload-list/" className="btn-outline px-6">Upload list</Link>
        </div>
        <ProductRow title="Popular right now" products={s.products.filter((p) => p.bestseller)} />
      </>
    );

  return (
    <>
      <PageHeader title="Your cart" crumbs={[['Cart']]} />
      <div className="container-site mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <section aria-label="Items">
          <ul className="border-t border-ink/10">
            {items.map(({ p, qty }) => (
              <li key={p.id} className="grid grid-cols-[5rem_minmax(0,1fr)_auto] gap-x-4 border-b border-ink/10 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_8.5rem_5.5rem_2.75rem] sm:items-center">
                <Link href={productHref(p)} tabIndex={-1} aria-hidden="true" className="row-span-2 sm:row-span-1"><ProductImage product={p} size={160} className="h-20 w-20" /></Link>
                <div className="min-w-0 leading-snug">
                  <Link href={productHref(p)} className="font-semibold hover:text-brand-600">{p.name}</Link>
                  <p className="text-[15px] text-ink/75">{p.unit}, {rupees(p.price)} each</p>
                </div>
                <p className="text-right text-lg font-bold tabular-nums sm:order-1">{rupees(p.price * qty)}</p>
                <div className="col-span-2 col-start-2 mt-2 flex items-center justify-between sm:col-span-1 sm:col-start-auto sm:mt-0">
                  <div className="w-[8.5rem]"><QtyStepper id={p.id} /></div>
                  <button onClick={() => s.setQty(p.id, 0)} className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-lg text-ink/70 hover:bg-mist hover:text-offer sm:hidden" aria-label={`Remove ${p.name}`}><IconTrash /></button>
                </div>
                <button onClick={() => s.setQty(p.id, 0)} className="order-2 hidden h-11 w-11 items-center justify-center rounded-lg text-ink/70 hover:bg-mist hover:text-offer sm:flex" aria-label={`Remove ${p.name}`}><IconTrash /></button>
              </li>
            ))}
          </ul>
          <div className="flex justify-between py-2">
            <Link href="/categories/" className="text-link flex min-h-11 items-center">Continue shopping</Link>
            <button onClick={() => { if (confirm('Remove everything from your cart?')) s.clearCart(); }} className="min-h-11 font-semibold text-ink/75 hover:text-offer">Clear cart</button>
          </div>
        </section>

        <aside className="self-start lg:sticky lg:top-36">
          <h2 className="text-xl">Order summary</h2>
          <div className="mt-3 rounded-lg bg-brand-50 p-4">
            <p className="font-semibold text-brand-800">{need > 0 ? <>Add {rupees(need)} more for free delivery</> : 'You have free delivery on this order'}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white" role="progressbar" aria-label="Progress to free delivery" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full w-full origin-left rounded-full bg-brand-500 transition-transform duration-200 ease-out" style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
          </div>
          <dl className="mt-4 space-y-2">
            <Row l="Items at MRP" v={rupees(mrpTotal)} />
            <Row l="Discount" v={`− ${rupees(mrpTotal - s.cartSubtotal)}`} green />
            <Row l="Delivery" v={s.deliveryFee ? rupees(s.deliveryFee) : 'Free'} green={!s.deliveryFee} />
            <div className="flex justify-between border-t border-ink/15 pt-3 text-xl font-bold"><dt>Total</dt><dd className="tabular-nums">{rupees(total)}</dd></div>
          </dl>
          <Link href="/checkout/" className="btn-primary mt-4 hidden h-12 w-full text-lg lg:flex">Go to checkout</Link>
        </aside>
      </div>

      {/* Phones: the total and the next step stay in reach above the tab bar */}
      <div className="sticky bottom-[var(--tabbar)] z-30 mt-6 border-t border-ink/10 bg-white lg:hidden">
        <div className="container-site flex items-center gap-4 py-2.5">
          <p className="leading-tight"><span className="block text-[15px] text-ink/75">Total</span><span className="text-xl font-bold tabular-nums">{rupees(total)}</span></p>
          <Link href="/checkout/" className="btn-primary h-12 flex-1 text-lg">Go to checkout</Link>
        </div>
      </div>
    </>
  );
}

function Row({ l, v, green }: { l: string; v: string; green?: boolean }) {
  return <div className="flex justify-between"><dt className="text-ink/80">{l}</dt><dd className={`font-semibold tabular-nums ${green ? 'text-brand-600' : ''}`}>{v}</dd></div>;
}
