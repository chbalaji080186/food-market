import PageHeader from '@/components/PageHeader';
import { PRODUCTS } from '@/lib/data';
import { BANNER_PHOTOS, PHOTOS, photoUrl } from '@/lib/images';

export const metadata = { title: 'Photo credits' };

export default function Credits() {
  const rows = [
    ...PRODUCTS.map((p) => ({ id: p.id, name: p.name, ph: PHOTOS[p.id] })).filter((r) => r.ph),
    { id: 'banner-list', name: 'Grocery list banner', ph: BANNER_PHOTOS.groceryList },
    { id: 'banner-snacks', name: 'Snacks banner', ph: BANNER_PHOTOS.snacks },
    { id: 'banner-household', name: 'Household banner', ph: BANNER_PHOTOS.household },
  ];
  return (
    <>
      <PageHeader title="Photo credits" crumbs={[['Photo credits']]} subtitle="Product and banner photos are from Unsplash, used under the Unsplash License. Thank you to these photographers." />
      <div className="container-site mt-8">
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ id, name, ph }) => (
            <div key={id} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(ph.src, 96)} alt="" loading="lazy" width={48} height={48} className="h-12 w-12 shrink-0 rounded-lg bg-mist object-cover" />
              <span>
                <b>{name}</b> — photo by{' '}
                <a href={ph.byUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline">{ph.by}</a> on Unsplash
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-ink/75">Photos are illustrative; actual products may differ. Photos of products added by the store are owned by the store.</p>
      </div>
    </>
  );
}
