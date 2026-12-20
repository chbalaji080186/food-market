// POST /admin/api/catalog — admin only (behind the /admin login, and checked again here).
// Body: { action: 'add', product, image } | { action: 'delete', id } | { action: 'overrides', overrides }
import type { Context } from '@netlify/functions';
import { catalogStore, isAdmin, json, type CustomProduct, type Overrides } from '../lib/shared.mts';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const CATEGORY = /^[a-z0-9-]{2,40}$/;
const text = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);

export default async (req: Request, context: Context) => {
  if (!isAdmin(req)) return json({ error: 'Login required' }, 401);
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
  const store = catalogStore(context);
  const list = ((await store.get('products', { type: 'json' })) as CustomProduct[] | null) ?? [];

  if (body.action === 'add') {
    const p = body.product ?? {};
    const name = text(p.name, 80), unit = text(p.unit, 30), category = text(p.category, 40);
    const mrp = Number(p.mrp), price = Number(p.price), stock = Math.max(0, Math.floor(Number(p.stock) || 0));
    if (!name || !unit || !CATEGORY.test(category)) return json({ error: 'Name, unit and category are required.' }, 400);
    if (!(mrp > 0) || !(price > 0) || price > mrp) return json({ error: 'Enter MRP and a selling price no higher than MRP.' }, 400);

    const m = /^data:(image\/(jpeg|png|webp));base64,(.+)$/.exec(String(body.image ?? ''));
    if (!m) return json({ error: 'Add a JPG, PNG or WebP photo.' }, 400);
    const bytes = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
    if (bytes.length > MAX_IMAGE_BYTES) return json({ error: 'Photo is too large (max 3 MB).' }, 400);

    const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    await store.set(`img/${id}`, bytes, { metadata: { contentType: m[1] } });
    const product: CustomProduct = {
      id, slug: `${slugify(name)}-${id}`, name, category, unit, mrp, price, stock,
      brand: text(p.brand, 40) || 'Food Market',
      description: text(p.description, 600) || `${name} (${unit}).`,
      image: `/api/image/${id}`, bestseller: !!p.bestseller, custom: true,
    };
    await store.setJSON('products', [...list, product]);
    return json({ ok: true, product });
  }

  if (body.action === 'delete') {
    const id = text(body.id, 40);
    if (!list.some((p) => p.id === id)) return json({ error: 'Product not found' }, 404);
    await store.setJSON('products', list.filter((p) => p.id !== id));
    await store.delete(`img/${id}`);
    return json({ ok: true });
  }

  if (body.action === 'overrides') {
    const clean: Overrides = {};
    for (const [id, o] of Object.entries((body.overrides ?? {}) as Overrides)) {
      if (!/^[a-z0-9]{2,40}$/i.test(id) || typeof o !== 'object' || !o) continue;
      clean[id] = {};
      if (Number(o.price) > 0) clean[id].price = Number(o.price);
      if (Number(o.stock) >= 0 && o.stock !== undefined) clean[id].stock = Math.floor(Number(o.stock));
      if (typeof o.bestseller === 'boolean') clean[id].bestseller = o.bestseller;
    }
    await store.setJSON('overrides', clean);
    return json({ ok: true });
  }

  return json({ error: 'Unknown action' }, 400);
};

export const config = { path: '/admin/api/catalog' };
