'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Listing from '@/components/Listing';
import PageHeader from '@/components/PageHeader';
import { getCategory } from '@/lib/data';
import { useStore } from '@/lib/store';

function Results() {
  const params = useSearchParams();
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const cat = params.get('cat') ?? '';
  const { products } = useStore();
  const terms = q.split(/\s+/).filter(Boolean);
  const list = products.filter((p) => {
    const hay = `${p.name} ${p.brand} ${p.category} ${getCategory(p.category)?.name}`.toLowerCase();
    return (!cat || p.category === cat) && terms.every((t) => hay.includes(t));
  });
  const title = q ? `Results for “${params.get('q')}”` : cat ? getCategory(cat)?.name ?? 'All products' : 'All products';
  return (
    <>
      <PageHeader title={title} crumbs={[['Search']]} subtitle={`${list.length} products found`} />
      <Listing key={q + cat} products={list} emptyText="No products found. Try another word, or upload your list and we’ll find it for you." />
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container-site py-20 text-center text-ink/60">Loading…</div>}>
      <Results />
    </Suspense>
  );
}
