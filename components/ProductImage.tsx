import type { Product } from '@/lib/data';
import PackArt from './PackArt';

/** Product photo, or the illustrated pack when a product has no photo. */
export default function ProductImage({
  product,
  className = '',
  size = 600,
}: {
  product: Pick<Product, 'name' | 'brand' | 'shape' | 'color' | 'image'>;
  className?: string;
  size?: number;
}) {
  if (!product.image) return <PackArt shape={product.shape} color={product.color} name={product.name} brand={product.brand} className={className} />;
  const src = product.image.includes('images.unsplash.com') ? product.image.replace(/w=\d+&h=\d+/, `w=${size}&h=${size}`) : product.image;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={product.name} width={size} height={size} loading="lazy" decoding="async" className={`rounded-xl bg-mist object-cover ${className}`} />
  );
}

/** Category tile: a product photo from the category, or the illustration. */
export function CategoryImage({ c, image, className = '' }: { c: { name: string; shape: Product['shape']; color: string }; image?: string; className?: string }) {
  return <ProductImage product={{ name: c.name, brand: 'SVS Mart', shape: c.shape, color: c.color, image }} size={300} className={className} />;
}
