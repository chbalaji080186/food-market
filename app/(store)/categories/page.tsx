import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CategoryImage } from '@/components/ProductImage';
import { GROUPS, PRODUCTS, categoriesInGroup, categoryImage } from '@/lib/data';

export const metadata = { title: 'All Categories' };

export default function Categories() {
  return (
    <>
      <PageHeader title="All Categories" crumbs={[['Categories']]} subtitle="Everything your kitchen and home needs, in one place." />
      <div className="container-site">
        {GROUPS.map((g) => (
          <section key={g.slug} id={g.slug} className="mt-10 scroll-mt-40">
            <h2 className="section-title mb-4">{g.name}</h2>
            <div className="grid grid-cols-4 gap-5">
              {categoriesInGroup(g.slug).map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}/`} className="card group flex items-center gap-4 p-4 hover:shadow-lg">
                  <CategoryImage c={c} image={categoryImage(c.slug)} className="h-20 w-20 shrink-0" />
                  <span>
                    <span className="block font-semibold group-hover:text-brand-600">{c.name}</span>
                    <span className="text-sm text-ink/55">{PRODUCTS.filter((p) => p.category === c.slug).length} products</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
