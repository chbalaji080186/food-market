'use client';

import Link from 'next/link';
import HeroSlider from '@/components/HeroSlider';
import ProductRow from '@/components/ProductRow';
import { CategoryImage } from '@/components/ProductImage';
import { GROUPS, categoriesInGroup, categoryImage, discountPct } from '@/lib/data';
import { useStore } from '@/lib/store';
import { IconArrowRight, IconLeaf, IconShield, IconTag, IconTruck, IconUpload, IconWallet } from '@/components/Icons';

export default function Home() {
  const { products } = useStore();
  const best = products.filter((p) => p.bestseller);
  const offers = [...products].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 12);

  return (
    <>
      <HeroSlider />

      {/* Promo cards */}
      <section className="container-site mt-6 grid grid-cols-3 gap-5">
        {[
          { t: 'Monthly grocery list?', s: 'Upload a photo — we pack it all', h: '/upload-list/', bg: 'bg-brand-50', i: <IconUpload className="h-7 w-7" /> },
          { t: 'Up to 20% off staples', s: 'Rice, atta, dals and oils', h: '/offers/', bg: 'bg-[#fff4d6]', i: <IconTag className="h-7 w-7" /> },
          { t: 'Farm-fresh every morning', s: 'Vegetables & fruits from local farms', h: '/category/vegetables/', bg: 'bg-[#fde8e3]', i: <IconLeaf className="h-7 w-7" /> },
        ].map((c) => (
          <Link key={c.t} href={c.h} className={`${c.bg} group flex items-center gap-4 rounded-2xl p-6 transition hover:shadow-card`}>
            <span className="rounded-xl bg-white p-3 text-brand-600 shadow-sm">{c.i}</span>
            <span className="flex-1">
              <span className="block font-display text-xl font-semibold">{c.t}</span>
              <span className="text-sm text-ink/65">{c.s}</span>
            </span>
            <IconArrowRight className="h-5 w-5 text-brand-600 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </section>

      {/* Category groups */}
      {GROUPS.map((g, gi) => (
        <div key={g.slug}>
          <section className="container-site mt-12">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <h2 className="section-title">{g.name}</h2>
                <p className="text-sm text-ink/55">{g.blurb}</p>
              </div>
              <Link href={`/categories/#${g.slug}`} className="text-sm font-semibold text-brand-600 hover:underline">See all</Link>
            </div>
            <div className="grid grid-cols-8 gap-4">
              {categoriesInGroup(g.slug).map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}/`} className="group text-center">
                  <div className="overflow-hidden rounded-2xl transition group-hover:-translate-y-1 group-hover:shadow-card">
                    <CategoryImage c={c} image={categoryImage(c.slug)} className="aspect-square w-full" />
                  </div>
                  <p className="mt-2 text-[13px] font-semibold leading-tight group-hover:text-brand-600">{c.name}</p>
                </Link>
              ))}
            </div>
          </section>
          {gi === 0 && <ProductRow title="Best Sellers" products={best} href="/search/?q=" />}
          {gi === 2 && <ProductRow title="Today’s Offers" products={offers} href="/offers/" />}
        </div>
      ))}

      {/* Trust strip */}
      <section className="container-site mt-14">
        <div className="grid grid-cols-4 overflow-hidden rounded-2xl bg-brand-500 text-white">
          {[
            [<IconTruck key="t" className="h-8 w-8" />, 'Fast Local Delivery', '15–40 minutes across our service area'],
            [<IconTag key="g" className="h-8 w-8" />, 'Fair Prices', 'Honest pricing on daily essentials'],
            [<IconShield key="s" className="h-8 w-8" />, 'Quality Checked', 'Every item inspected before packing'],
            [<IconWallet key="w" className="h-8 w-8" />, 'COD & UPI', 'Pay cash on delivery or via UPI'],
          ].map(([icon, t, s], i) => (
            <div key={i} className="flex items-center gap-4 border-white/15 p-7 [&:not(:last-child)]:border-r">
              <span className="text-accent-300">{icon}</span>
              <span>
                <span className="block text-lg font-bold">{t}</span>
                <span className="text-sm text-white/75">{s}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
