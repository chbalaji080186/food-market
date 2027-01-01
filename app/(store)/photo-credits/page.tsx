import PageHeader from '@/components/PageHeader';
import { PRODUCTS } from '@/lib/data';
import { PHOTOS, photoUrl } from '@/lib/images';

export const metadata = { title: 'Photo credits' };

export default function Credits() {
  const rows = PRODUCTS.map((p) => ({ p, ph: PHOTOS[p.id] })).filter((r) => r.ph);
  return (
    <>
      <PageHeader title="Photo credits" crumbs={[['Photo credits']]} subtitle="Product photos are from Unsplash, used under the Unsplash License. Thank you to these photographers." />
      <div className="container-site mt-8">
        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ p, ph }) => (
            <div key={p.id} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(ph.src, 96)} alt="" loading="lazy" width={48} height={48} className="h-12 w-12 shrink-0 rounded-lg bg-mist object-cover" />
              <span>
                <b>{p.name}</b> — photo by{' '}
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
