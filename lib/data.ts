import { PHOTOS, photoUrl } from './images';

export type Shape =
  | 'sack' | 'pouch' | 'bottle' | 'box' | 'jar' | 'produce'
  | 'carton' | 'loaf' | 'packet' | 'bar' | 'tube';

export type SubCategory = { slug: string; name: string; shape: Shape; color: string; group: string };
export type Group = { slug: string; name: string; blurb: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  unit: string;
  mrp: number;
  price: number;
  color: string;
  shape: Shape;
  bestseller: boolean;
  stock: number;
  description: string;
  /** Photo URL. Missing → an illustrated pack is drawn instead. */
  image?: string;
  /** Added from the admin panel (stored in Netlify Blobs). */
  custom?: boolean;
};

export const GROUPS: Group[] = [
  { slug: 'grocery-kitchen', name: 'Grocery & Kitchen', blurb: 'Staples for every meal' },
  { slug: 'dairy-breakfast', name: 'Dairy & Breakfast', blurb: 'Start the day right' },
  { slug: 'snacks-drinks', name: 'Snacks & Drinks', blurb: 'Munchies and refreshments' },
  { slug: 'household', name: 'Household Essentials', blurb: 'Keep your home sparkling' },
  { slug: 'personal-care', name: 'Personal Care', blurb: 'Everyday self-care' },
];

const S = (group: string, slug: string, name: string, shape: Shape, color: string): SubCategory =>
  ({ group, slug, name, shape, color });

export const CATEGORIES: SubCategory[] = [
  S('grocery-kitchen', 'rice-atta', 'Rice & Atta', 'sack', '#c9a25b'),
  S('grocery-kitchen', 'dals-pulses', 'Dals & Pulses', 'pouch', '#e0a53a'),
  S('grocery-kitchen', 'oils-ghee', 'Oils & Ghee', 'bottle', '#e8b923'),
  S('grocery-kitchen', 'spices-masalas', 'Spices & Masalas', 'box', '#c8452c'),
  S('grocery-kitchen', 'salt-sugar', 'Salt, Sugar & Jaggery', 'pouch', '#5b8fd1'),
  S('grocery-kitchen', 'dry-fruits', 'Dry Fruits & Nuts', 'jar', '#a0673a'),
  S('grocery-kitchen', 'vegetables', 'Fresh Vegetables', 'produce', '#3e9a4f'),
  S('grocery-kitchen', 'fruits', 'Fresh Fruits', 'produce', '#e0533c'),
  S('dairy-breakfast', 'dairy', 'Milk, Curd & Paneer', 'carton', '#3b7dd8'),
  S('dairy-breakfast', 'bread-eggs', 'Bread & Eggs', 'loaf', '#c98a3e'),
  S('dairy-breakfast', 'cereals', 'Breakfast Cereals', 'box', '#e5743a'),
  S('dairy-breakfast', 'instant-food', 'Noodles & Instant Food', 'packet', '#e0362f'),
  S('dairy-breakfast', 'sauces-spreads', 'Sauces & Spreads', 'jar', '#c42e2e'),
  S('dairy-breakfast', 'pickles', 'Pickles & Chutneys', 'jar', '#b8541c'),
  S('snacks-drinks', 'chips-namkeen', 'Chips & Namkeen', 'packet', '#f0a81c'),
  S('snacks-drinks', 'biscuits', 'Biscuits & Cookies', 'packet', '#2f6fb5'),
  S('snacks-drinks', 'chocolates', 'Chocolates & Sweets', 'bar', '#6b3a22'),
  S('snacks-drinks', 'tea-coffee', 'Tea & Coffee', 'box', '#8a2f2f'),
  S('snacks-drinks', 'drinks', 'Juices & Cold Drinks', 'bottle', '#f08a1c'),
  S('household', 'detergents', 'Detergents & Laundry', 'box', '#2a7de1'),
  S('household', 'dishwash', 'Dishwash', 'bar', '#3aa35b'),
  S('household', 'cleaners', 'Floor & Surface Cleaners', 'bottle', '#7a4fc9'),
  S('household', 'pooja', 'Pooja Needs', 'box', '#d9731c'),
  S('household', 'kitchenware', 'Kitchen Utility', 'box', '#5f7480'),
  S('personal-care', 'soaps', 'Bath Soaps & Handwash', 'bar', '#d96b9a'),
  S('personal-care', 'hair-care', 'Hair Care', 'bottle', '#2e9c8f'),
  S('personal-care', 'oral-care', 'Oral Care', 'tube', '#e23b4a'),
  S('personal-care', 'skin-care', 'Skin Care', 'jar', '#4fa3c7'),
  S('personal-care', 'baby-care', 'Baby Care', 'box', '#7cb7e8'),
];

