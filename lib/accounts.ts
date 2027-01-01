// What this browser shows when a customer signs in or out. The server checks who they are and keeps their data
// (netlify/lib/auth.mts). Signing out removes that data from the browser; only the cart waits for them here.

type Keyed = { id?: string; phone: string; email?: string };
export type Personal<O, A> = { cart: Record<string, number>; wishlist: string[]; orders: O[]; addresses: A[] };
type Session<U, O, A> = Personal<O, A> & { user: U | null; parked: Record<string, Personal<O, A>> };
type HasId = { id: string };
type OrderLike = HasId & { token?: string; address: { phone: string } };
type AddressLike = HasId & { phone: string };

const GUEST = 'guest';
const keyOf = (u: Keyed) => `id:${u.id}`;
const empty = <O, A>(): Personal<O, A> => ({ cart: {}, wishlist: [], orders: [], addresses: [] });
const active = <O, A>(s: Personal<O, A>): Personal<O, A> => ({ cart: s.cart, wishlist: s.wishlist, orders: s.orders, addresses: s.addresses });
const guestOf = <U, O, A>(s: Session<U, O, A>) => (s.user ? s.parked[GUEST] ?? empty<O, A>() : active<O, A>(s));
const add = <T extends HasId>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];

/**
 * What a guest did here that belongs to this customer: the wishlist, and orders and addresses with their mobile
 * number. Other guest orders stay with the guest, because they may belong to someone else.
 */
export function claimable<U, O extends OrderLike, A extends AddressLike>(s: Session<U, O, A>, user: Keyed) {
  const g = guestOf(s);
  return {
    orders: g.orders.filter((o) => !!user.phone && !!o.token && o.address.phone === user.phone),
    addresses: g.addresses.filter((a) => !!user.phone && a.phone === user.phone),
    wishlist: g.wishlist,
  };
}

/** Show the account the server returned. `merged` means the server has taken over the claimable guest data. */
export function signIn<U extends Keyed, O extends OrderLike, A extends AddressLike, S extends Session<U, O, A>>(
  s: S, account: { user: U } & Omit<Personal<O, A>, 'cart'>, merged: boolean,
): S {
  const { user, orders, addresses, wishlist } = account;
  const same = s.user?.id === user.id;
  const parked = { ...(same || !s.user ? s : signOut<U, O, A, S>(s)).parked };
  const guest = guestOf<U, O, A>(s);
  const mine = merged ? claimable<U, O, A>(s, user) : { orders: [] as O[], addresses: [] as A[], wishlist: [] as string[] };
  const cart = same ? s.cart : { ...parked[keyOf(user)]?.cart, ...guest.cart };
  delete parked[keyOf(user)];
  parked[GUEST] = {
    cart: {},
    wishlist: guest.wishlist.filter((w) => !mine.wishlist.includes(w)),
    orders: guest.orders.filter((o) => !mine.orders.includes(o)),
    addresses: guest.addresses.filter((a) => !mine.addresses.includes(a)),
  };
  return { ...s, user, parked, cart, orders, addresses, wishlist };
}

/** Sign out and go back to the guest's data. `keepCart` is for a sign-in that ended by itself while shopping. */
export function signOut<U extends Keyed, O, A, S extends Session<U, O, A>>(s: S, keepCart = false): S {
  if (!s.user) return s;
  const parked = { ...s.parked };
  const guest = parked[GUEST] ?? empty<O, A>();
  delete parked[GUEST];
  if (!keepCart && Object.keys(s.cart).length) parked[keyOf(s.user)] = { ...empty<O, A>(), cart: s.cart };
  return { ...s, ...guest, cart: keepCart ? { ...guest.cart, ...s.cart } : guest.cart, user: null, parked };
}

/** Versions before 2.1.0 had a demo sign-in that proved nothing. What it shows on this browser becomes the guest's. */
export function dropDemoUser<U extends Keyed, O extends HasId, A extends HasId, S extends Session<U, O, A>>(s: S): S {
  if (!s.user || s.user.id) return s;
  const parked = { ...s.parked };
  const guest = parked[GUEST] ?? empty<O, A>();
  delete parked[GUEST];
  return {
    ...s, user: null, parked,
    cart: { ...guest.cart, ...s.cart },
    wishlist: [...new Set([...s.wishlist, ...guest.wishlist])],
    orders: add(s.orders, guest.orders),
    addresses: add(s.addresses, guest.addresses),
  };
}
