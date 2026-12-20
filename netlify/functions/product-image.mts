// GET /api/image/:id — serves a product photo uploaded from the admin.
import type { Context } from '@netlify/functions';
import { catalogStore } from '../lib/shared.mts';

export default async (_req: Request, context: Context) => {
  const id = context.params?.id ?? '';
  if (!/^[a-z0-9-]+$/i.test(id)) return new Response('Not found', { status: 404 });
  const entry = await catalogStore(context).getWithMetadata(`img/${id}`, { type: 'arrayBuffer' });
  if (!entry) return new Response('Not found', { status: 404 });
  return new Response(entry.data, {
    headers: {
      'content-type': String(entry.metadata?.contentType ?? 'image/jpeg'),
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
};

export const config = { path: '/api/image/:id' };
