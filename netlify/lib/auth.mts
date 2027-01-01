// Customer accounts: one-time email codes, sessions and account data, all kept in Netlify Blobs.
//   auth/codes/:challenge     a sent code (hashed), valid for 10 minutes and 5 tries
//   auth/limits/:kind/:hash   how many codes an email address or connection asked for
//   auth/sessions/:hash       a signed-in browser (only a hash of its cookie is kept)
//   auth/users/:hash          the account, found by a hash of the email address
//   auth/orders/:userId/:id   which orders belong to the account
import type { catalogStore, Address, StoredOrder } from './shared.mts';

type Store = ReturnType<typeof catalogStore>;
export type StoredUser = { id: string; email: string; name: string; phone: string; createdAt: string; lastSignIn: string; addresses: Address[]; wishlist: string[] };
type Code = { email: string; salt: string; hash: string; tries: number; expires: number };
type Session = { userKey: string; userId: string; expires: number };
type Limit = { count: number; expires: number };
export type Account = { user: StoredUser; userKey: string; sessionKey: string; session: Session };

const MIN = 60_000, DAY = 24 * 60 * MIN;
export const CODE_MINUTES = 10;
const MAX_TRIES = 5;
const SESSION_DAYS = 30;
const COOKIE = '__Host-svs_session'; // "__Host-" makes browsers insist on HTTPS and on this exact site

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const randomHex = (bytes: number) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
const sha256 = async (s: string) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
const userKeyOf = async (email: string) => `auth/users/${await sha256(email)}`;

/** A lower-case address, or '' when it is not one usable address. */
export function cleanEmail(v: unknown) {
  const e = String(v ?? '').trim().toLowerCase();
  return e.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) ? e : '';
}

/** Read, change and save one record. If someone else saved it meanwhile, start again from their version. */
async function update<T>(store: Store, key: string, change: (cur: T | null) => T | null): Promise<T | null> {
  for (let i = 0; i < 8; i++) {
    const cur = await store.getWithMetadata(key, { type: 'json' });
    const next = change((cur?.data as T | undefined) ?? null);
    if (next === null) return null;
    // Without an etag the write would be unconditional, and two requests could undo each other's change.
    if (cur && !cur.etag) throw new Error('Storage returned no version for this record');
    const { modified } = await store.setJSON(key, next, cur ? { onlyIfMatch: cur.etag! } : { onlyIfNew: true });
    if (modified) return next;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 80));
  }
  throw new Error('Too many changes at once');
}

/** Count one more request. False when the limit for this period is already used up. */
export async function allow(store: Store, kind: string, who: string, max: number, minutes: number) {
  const now = Date.now();
  const saved = await update<Limit>(store, `auth/limits/${kind}/${await sha256(who)}`, (c) => {
    if (!c || c.expires < now) return { count: 1, expires: now + minutes * MIN };
    return c.count >= max ? null : { ...c, count: c.count + 1 };
  });
  return saved !== null;
}

export async function createCode(store: Store, email: string) {
  // Values above the last full million are skipped, so every code is equally likely.
  let n: number;
  do { n = crypto.getRandomValues(new Uint32Array(1))[0]; } while (n >= 4_294_000_000);
  const code = String(n % 1_000_000).padStart(6, '0');
  const challenge = randomHex(16), salt = randomHex(16);
  const record: Code = { email, salt, hash: await sha256(salt + code), tries: 0, expires: Date.now() + CODE_MINUTES * MIN };
  await store.setJSON(`auth/codes/${challenge}`, record);
  return { challenge, code };
}
export const dropCode = (store: Store, challenge: string) => store.delete(`auth/codes/${challenge}`);

/** The email address the code was sent to, or why the code was refused. */
export async function checkCode(store: Store, challenge: string, code: string): Promise<{ email: string } | { error: 'wrong' | 'expired' }> {
  if (!/^[0-9a-f]{32}$/.test(challenge)) return { error: 'expired' };
  // The try is counted before the code is compared, so parallel guesses can't get extra tries.
  const c = await update<Code>(store, `auth/codes/${challenge}`, (cur) =>
    !cur || cur.expires < Date.now() || cur.tries >= MAX_TRIES ? null : { ...cur, tries: cur.tries + 1 });
  if (!c) return { error: 'expired' };
  if (!/^\d{6}$/.test(code) || (await sha256(c.salt + code)) !== c.hash) return { error: c.tries >= MAX_TRIES ? 'expired' : 'wrong' };
  // Works once: whoever marks it used first gets in.
  const used = await update<Code>(store, `auth/codes/${challenge}`, (cur) => (!cur || cur.expires === 0 ? null : { ...cur, expires: 0 }));
  if (!used) return { error: 'expired' };
  await dropCode(store, challenge);
  return { email: c.email };
}

