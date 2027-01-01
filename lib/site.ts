// Store and business details shown across the site (footer, contact page, policies).
export const SITE = {
  name: 'SVS Mart',
  tagline: 'Shop Smart… Live Better…',
  /** Registered trade name of the business that runs the store. */
  legalName: 'HIMA CREAM',
  gstin: '37AUKPN4095J2ZZ',
  fssai: '10120009000588',
  address: 'D.No. 25-12-183, Revenue Colony, A.K. Nagar, Dargamitta, SPSR Nellore District, Nellore – 524004, Andhra Pradesh',
  phone: '+91 93468 27241',
  phoneHref: '+919346827241',
  email: 'himacream0861@gmail.com',
  /** Sender of sign-in codes. Its domain must be verified at resend.com. */
  signInFrom: 'SVS Mart <login@mail.balajich.com>',
  deliveryHours: '8:00 AM – 9:00 PM, all days',
  freeDeliveryAbove: 499,
  deliveryFee: 30,
  defaultEta: 30,
};

export type ServiceArea = { name: string; pincode: string; eta: number };

// Delivery zones (editable from Admin → Settings in the demo).
// Default delivery areas around the store (A.K. Nagar, Nellore – 524004).
// Delivery times are estimates; change them anytime in Admin → Delivery & Banners.
export const SERVICE_AREAS: ServiceArea[] = [
  { name: 'A.K. Nagar (Andhrakesari Nagar)', pincode: '524004', eta: 15 },
  { name: 'Vedayapalem', pincode: '524004', eta: 20 },
  { name: 'Vengalarao Nagar', pincode: '524004', eta: 20 },
  { name: 'Dargamitta', pincode: '524003', eta: 20 },
  { name: 'Bhaktavatsala Nagar', pincode: '524003', eta: 25 },
  { name: 'Nellore Bazar', pincode: '524001', eta: 25 },
  { name: 'Trunk Road', pincode: '524001', eta: 25 },
  { name: 'Stonehousepet', pincode: '524002', eta: 30 },
  { name: 'Lakshmipuram', pincode: '524002', eta: 30 },
  { name: 'Balaji Nagar', pincode: '524002', eta: 30 },
];

// Delivery times customers can book. `opens`/`closes` are minutes after midnight, India time, between which
// a slot can be ordered: a time window closes when it starts, and Express runs only during delivery hours.
const SLOTS: { label: string; opens?: number; closes?: number }[] = [
  { label: 'Express (within 30 min)', opens: 8 * 60, closes: 20 * 60 + 30 },
  { label: 'Today, 10:00 AM – 12:00 PM', closes: 10 * 60 },
  { label: 'Today, 4:00 PM – 6:00 PM', closes: 16 * 60 },
  { label: 'Today, 7:00 PM – 9:00 PM', closes: 19 * 60 },
  { label: 'Tomorrow, 8:00 AM – 10:00 AM' },
];

/** Delivery times that can still be booked. Uses India time, whatever the customer's or server's clock zone. */
export function openSlots(now = new Date()): string[] {
  const ist = new Date(now.getTime() + 330 * 60_000);
  const min = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return SLOTS.filter((s) => min >= (s.opens ?? 0) && min < (s.closes ?? 24 * 60)).map((s) => s.label);
}

export const isServiced = (areas: ServiceArea[], pincode: string) => areas.some((a) => a.pincode === pincode);
/** Shown when a pincode is outside the delivery areas. */
export const notServiced = (areas: ServiceArea[]) =>
  `Sorry, we don’t deliver to this pincode yet. We deliver to ${[...new Set(areas.map((a) => a.pincode))].sort().join(', ')}.`;