// [name, category, brand, unit, mrp, price, bestseller, colorOverride?]
type Row = [string, string, string, string, number, number, boolean?, string?];

// All brands below are fictional sample names. Replace with your real catalogue.
const ROWS: Row[] = [
  ['Sona Masoori Rice', 'rice-atta', 'Green Basket', '5 kg', 450, 389, true],
  ['Whole Wheat Atta', 'rice-atta', 'Desi Harvest', '5 kg', 285, 249, true, '#d9932b'],
  ['Basmati Rice', 'rice-atta', 'SVS Select', '1 kg', 160, 139],
  ['Toor Dal', 'dals-pulses', 'Desi Harvest', '1 kg', 180, 158, true],
  ['Moong Dal', 'dals-pulses', 'SVS Select', '500 g', 95, 84, false, '#8fb339'],
  ['Chana Dal', 'dals-pulses', 'Green Basket', '1 kg', 120, 104, false, '#d1a23b'],
  ['Sunflower Oil', 'oils-ghee', 'PureDrop', '1 L', 175, 149, true],
  ['Groundnut Oil', 'oils-ghee', 'PureDrop', '1 L', 210, 189, false, '#c9862b'],
  ['Pure Cow Ghee', 'oils-ghee', 'MorningDew', '500 ml', 340, 305, true, '#e3a82b'],
  ['Turmeric Powder', 'spices-masalas', 'Masala Mill', '200 g', 60, 52, false, '#e5a51b'],
  ['Red Chilli Powder', 'spices-masalas', 'Masala Mill', '200 g', 75, 64, true],
  ['Sambar Masala', 'spices-masalas', 'Masala Mill', '100 g', 55, 48, false, '#a83b1f'],
  ['Iodised Salt', 'salt-sugar', 'SVS Select', '1 kg', 28, 25],
  ['Refined Sugar', 'salt-sugar', 'SVS Select', '1 kg', 52, 47, true, '#8aa9c9'],
  ['Organic Jaggery', 'salt-sugar', 'Desi Harvest', '500 g', 80, 69, false, '#9a5a24'],
  ['Cashew Nuts', 'dry-fruits', 'Green Basket', '250 g', 320, 279, true],
  ['California Almonds', 'dry-fruits', 'Green Basket', '250 g', 290, 255, false, '#b9773f'],
  ['Tomato', 'vegetables', 'Farm Fresh', '1 kg', 40, 32, true, '#e2412e'],
  ['Onion', 'vegetables', 'Farm Fresh', '1 kg', 45, 38, true, '#a64d79'],
  ['Potato', 'vegetables', 'Farm Fresh', '1 kg', 38, 30, false, '#c49a5c'],
  ['Robusta Banana', 'fruits', 'Farm Fresh', '1 dozen', 60, 52, true, '#efcc2f'],
  ['Shimla Apple', 'fruits', 'Farm Fresh', '1 kg', 190, 165, false, '#cf3333'],
  ['Toned Milk', 'dairy', 'MorningDew', '500 ml', 30, 29, true],
  ['Fresh Curd', 'dairy', 'MorningDew', '400 g', 45, 40, false, '#5b9ad8'],
  ['Malai Paneer', 'dairy', 'MorningDew', '200 g', 95, 85, true, '#2f68b8'],
  ['Whole Wheat Bread', 'bread-eggs', 'Oven Story', '400 g', 50, 45, true],
  ['Farm Eggs', 'bread-eggs', 'Farm Fresh', '12 pcs', 96, 84, true, '#e7c7a0'],
  ['Corn Flakes', 'cereals', 'Sunrise Foods', '475 g', 210, 179],
  ['Masala Instant Noodles', 'instant-food', 'Quick Bowl', '4 x 70 g', 60, 54, true, '#f2b51c'],
  ['Rava Upma Mix', 'instant-food', 'Quick Bowl', '200 g', 70, 59],
  ['Tomato Ketchup', 'sauces-spreads', 'Sunrise Foods', '950 g', 145, 125, true],
  ['Mixed Fruit Jam', 'sauces-spreads', 'Sunrise Foods', '500 g', 160, 139, false, '#8e2f63'],
  ['Mango Pickle', 'pickles', 'Amma’s Kitchen', '300 g', 120, 99, true],
  ['Gongura Pickle', 'pickles', 'Amma’s Kitchen', '300 g', 130, 109, false, '#6e2a1a'],
  ['Salted Potato Chips', 'chips-namkeen', 'CrunchBay', '90 g', 30, 28, true],
  ['Spicy Mixture', 'chips-namkeen', 'CrunchBay', '400 g', 110, 94, false, '#d4531c'],
  ['Butter Cookies', 'biscuits', 'Oven Story', '200 g', 60, 52, true, '#d9a23b'],
  ['Marie Tea Biscuits', 'biscuits', 'Oven Story', '250 g', 40, 36],
  ['Milk Chocolate Bar', 'chocolates', 'CocoaJoy', '100 g', 99, 89, true],
  ['Premium Tea Dust', 'tea-coffee', 'Hill Leaf', '500 g', 290, 255, true, '#2f6b3a'],
  ['Filter Coffee Powder', 'tea-coffee', 'Hill Leaf', '200 g', 180, 159],
  ['Mango Fruit Drink', 'drinks', 'Sunny Sip', '1 L', 99, 85, true],
  ['Lemon Soda', 'drinks', 'Sunny Sip', '750 ml', 40, 36, false, '#9ccc3a'],
  ['Detergent Powder', 'detergents', 'Shinewell', '2 kg', 260, 219, true],
  ['Liquid Detergent', 'detergents', 'Shinewell', '1 L', 230, 199, false, '#6b4fd1'],
  ['Lime Dishwash Bar', 'dishwash', 'Shinewell', '3 x 200 g', 60, 54, true],
  ['Floor Cleaner – Lavender', 'cleaners', 'Shinewell', '1 L', 199, 169],
  ['Sandal Agarbatti', 'pooja', 'Divya', '100 sticks', 60, 50, false],
  ['Camphor Tablets', 'pooja', 'Divya', '100 g', 90, 79, false, '#b0b8c0'],
  ['Steel Scrub Pads', 'kitchenware', 'HomeHelp', '6 pcs', 70, 59],
  ['Sandal Bath Soap', 'soaps', 'Petal & Co', '4 x 100 g', 160, 139, true],
  ['Coconut Hair Oil', 'hair-care', 'Petal & Co', '300 ml', 150, 129, true],
  ['Herbal Toothpaste', 'oral-care', 'BrightSmile', '150 g', 110, 95, true],
  ['Aloe Moisturising Cream', 'skin-care', 'Petal & Co', '100 g', 180, 149],
  ['Gentle Baby Wipes', 'baby-care', 'Little Bloom', '72 pcs', 199, 169],
];

