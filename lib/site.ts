// Store details — replace these sample values with your real business information.
export const SITE = {
  name: 'Food Market',
  tagline: 'Fresh groceries at your doorstep',
  address: '12 Market Road, Your City – 500001, India',
  phone: '+91 90000 00000',
  email: 'care@foodmarket.example',
  deliveryHours: '8:00 AM – 9:00 PM, all days',
  freeDeliveryAbove: 499,
  deliveryFee: 30,
  defaultEta: 30,
};

export type ServiceArea = { name: string; pincode: string; eta: number };

// Delivery zones (editable from Admin → Settings in the demo).
export const SERVICE_AREAS: ServiceArea[] = [
  { name: 'Market Road', pincode: '500001', eta: 15 },
  { name: 'Station Colony', pincode: '500002', eta: 20 },
  { name: 'Lake View Layout', pincode: '500003', eta: 25 },
  { name: 'Teachers Colony', pincode: '500004', eta: 25 },
  { name: 'Industrial Area', pincode: '500005', eta: 35 },
  { name: 'New Town', pincode: '500006', eta: 40 },
];

export const DELIVERY_SLOTS = [
  'Express (within 30 min)',
  'Today, 10:00 AM – 12:00 PM',
  'Today, 4:00 PM – 6:00 PM',
  'Today, 7:00 PM – 9:00 PM',
  'Tomorrow, 8:00 AM – 10:00 AM',
];
