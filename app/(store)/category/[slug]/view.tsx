'use client';

import Listing from '@/components/Listing';
import PageHeader from '@/components/PageHeader';
import { categoriesInGroup, getCategory } from '@/lib/data';
import { useStore } from '@/lib/store';

export default function CategoryView({ slug, groupName }: { slug: string; groupName: string }) {
  const { products } = useStore();
  const c = getCategory(slug)!;
  const list = products.filter((p) => p.category === slug);
  const related = categoriesInGroup(c.group).map((x) => ({ slug: x.slug, name: x.name, active: x.slug === slug }))
    .sort((a, b) => Number(b.active) - Number(a.active)); // current one first, so it is in view on phones
  return (
    <>
      <PageHeader title={c.name} crumbs={[[groupName, `/categories/#${c.group}`], [c.name]]} />
      <Listing products={list} showCategoryFilter={false} related={related} />
    </>
  );
}
