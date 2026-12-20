'use client';

// Page for products added from the admin panel (they are not pre-built like /product/[slug]/).
import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductView from '../product/[slug]/view';
import { useStore } from '@/lib/store';

function Item() {
  const id = useSearchParams().get('id') ?? '';
  const s = useStore();
  const p = s.productById(id);
  if (p) return <ProductView key={p.id} id={p.id} />;
  if (s.api === 'loading') return <div className="container-site py-24 text-center text-ink/60">Loading product…</div>;
  return (
    <div className="container-site py-24 text-center">
      <h1 className="text-3xl font-semibold">Product not found</h1>
      <p className="mt-2 text-ink/60">It may have been removed from the store.</p>
      <Link href="/" className="btn-primary mt-6">Back to shop</Link>
    </div>
  );
}

export default function ItemPage() {
  return <Suspense><Item /></Suspense>;
}
