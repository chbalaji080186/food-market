// Runs once a day on the live site and removes used-up sign-in codes, limits and old sessions.
import type { Context } from '@netlify/functions';
import { cleanUp } from '../lib/auth.mts';
import { catalogStore } from '../lib/shared.mts';

export default async (_req: Request, context: Context) => {
  console.log(`Removed ${await cleanUp(catalogStore(context))} expired sign-in records`);
};

export const config = { schedule: '@daily' };