const slugify = (s: string) =>
  s.toLowerCase().replace(/’/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const PRODUCTS: Product[] = ROWS.map(([name, category, brand, unit, mrp, price, best, color], i) => {
  const cat = CATEGORIES.find((c) => c.slug === category)!;
  return {
    id: `p${String(i + 1).padStart(3, '0')}`,
    slug: slugify(`${name}-${unit}`),
    name,
    category,
    brand,
    unit,
    mrp,
    price,
    color: color ?? cat.color,
    shape: cat.shape,
    bestseller: !!best,
    stock: 20 + ((i * 37) % 80),
    description: `${name} (${unit}) from ${brand}. Carefully sourced, quality checked and packed fresh at our store. Ideal for everyday cooking and household use.`,
    image: PHOTOS[`p${String(i + 1).padStart(3, '0')}`] ? photoUrl(PHOTOS[`p${String(i + 1).padStart(3, '0')}`].src) : undefined,
  };
});

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const getGroup = (slug: string) => GROUPS.find((g) => g.slug === slug);
export const categoriesInGroup = (group: string) => CATEGORIES.filter((c) => c.group === group);
export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const discountPct = (p: { mrp: number; price: number }) => Math.round(((p.mrp - p.price) / p.mrp) * 100);
/** Link to a product's page. Admin-added products use /item/?id=… because they are not pre-built. */
export const productHref = (p: Pick<Product, 'slug' | 'id' | 'custom'>) => (p.custom ? `/item/?id=${p.id}` : `/product/${p.slug}/`);

/** A photo to show for a category tile: the first product in it that has one. */
export const categoryImage = (slug: string) => PRODUCTS.find((p) => p.category === slug && p.image)?.image;

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
