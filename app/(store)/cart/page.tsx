'use client';

import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import PackArt from '@/components/PackArt';
import ProductRow from '@/components/ProductRow';
import { IconCart, IconTrash, IconTruck } from '@/components/Icons';
import { rupees } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function CartPage() {
  const s = useStore();
  const items = Object.entries(s.cart).map(([id, qty]) => ({ p: s.productById(id)!, qty })).filter((x) => x.p);
  const need = Math.max(0, s.settings.freeDeliveryAbove - s.cartSubtotal);
  const pct = Math.min(100, (s.cartSubtotal / s.settings.freeDeliveryAbove) * 100);
  const mrpTotal = items.reduce((t, { p, qty }) => t + p.mrp * qty, 0);

  if (s.ready && items.length === 0)
    return (
      <>
        <PageHeader title="Your Cart" crumbs={[['Cart']]} />
        <div className="container-site mt-10">
          <div className="card flex flex-col items-center p-16 text-center">
            <span className="rounded-full bg-brand-50 p-6 text-brand-500"><IconCart className="h-12 w-12" /></span>
            <h2 className="mt-5 text-3xl font-semibold">Your cart is empty</h2>
            <p className="mt-2 text-ink/60">Add items from our categories, or upload your grocery list and we’ll build the order for you.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/" className="btn-primary px-6">Start shopping</Link>
              <Link href="/upload-list/" className="btn-outline px-6">Upload my list</Link>
            </div>
          </div>
        </div>
        <ProductRow title="Popular right now" products={s.products.filter((p) => p.bestseller)} />
      </>
    );

  return (
    <>
      <PageHeader title="Your Cart" crumbs={[['Cart']]} subtitle={`${s.cartCount} items`} />
      <div className="container-site mt-8 grid grid-cols-[minmax(0,1fr)_380px] gap-8">
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-brand-50 text-left text-xs uppercase tracking-wide text-ink/60">
              <tr><th className="px-5 py-3">Product</th><th className="py-3">Price</th><th className="py-3">Quantity</th><th className="py-3 text-right">Subtotal</th><th className="w-16" /></tr>
            </thead>
            <tbody>
              {items.map(({ p, qty }) => (
                <tr key={p.id} className="border-t border-black/5">
                  <td className="px-5 py-4">
                    <Link href={`/product/${p.slug}/`} className="flex items-center gap-4 hover:text-brand-600">
                      <PackArt shape={p.shape} color={p.color} name={p.name} brand={p.brand} className="h-16 w-16 shrink-0" />
                      <span><span className="block font-semibold">{p.name}</span><span className="text-ink/55">{p.unit}</span></span>
                    </Link>
                  </td>
                  <td>
                    <span className="font-semibold">{rupees(p.price)}</span>
                    {p.mrp > p.price && <span className="ml-2 text-xs text-ink/45 line-through">{rupees(p.mrp)}</span>}
                  </td>
                  <td>
                    <div className="inline-flex items-center overflow-hidden rounded-lg border border-black/15">
                      <button onClick={() => s.setQty(p.id, qty - 1)} className="px-3 py-1.5 hover:bg-black/5" aria-label="Decrease">−</button>
                      <span className="w-8 text-center font-semibold">{qty}</span>
                      <button onClick={() => s.setQty(p.id, qty + 1)} className="px-3 py-1.5 hover:bg-black/5" aria-label="Increase">+</button>
                    </div>
                  </td>
                  <td className="text-right font-bold">{rupees(p.price * qty)}</td>
                  <td className="text-center">
                    <button onClick={() => s.setQty(p.id, 0)} className="rounded-lg p-2 text-ink/50 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${p.name}`}><IconTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between border-t border-black/5 px-5 py-4">
            <Link href="/" className="text-sm font-semibold text-brand-600 hover:underline">← Continue shopping</Link>
            <button onClick={s.clearCart} className="text-sm font-semibold text-ink/55 hover:text-red-600">Clear cart</button>
          </div>
        </div>

        <aside className="space-y-4 self-start">
          <div className="card p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <IconTruck className="h-5 w-5 text-brand-500" />
              {need > 0 ? <>Add <b>{rupees(need)}</b> more for FREE delivery</> : <>You’ve unlocked FREE delivery!</>}
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-brand-50" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <div className="card space-y-3 p-6">
            <h2 className="font-sans text-lg font-bold">Order Summary</h2>
            <Row l="Items total (MRP)" v={rupees(mrpTotal)} />
            <Row l="Product discount" v={`− ${rupees(mrpTotal - s.cartSubtotal)}`} green />
            <Row l="Subtotal" v={rupees(s.cartSubtotal)} />
            <Row l="Delivery fee" v={s.deliveryFee ? rupees(s.deliveryFee) : 'FREE'} green={!s.deliveryFee} />
            <div className="flex justify-between border-t border-black/10 pt-3 text-lg font-bold"><span>Total</span><span>{rupees(s.cartSubtotal + s.deliveryFee)}</span></div>
            <Link href="/checkout/" className="btn-primary w-full py-3 text-base">Proceed to Checkout</Link>
            <p className="text-center text-xs text-ink/50">Cash on Delivery & UPI accepted</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Row({ l, v, green }: { l: string; v: string; green?: boolean }) {
  return <div className="flex justify-between text-sm"><span className="text-ink/65">{l}</span><span className={`font-semibold ${green ? 'text-brand-600' : ''}`}>{v}</span></div>;
}
