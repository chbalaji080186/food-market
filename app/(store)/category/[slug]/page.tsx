import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCategory, getGroup } from '@/lib/data';
import CategoryView from './view';

export const dynamicParams = false;
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = getCategory(params.slug);
  return { title: c ? `Buy ${c.name} Online` : 'Category', description: c ? `Shop ${c.name} at Food Market with fast local delivery.` : undefined };
}

export default function Page({ params }: { params: { slug: string } }) {
  const c = getCategory(params.slug);
  if (!c) notFound();
  return <CategoryView slug={c.slug} groupName={getGroup(c.group)!.name} />;
}
