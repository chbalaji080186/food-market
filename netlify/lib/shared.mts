import { getStore } from '@netlify/blobs';
import type { Context } from '@netlify/functions';

/** Production and previews use separate stores, so testing on a preview never touches live data. */
export function catalogStore(context: Context) {
  const name = context.deploy?.context === 'production' ? 'catalog' : 'catalog-preview';
  return getStore({ name, consistency: 'strong' });
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

function safeEqual(a: string, b: string) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Same username/password check as the /admin edge function (defence in depth). */
export function isAdmin(req: Request) {
  const user = Netlify.env.get('ADMIN_USER'), pass = Netlify.env.get('ADMIN_PASSWORD');
  const h = req.headers.get('authorization') ?? '';
  if (!user || !pass || !h.startsWith('Basic ')) return false;
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(h.slice(6)), (c) => c.charCodeAt(0)));
    const i = decoded.indexOf(':');
    return i > -1 && safeEqual(decoded.slice(0, i), user) && safeEqual(decoded.slice(i + 1), pass);
  } catch {
    return false;
  }
}

export type CustomProduct = {
  id: string; slug: string; name: string; category: string; brand: string; unit: string;
  mrp: number; price: number; stock: number; description: string; image: string; bestseller: boolean; custom: true;
};
export type Overrides = Record<string, { price?: number; stock?: number; bestseller?: boolean }>;
