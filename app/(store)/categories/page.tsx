import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CategoryImage } from '@/components/ProductImage';
import { GROUPS, PRODUCTS, categoriesInGroup, categoryImage } from '@/lib/data';

export const metadata = { title: 'All Categories' };

const itemCount = (slug: string) => {
  const n = PRODUCTS.filter((p) => p.category === slug).length;
  return `${n} ${n === 1 ? 'product' : 'products'}`;
};

export default function Categories() {
  return (
    <>
      <PageHeader title="All categories" crumbs={[['Categories']]} />
      <div className="container-site">
        {GROUPS.map((g) => (
          <section key={g.slug} id={g.slug} className="mt-10 scroll-mt-36 sm:mt-12">
            <h2 className="section-title mb-4">{g.name}</h2>
            <div className="grid grid-cols-3 gap-x-4 gap-y-5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {categoriesInGroup(g.slug).map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}/`} className="group block">
                  <CategoryImage c={c} image={categoryImage(c.slug)} className="aspect-square w-full" />
                  <span className="mt-2 block leading-tight">
                    <span className="block font-semibold group-hover:text-brand-600">{c.name}</span>
                    <span className="text-[15px] text-ink/70">{itemCount(c.slug)}</span>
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
