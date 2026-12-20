// GET /api/catalog — public: products added from the admin, plus price/stock edits.
import type { Context } from '@netlify/functions';
import { catalogStore, json, type CustomProduct, type Overrides } from '../lib/shared.mts';

export default async (_req: Request, context: Context) => {
  const store = catalogStore(context);
  const [products, overrides] = await Promise.all([
    store.get('products', { type: 'json' }) as Promise<CustomProduct[] | null>,
    store.get('overrides', { type: 'json' }) as Promise<Overrides | null>,
  ]);
  return json({ products: products ?? [], overrides: overrides ?? {} });
};

export const config = { path: '/api/catalog' };
