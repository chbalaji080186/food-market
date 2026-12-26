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

export const DELIVERY_SLOTS = [
  'Express (within 30 min)',
  'Today, 10:00 AM – 12:00 PM',
  'Today, 4:00 PM – 6:00 PM',
  'Today, 7:00 PM – 9:00 PM',
  'Tomorrow, 8:00 AM – 10:00 AM',
];
