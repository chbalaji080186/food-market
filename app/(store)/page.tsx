'use client';

import Link from 'next/link';
import HomeBanners, { AisleBanner } from '@/components/HomeBanners';
import { BANNER_PHOTOS } from '@/lib/images';
import ProductRow from '@/components/ProductRow';
import { CategoryImage } from '@/components/ProductImage';
import { CATEGORIES, GROUPS, categoriesInGroup, categoryImage, discountPct, getCategory, rupees } from '@/lib/data';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';

// The categories people reach for most weeks. All the others are one tap away in "All categories".
const QUICK = ['vegetables', 'fruits', 'dairy', 'rice-atta', 'dals-pulses', 'oils-ghee', 'spices-masalas', 'bread-eggs', 'chips-namkeen', 'tea-coffee', 'detergents', 'soaps'];

export default function Home() {
  const { products, settings } = useStore();
  const best = products.filter((p) => p.bestseller);
  const offers = [...products].filter((p) => discountPct(p) > 0).sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 12);

  return (
    <>
      <HomeBanners />

      <section className="container-site mt-10 sm:mt-12">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="section-title">Shop by category</h2>
          <Link href="/categories/" className="text-link flex min-h-11 items-center">All {CATEGORIES.length}</Link>
        </div>
        <ul className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-6 sm:gap-x-4 xl:grid-cols-12">
          {QUICK.map((slug) => getCategory(slug)!).map((c) => (
            <li key={c.slug}>
              <Link href={`/category/${c.slug}/`} className="group block text-center">
                <CategoryImage c={c} image={categoryImage(c.slug)} className="aspect-square w-full" />
                <span className="mt-1.5 block text-[15px] font-medium leading-tight group-hover:text-brand-600">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ProductRow title="Best sellers" products={best} href="/search/?q=" />
      <ProductRow title="Today’s offers" products={offers} href="/offers/" />

      {/* One aisle per department: its categories, then its products */}
      {GROUPS.map((g) => {
        const cats = categoriesInGroup(g.slug);
        const slugs = cats.map((c) => c.slug);
        return (
          <div key={g.slug}>
            {g.slug === 'snacks-drinks' && (
              <AisleBanner image={BANNER_PHOTOS.snacks.src} tint="#fee673" title="Snacks and cold drinks" text="Chips, namkeen, cookies and chocolates for movie nights and surprise guests." href="/categories/#snacks-drinks" cta="Shop snacks" />
            )}
            {g.slug === 'household' && (
              <AisleBanner image={BANNER_PHOTOS.household.src} blend tint="#bfeee6" title="Stock up for the month" text="Detergents, dishwash, cleaners and personal care in one order." href="/categories/#household" cta="Shop household" />
            )}
            <ProductRow
              title={g.name}
              href={`/categories/#${g.slug}`}
              links={cats.map((c) => ({ name: c.name, href: `/category/${c.slug}/` }))}
              products={products.filter((p) => slugs.includes(p.category)).sort((a, b) => Number(b.bestseller) - Number(a.bestseller))}
            />
          </div>
        );
      })}

      <section className="container-site mt-14 sm:mt-20">
        <h2 className="section-title">How delivery works</h2>
        <dl className="mt-4 grid gap-x-10 gap-y-5 border-t border-ink/15 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['When', `${SITE.deliveryHours}. Most areas in 15–40 minutes.`],
            ['Delivery charge', `${rupees(settings.deliveryFee)}, or free above ${rupees(settings.freeDeliveryAbove)}.`],
            ['Payment', 'Cash or UPI QR on delivery.'],
            ['Quality', 'Every item is checked before packing. We replace produce you are not happy with.'],
          ].map(([t, d]) => (
            <div key={t}>
              <dt className="font-bold">{t}</dt>
              <dd className="mt-0.5 max-w-[34ch] text-ink/80">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
