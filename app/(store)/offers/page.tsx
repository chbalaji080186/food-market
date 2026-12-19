'use client';

import Listing from '@/components/Listing';
import PageHeader from '@/components/PageHeader';
import { discountPct } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function Offers() {
  const { products } = useStore();
  const list = products.filter((p) => discountPct(p) >= 10).sort((a, b) => discountPct(b) - discountPct(a));
  return (
    <>
      <PageHeader title="Today’s Offers" crumbs={[['Offers']]} subtitle="Products with 10% or more off MRP. Prices updated daily." />
      <Listing products={list} />
    </>
  );
}
