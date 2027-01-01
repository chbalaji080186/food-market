// Keeps each customer's data apart when several people use the same browser.
// The signed-in customer's data is "active"; everyone else's is parked under their own key.
// This separates customers, but it is not security: real protection needs verified sign-in on the server.

type Keyed = { phone: string; email?: string };
export type Personal<O, A> = { cart: Record<string, number>; wishlist: string[]; orders: O[]; addresses: A[] };
type Session<U, O, A> = Personal<O, A> & { user: U | null; parked: Record<string, Personal<O, A>> };

const GUEST = 'guest';
const keyOf = (u: Keyed | null) => (!u ? GUEST : u.phone ? `phone:${u.phone}` : `email:${(u.email ?? '').trim().toLowerCase()}`);
const empty = <O, A>(): Personal<O, A> => ({ cart: {}, wishlist: [], orders: [], addresses: [] });
const active = <O, A>(s: Personal<O, A>): Personal<O, A> => ({ cart: s.cart, wishlist: s.wishlist, orders: s.orders, addresses: s.addresses });

/**
 * Sign in. A guest's cart and wishlist come along, as do guest orders and addresses with the same mobile number.
 * Any other guest orders stay with the guest, because they may belong to someone else.
 */
export function signIn<U extends Keyed, O extends { address: { phone: string } }, A extends { phone: string }, S extends Session<U, O, A>>(s: S, user: U): S {
  const key = keyOf(user);
  if (keyOf(s.user) === key) return { ...s, user };
  const parked: Record<string, Personal<O, A>> = { ...s.parked, [keyOf(s.user)]: active<O, A>(s) };
  const guest = parked[GUEST] ?? empty<O, A>();
  const own = parked[key] ?? empty<O, A>();
  delete parked[key];
  const mine = (phone: string) => !!user.phone && phone === user.phone;
  parked[GUEST] = {
    ...empty<O, A>(),
    orders: guest.orders.filter((o) => !mine(o.address.phone)),
    addresses: guest.addresses.filter((a) => !mine(a.phone)),
  };
  return {
    ...s,
    user,
    parked,
    cart: { ...own.cart, ...guest.cart },
    wishlist: [...new Set([...own.wishlist, ...guest.wishlist])],
    orders: [...guest.orders.filter((o) => mine(o.address.phone)), ...own.orders],
    addresses: [...own.addresses, ...guest.addresses.filter((a) => mine(a.phone))],
  };
}

/** Sign out: park this customer's data and go back to the guest's. */
export function signOut<U extends Keyed, O, A, S extends Session<U, O, A>>(s: S): S {
  if (!s.user) return s;
  const parked = { ...s.parked, [keyOf(s.user)]: active<O, A>(s) };
  const guest = parked[GUEST] ?? empty<O, A>();
  delete parked[GUEST];
  return { ...s, ...guest, user: null, parked };
}

/** Delete only the current customer's data, leaving other customers on this browser alone. */
export function forget<U extends Keyed, O, A, S extends Session<U, O, A>>(s: S): S {
  const parked = { ...s.parked };
  const guest = (s.user && parked[GUEST]) || empty<O, A>();
  delete parked[GUEST];
  return { ...s, ...guest, user: null, parked };
}
