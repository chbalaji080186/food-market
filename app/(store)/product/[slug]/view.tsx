'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Crumbs } from '@/components/PageHeader';
import ProductImage from '@/components/ProductImage';
import ProductRow from '@/components/ProductRow';
import { QtyStepper } from '@/components/ProductCard';
import { IconHeart, IconTruck } from '@/components/Icons';
import { discountPct, getCategory, getGroup, rupees } from '@/lib/data';
import { useStore } from '@/lib/store';

const PACKS = [1, 2, 3];

export default function ProductView({ id }: { id: string }) {
  const store = useStore();
  const router = useRouter();
  const p = store.productById(id)!;
  const cat = getCategory(p.category)!;
  const group = getGroup(cat.group)!;
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [pack, setPack] = useState(1);
  const off = discountPct(p);
  const wished = store.wishlist.includes(p.id);
  const inCart = (store.cart[p.id] ?? 0) > 0;
  const out = p.stock <= 0;
  const similar = store.products.filter((x) => x.id !== p.id && (x.category === p.category || getCategory(x.category)?.group === cat.group)).slice(0, 10);

  const buyNow = () => {
    store.setQty(p.id, Math.max(store.cart[p.id] ?? 0, pack));
    router.push('/checkout/');
  };

  return (
    <>
      <div className="container-site pt-4 sm:pt-6">
        <Crumbs crumbs={[[group.name, `/categories/#${group.slug}`], [cat.name, `/category/${cat.slug}/`]]} />
        <div className="mt-3 grid gap-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
          <figure className="self-start md:sticky md:top-36">
            <div
              className="relative overflow-hidden rounded-2xl bg-mist [@media(hover:hover)]:cursor-zoom-in"
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const r = e.currentTarget.getBoundingClientRect();
                setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              }}
              onPointerLeave={() => setZoom(null)}
            >
              <div className="transition-transform duration-150 ease-out" style={{ transform: zoom ? 'scale(1.8)' : 'scale(1)', transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : 'center' }}>
                <ProductImage product={p} size={900} className="aspect-[3/2] w-full sm:aspect-[4/3] md:aspect-square" />
              </div>
            </div>
            <figcaption className="mt-2 text-[15px] text-ink/70">Photo is for illustration. Your pack may look different.</figcaption>
          </figure>

          <div>
            <h1 className="text-[28px] leading-tight sm:text-4xl">{p.name}</h1>
            <p className="mt-1 text-lg text-ink/75">{p.brand}, {p.unit}</p>

            <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
              <span className="text-4xl font-bold tabular-nums">{rupees(p.price)}</span>
              {off > 0 && (
                <>
                  <span className="text-lg tabular-nums text-ink/70">MRP <s>{rupees(p.mrp)}</s></span>
                  <span className="text-lg font-semibold text-offer">{off}% off</span>
                </>
              )}
            </p>
            <p className="text-[15px] text-ink/70">Inclusive of all taxes</p>

            {!inCart && !out && (
              <fieldset className="mt-5">
                <legend className="label">How many?</legend>
                <div className="grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
                  {PACKS.map((n) => (
                    <label key={n} className={`flex cursor-pointer flex-col justify-center rounded-lg border px-3 py-2 leading-tight has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-navy-600 ${pack === n ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-ink/20 hover:border-brand-500'}`}>
                      <input type="radio" name="pack" className="sr-only" checked={pack === n} onChange={() => setPack(n)} />
                      <span className="font-semibold">{n === 1 ? p.unit : `${n} × ${p.unit}`}</span>
                      <span className="tabular-nums text-ink/75">{rupees(p.price * n)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <p className={`mt-5 font-semibold ${p.stock > 10 ? 'text-brand-600' : 'text-offer'}`}>
              {p.stock > 10 ? 'In stock' : !out ? `Only ${p.stock} left` : 'Out of stock'}
            </p>

            <div className="sticky bottom-[var(--tabbar)] z-20 -mx-4 mt-1 flex gap-2 border-b border-ink/10 bg-white px-4 py-2 sm:mx-0 sm:max-w-lg sm:gap-3 sm:border-0 sm:px-0 lg:static">
              {inCart ? (
                <div className="flex-1"><QtyStepper id={p.id} size="lg" /></div>
              ) : (
                <button disabled={out} onClick={() => { store.setQty(p.id, pack); store.notify(`Added ${pack} to cart`); }} className="btn-primary h-12 flex-1 px-2 text-lg">Add to cart</button>
              )}
              <button disabled={out} onClick={buyNow} className="btn-outline h-12 flex-1 px-2 text-lg">Buy now</button>
              <button onClick={() => store.toggleWish(p.id)} aria-pressed={wished} aria-label={`Save ${p.name} to wishlist`} className={`btn h-12 w-12 shrink-0 border border-ink/20 px-0 hover:bg-mist ${wished ? 'text-offer' : ''}`}>
                <IconHeart filled={wished} className="h-6 w-6" />
              </button>
            </div>

            <p className="mt-3 flex items-center gap-2 border-b border-ink/10 py-3 sm:border-t">
              <IconTruck className="h-6 w-6 shrink-0 text-brand-500" />
              <span>{store.location ? <>About {store.location.eta} minutes to {store.location.name}</> : 'Delivered in 15–40 minutes'}. Cash or UPI QR on delivery.</span>
            </p>

            <section className="mt-6">
              <h2 className="text-xl">About this product</h2>
              <p className="mt-1.5 max-w-[65ch] leading-relaxed text-ink/85">{p.description}</p>
              <dl className="mt-4">
                {[
                  ['Brand', p.brand], ['Net quantity', p.unit], ['Category', cat.name],
                  ['Storage', 'Store in a cool, dry place away from direct sunlight'],
                  ['Shelf life', p.shape === 'produce' ? 'Best consumed within 3–5 days' : 'Refer to pack'],
                  ['Country of origin', 'India'], ['SKU', p.id.toUpperCase()],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-3 border-t border-ink/10 py-2"><dt className="text-ink/75">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </section>

            <section className="mt-6">
              <h2 className="text-xl">Delivery and returns</h2>
              <ul className="mt-2 max-w-[65ch] list-disc space-y-1.5 pl-5 text-ink/85 marker:text-ink/50">
                <li>Delivered in 15–40 minutes within our service area during delivery hours.</li>
                <li>Free delivery on orders above {rupees(store.settings.freeDeliveryAbove)}; otherwise {rupees(store.settings.deliveryFee)}.</li>
                <li>Damaged, expired or wrong items can be returned at the doorstep or within 24 hours.</li>
                <li>Fresh produce is replaced if you are not happy with the quality.</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
      <ProductRow title="Similar products" products={similar} />
    </>
  );
}
