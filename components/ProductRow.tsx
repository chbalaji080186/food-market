'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Product } from '@/lib/data';
import ProductCard from './ProductCard';
import { IconArrowLeft, IconArrowRight } from './Icons';

export default function ProductRow({ title, products, href }: { title: string; products: Product[]; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="container-site mt-12">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="section-title">{title}</h2>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="mr-2 text-sm font-semibold text-brand-600 hover:underline">View all</Link>}
          <button onClick={() => scroll(-1)} className="rounded-full border border-black/10 bg-white p-2 hover:bg-brand-50" aria-label="Scroll left"><IconArrowLeft /></button>
          <button onClick={() => scroll(1)} className="rounded-full border border-black/10 bg-white p-2 hover:bg-brand-50" aria-label="Scroll right"><IconArrowRight /></button>
        </div>
      </div>
      <div ref={ref} className="snap-row">
        {products.map((p) => (
          <div key={p.id} className="w-[220px] shrink-0"><ProductCard product={p} /></div>
        ))}
      </div>
    </section>
  );
}