// ---- Sessions ----

const cookie = (value: string, seconds: number) => `${COOKIE}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;
export const clearCookie = cookie('', 0);

export async function signIn(store: Store, email: string) {
  const userKey = await userKeyOf(email);
  const now = new Date().toISOString();
  const user = await update<StoredUser>(store, userKey, (cur) =>
    cur ? { ...cur, lastSignIn: now } : { id: randomHex(12), email, name: '', phone: '', createdAt: now, lastSignIn: now, addresses: [], wishlist: [] });
  const token = randomHex(32);
  const session: Session = { userKey, userId: user!.id, expires: Date.now() + SESSION_DAYS * DAY };
  await store.setJSON(`auth/sessions/${await sha256(token)}`, session);
  return { user: user!, setCookie: cookie(token, SESSION_DAYS * 86400) };
}

const tokenOf = (req: Request) => new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`).exec(req.headers.get('cookie') ?? '')?.[1];

/** The account this browser is signed in to, or null. */
export async function currentAccount(req: Request, store: Store): Promise<Account | null> {
  const token = tokenOf(req);
  if (!token) return null;
  const sessionKey = `auth/sessions/${await sha256(token)}`;
  const session = (await store.get(sessionKey, { type: 'json' })) as Session | null;
  if (!session || session.expires < Date.now()) return null;
  const user = (await store.get(session.userKey, { type: 'json' })) as StoredUser | null;
  // A deleted account has a different id if the same email signs up again, so its old sessions stay dead.
  return user && user.id === session.userId ? { user, userKey: session.userKey, sessionKey, session } : null;
}

/** Keep regular customers signed in: halfway through, the 30 days start again. */
export async function renew(req: Request, store: Store, a: Account) {
  if (a.session.expires - Date.now() > (SESSION_DAYS / 2) * DAY) return undefined;
  await store.setJSON(a.sessionKey, { ...a.session, expires: Date.now() + SESSION_DAYS * DAY });
  return cookie(tokenOf(req)!, SESSION_DAYS * 86400);
}

export const signOut = (store: Store, a: Account) => store.delete(a.sessionKey);

export const updateUser = (store: Store, a: Account, change: (u: StoredUser) => StoredUser) =>
  update<StoredUser>(store, a.userKey, (cur) => (cur && cur.id === a.user.id ? change(cur) : null));

// ---- Orders ----

export const linkOrder = (store: Store, userId: string, orderId: string) => store.set(`auth/orders/${userId}/${orderId}`, '1');

async function orderIds(store: Store, userId: string) {
  const { blobs } = await store.list({ prefix: `auth/orders/${userId}/` });
  return blobs.map((b) => b.key.split('/').pop()!);
}

/** The account's newest 50 orders. Each keeps its private token, which its owner needs to cancel it. */
export async function ordersOf(store: Store, userId: string) {
  const ids = (await orderIds(store, userId)).sort().reverse().slice(0, 50); // ids start with the time they were placed
  const orders = (await Promise.all(ids.map((id) => store.get(`orders/${id}`, { type: 'json' })))) as (StoredOrder | null)[];
  return orders
    .filter((o): o is StoredOrder => o?.account === userId)
    .map(({ account: _a, ...o }) => o)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Add a guest order to an account. The caller must hold the order's private token, and nobody else may own it. */
export async function claimOrder(store: Store, userId: string, id: string, token: string) {
  if (!/^FM[A-Z0-9]+$/.test(id) || !token) return;
  const o = await update<StoredOrder>(store, `orders/${id}`, (cur) => (cur && cur.token === token && !cur.account ? { ...cur, account: userId } : null));
  if (o) await linkOrder(store, userId, id);
}

/** Delete the account. Orders stay with the shop (tax records) but no longer point to an account. */
export async function deleteUser(store: Store, a: Account) {
  for (const id of await orderIds(store, a.user.id)) {
    await update<StoredOrder>(store, `orders/${id}`, (cur) => {
      if (!cur || cur.account !== a.user.id) return null;
      const { account: _a, ...rest } = cur;
      return rest;
    });
    await store.delete(`auth/orders/${a.user.id}/${id}`);
  }
  await store.delete(a.userKey);
  await store.delete(a.sessionKey);
}

/** Remove codes, limits and sessions that have run out. */
export async function cleanUp(store: Store) {
  let removed = 0;
  for (const prefix of ['auth/codes/', 'auth/limits/', 'auth/sessions/']) {
    const { blobs } = await store.list({ prefix });
    for (const { key } of blobs) {
      const r = (await store.get(key, { type: 'json' })) as { expires: number } | null;
      if (r && r.expires < Date.now()) { await store.delete(key); removed++; }
    }
  }
  return removed;
}
