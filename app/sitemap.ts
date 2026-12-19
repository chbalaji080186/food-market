import type { MetadataRoute } from 'next';
import { CATEGORIES, PRODUCTS } from '@/lib/data';

export const dynamic = 'force-static';
const BASE = 'https://www.yourdomain.com'; // ← replace with your domain

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', 'categories', 'offers', 'upload-list', 'about', 'help', 'contact', 'privacy', 'terms', 'refund-policy'];
  return [
    ...pages.map((p) => ({ url: `${BASE}/${p}${p ? '/' : ''}`, changeFrequency: 'weekly' as const })),
    ...CATEGORIES.map((c) => ({ url: `${BASE}/category/${c.slug}/`, changeFrequency: 'daily' as const })),
    ...PRODUCTS.map((p) => ({ url: `${BASE}/product/${p.slug}/`, changeFrequency: 'daily' as const })),
  ];
}
