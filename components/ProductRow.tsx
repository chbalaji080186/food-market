'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Product } from '@/lib/data';
import ProductCard from './ProductCard';
import { IconArrowLeft, IconArrowRight } from './Icons';

export default function ProductRow({ title, products, href, links }: {
  title: string;
  products: Product[];
  href?: string;
  /** Categories inside this aisle, shown as links above the products. */
  links?: { name: string; href: string }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  if (!products.length) return null;
  const scroll = (dir: number) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const arrow = 'hidden h-11 w-11 items-center justify-center rounded-full border border-ink/15 hover:bg-mist sm:flex';
  return (
    <section className="container-site mt-12 sm:mt-16">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="section-title">{title}</h2>
        <div className="flex shrink-0 items-center gap-2">
          {href && <Link href={href} className="text-link flex min-h-11 items-center sm:mr-2" aria-label={`See all: ${title}`}>See all</Link>}
          <button onClick={() => scroll(-1)} className={arrow} aria-label={`Scroll ${title} back`}><IconArrowLeft /></button>
          <button onClick={() => scroll(1)} className={arrow} aria-label={`Scroll ${title} forward`}><IconArrowRight /></button>
        </div>
      </div>
      {links && (
        <ul className="snap-row bleed mb-5 !gap-2">
          {links.map((l) => <li key={l.href}><Link href={l.href} className="pill">{l.name}</Link></li>)}
        </ul>
      )}
      <div ref={ref} className="snap-row bleed">
        {products.map((p) => (
          <div key={p.id} className="w-[42vw] max-w-[176px] shrink-0 sm:w-[188px] sm:max-w-none"><ProductCard product={p} /></div>
        ))}
      </div>
    </section>
  );
}
