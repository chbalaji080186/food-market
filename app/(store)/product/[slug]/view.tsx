'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import PackArt from '@/components/PackArt';
import ProductRow from '@/components/ProductRow';
import { QtyStepper } from '@/components/ProductCard';
import { IconHeart, IconShield, IconTruck, IconWallet } from '@/components/Icons';
import { discountPct, getCategory, getGroup, rupees } from '@/lib/data';
import { useStore } from '@/lib/store';

const PACKS = [
  { n: 1, label: 'Single', save: 0 },
  { n: 2, label: 'Pack of 2', save: 0 },
  { n: 3, label: 'Pack of 3', save: 0 },
];

export default function ProductView({ id }: { id: string }) {
  const store = useStore();
  const router = useRouter();
  const p = store.productById(id)!;
  const cat = getCategory(p.category)!;
  const group = getGroup(cat.group)!;
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [pack, setPack] = useState(1);
  const [tab, setTab] = useState<'desc' | 'specs' | 'delivery'>('desc');
  const off = discountPct(p);
  const wished = store.wishlist.includes(p.id);
  const similar = store.products.filter((x) => x.id !== p.id && (x.category === p.category || getCategory(x.category)?.group === cat.group)).slice(0, 10);
  const views = [p.color, '#f2efe6', '#e6f1ea'];

  const buyNow = () => {
    store.setQty(p.id, Math.max(store.cart[p.id] ?? 0, pack));
    router.push('/checkout/');
  };

  return (
    <>
      <PageHeader title={p.name} crumbs={[[group.name, `/categories/#${group.slug}`], [cat.name, `/category/${cat.slug}/`], [p.name]]} />
      <div className="container-site mt-8 grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-10">
        {/* Gallery */}
        <div className="flex items-start gap-4">
          <div className="flex flex-col gap-3">
            {views.map((v, i) => (
              <button key={i} onClick={() => setView(i)} className={`overflow-hidden rounded-xl border-2 ${view === i ? 'border-brand-500' : 'border-transparent'}`} aria-label={`View ${i + 1}`}>
                <PackArt shape={p.shape} color={i === 0 ? p.color : p.color} name={p.name} brand={p.brand} className="h-20 w-20" />
              </button>
            ))}
          </div>
          <div
            className="card relative flex-1 cursor-zoom-in self-start overflow-hidden"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseLeave={() => setZoom(null)}
            style={{ background: views[view] === p.color ? undefined : views[view] }}
          >
            {off > 0 && <span className="chip absolute left-4 top-4 z-10 bg-accent-400 px-3 py-1 text-sm text-ink">{off}% OFF</span>}
            <div className="transition-transform duration-150" style={{ transform: zoom ? 'scale(1.8)' : 'scale(1)', transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : 'center' }}>
              <PackArt shape={p.shape} color={p.color} name={p.name} brand={p.brand} className={`aspect-square w-full ${view ? 'p-10' : ''}`} />
            </div>
            <p className="absolute bottom-3 right-4 text-xs text-ink/45">Hover to zoom · illustration</p>
          </div>
        </div>

        {/* Buy box */}
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-600">{p.brand}</p>
          <h2 className="mt-1 text-[40px] font-semibold leading-tight">{p.name}</h2>
          <p className="mt-1 text-ink/60">{p.unit} · {cat.name}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-4xl font-bold">{rupees(p.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-ink/45 line-through">MRP {rupees(p.mrp)}</span>
                <span className="chip bg-brand-50 px-3 py-1 text-sm text-brand-600">You save {rupees(p.mrp - p.price)}</span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-ink/50">Inclusive of all taxes</p>

          <div className="mt-6">
            <p className="label">Pack size</p>
            <div className="flex gap-3">
              {PACKS.map((o) => (
                <button key={o.n} onClick={() => setPack(o.n)} className={`rounded-xl border-2 px-5 py-3 text-left ${pack === o.n ? 'border-brand-500 bg-brand-50' : 'border-black/10 bg-white hover:border-brand-200'}`}>
                  <span className="block text-sm font-bold">{o.n === 1 ? p.unit : `${o.n} × ${p.unit}`}</span>
                  <span className="text-xs text-ink/60">{o.label} · {rupees(p.price * o.n)}</span>
                </button>
              ))}
            </div>
          </div>

          <p className={`mt-5 text-sm font-semibold ${p.stock > 10 ? 'text-brand-600' : p.stock > 0 ? 'text-accent-600' : 'text-red-600'}`}>
            {p.stock > 10 ? 'In stock' : p.stock > 0 ? `Only ${p.stock} left` : 'Out of stock'}
          </p>

          <div className="mt-4 flex max-w-lg gap-3">
            {store.cart[p.id] ? (
              <div className="flex-1"><QtyStepper id={p.id} size="lg" /></div>
            ) : (
              <button
                disabled={p.stock <= 0}
                onClick={() => { store.setQty(p.id, pack); store.notify(`Added ${pack} to cart`); }}
                className="btn-outline h-12 flex-1 text-base"
              >
                Add to Cart
              </button>
            )}
            <button disabled={p.stock <= 0} onClick={buyNow} className="btn-primary h-12 flex-1 text-base">Buy Now</button>
            <button onClick={() => store.toggleWish(p.id)} className={`btn h-12 border border-black/10 bg-white ${wished ? 'text-red-500' : ''}`} aria-label="Wishlist">
              <IconHeart filled={wished} className="h-6 w-6" />
            </button>
          </div>

          <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 text-xs">
            {[
              [<IconTruck key="a" className="h-6 w-6" />, store.location ? `~${store.location.eta} min to ${store.location.name}` : 'Fast local delivery'],
              [<IconShield key="b" className="h-6 w-6" />, 'Quality checked'],
              [<IconWallet key="c" className="h-6 w-6" />, 'COD & UPI'],
            ].map(([i, t], k) => (
              <div key={k} className="flex flex-col items-center gap-1 rounded-xl bg-white p-3 text-center font-semibold shadow-card">
                <span className="text-brand-500">{i}</span>{t}
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mt-8">
            <div className="flex gap-1 border-b border-black/10" role="tablist">
              {([['desc', 'Description'], ['specs', 'Specifications'], ['delivery', 'Delivery & Returns']] as const).map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold ${tab === k ? 'border-brand-500 text-brand-600' : 'border-transparent text-ink/60 hover:text-ink'}`}>
                  {l}
                </button>
              ))}
            </div>
            <div className="py-5 text-[15px] leading-relaxed text-ink/80">
              {tab === 'desc' && <p>{p.description}</p>}
              {tab === 'specs' && (
                <table className="w-full text-sm">
                  <tbody>
                    {[
                      ['Brand', p.brand], ['Net quantity', p.unit], ['Category', cat.name],
                      ['Storage', 'Store in a cool, dry place away from direct sunlight'],
                      ['Shelf life', p.shape === 'produce' ? 'Best consumed within 3–5 days' : 'Refer to pack'],
                      ['Country of origin', 'India'], ['SKU', p.id.toUpperCase()],
                    ].map(([k, v]) => (
                      <tr key={k} className="border-b border-black/5"><td className="w-44 py-2.5 font-semibold text-ink">{k}</td><td>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
              {tab === 'delivery' && (
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>Delivered in 15–40 minutes within our service area during delivery hours.</li>
                  <li>Free delivery on orders above {rupees(store.settings.freeDeliveryAbove)}; otherwise {rupees(store.settings.deliveryFee)}.</li>
                  <li>Damaged, expired or wrong items can be returned at the doorstep or within 24 hours.</li>
                  <li>Fresh produce is replaced if you are not happy with the quality.</li>
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
      <ProductRow title="Similar products" products={similar} />
    </>
  );
}
