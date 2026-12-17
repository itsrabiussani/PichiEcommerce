import { createClient } from '@supabase/supabase-js';
import { ProductWithVariants, ProductVariant, Category, ComboPackage, Order, Customer, OrderStatus, ProductStatus, ProductReview, ProductQuestion } from '../types/database';
import { addAdminNotification } from './notificationStore';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-supabase-project-id.supabase.co'
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Mock Categories dataset for PichiPie Store
export const MOCK_CATEGORIES: Category[] = [
  // Main Parent Categories
  { id: 'cat-1', name: "Women's Fashion & Beauty", slug: 'women', parent_category: null, image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-2', name: "Men's Fashion & Accessories", slug: 'men', parent_category: null, image_url: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-3', name: 'Tech & Lifestyle Appliances', slug: 'electronics', parent_category: null, image_url: 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80' },
  { id: 'cat-4', name: 'Gift Packages & Combos', slug: 'combos-gifts', parent_category: null, image_url: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80' },

  // Women Subcategories
  { id: 'sub-11', name: 'Sarees & Ethnic Wear', slug: 'saree', parent_category: 'cat-1', image_url: null },
  { id: 'sub-12', name: 'Reshmi Glass Churi & Bangles', slug: 'churi', parent_category: 'cat-1', image_url: null },
  { id: 'sub-13', name: 'Lipsticks & Lipcare', slug: 'lipstick', parent_category: 'cat-1', image_url: null },
  { id: 'sub-14', name: 'Eyeliners & Eye Makeup', slug: 'eyeliner', parent_category: 'cat-1', image_url: null },
  { id: 'sub-15', name: 'Beauty & Makeup Kits', slug: 'makeup', parent_category: 'cat-1', image_url: null },
  { id: 'sub-16', name: "Women's Apparel & Dresses", slug: 'womens-clothing', parent_category: 'cat-1', image_url: null },

  // Men Subcategories
  { id: 'sub-21', name: "Men's Shirts & Panjabi", slug: 'mens-clothing', parent_category: 'cat-2', image_url: null },
  { id: 'sub-22', name: 'Luxury Watches', slug: 'watches', parent_category: 'cat-2', image_url: null },
  { id: 'sub-23', name: 'Leather Belts & Wallets', slug: 'belts', parent_category: 'cat-2', image_url: null },
  { id: 'sub-24', name: 'Sunglasses & Optics', slug: 'sunglasses', parent_category: 'cat-2', image_url: null },

  // Tech Subcategories
  { id: 'sub-31', name: 'Fast GaN Chargers & Cables', slug: 'chargers', parent_category: 'cat-3', image_url: null },
  { id: 'sub-32', name: 'Rechargeable Silent Fans', slug: 'fans', parent_category: 'cat-3', image_url: null },
  { id: 'sub-33', name: 'Desk & Ambient Lighting', slug: 'lights', parent_category: 'cat-3', image_url: null },

  // Gift Subcategories
  { id: 'sub-41', name: 'Custom Luxury Gift Boxes', slug: 'custom-gifts', parent_category: 'cat-4', image_url: null },
  { id: 'sub-42', name: 'Festive Combo Packages', slug: 'festive-combos', parent_category: 'cat-4', image_url: null },
];

// Mock Products dataset (lazily initialized so initial module parse stays fast)
let cachedMockProducts: ProductWithVariants[] | null = null;

function getMockProducts(): ProductWithVariants[] {
  if (cachedMockProducts) return cachedMockProducts;
  const nowIso = new Date().toISOString();
  const baseProducts: ProductWithVariants[] = [
  {
    id: 'p-1',
    name: 'Traditional Dhakai Jamdani Saree',
    description: 'Handwoven pure cotton Dhakai Jamdani saree with intricate floral motif embroidery work.',
    base_price: 4800,
    category_id: 'sub-11',
    has_variants: true,
    category: MOCK_CATEGORIES[3],
    images: ['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-1', product_id: 'p-1', sku: 'SAR-JAM-RED', attributes: { color: 'Royal Crimson Red' }, price_override: null, stock_qty: 25, created_at: new Date().toISOString() },
      { id: 'v-2', product_id: 'p-1', sku: 'SAR-JAM-BLU', attributes: { color: 'Peacock Royal Blue' }, price_override: 5200, stock_qty: 15, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-2',
    name: 'Royal Katan Silk Party Saree',
    description: 'Luxurious Katan silk saree featuring rich zardozi border work and matching unstitched blouse piece.',
    base_price: 6500,
    category_id: 'sub-11',
    has_variants: true,
    category: MOCK_CATEGORIES[3],
    images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-3', product_id: 'p-2', sku: 'SAR-KAT-GLD', attributes: { color: 'Gold & Maroon' }, price_override: null, stock_qty: 10, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-3',
    name: 'Crimson Glass Churi Set (24 Pcs)',
    description: 'Traditional Reshmi glass bangles set handcrafted for Eid and wedding festivals.',
    base_price: 350,
    category_id: 'sub-12',
    has_variants: true,
    category: MOCK_CATEGORIES[4],
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-4', product_id: 'p-3', sku: 'CHR-GLS-24', attributes: { size: '2.4', color: 'Crimson Red' }, price_override: null, stock_qty: 50, created_at: new Date().toISOString() },
      { id: 'v-5', product_id: 'p-3', sku: 'CHR-GLS-26', attributes: { size: '2.6', color: 'Crimson Red' }, price_override: null, stock_qty: 40, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-4',
    name: 'Matte Velvet Liquid Lipstick',
    description: 'Long-lasting 16hr transfer-proof matte liquid lipstick enriched with vitamin E.',
    base_price: 380,
    category_id: 'sub-13',
    has_variants: true,
    category: MOCK_CATEGORIES[5],
    images: ['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-6', product_id: 'p-4', sku: 'LIP-RUBY', attributes: { shade: 'Ruby Red 01' }, price_override: null, stock_qty: 60, created_at: new Date().toISOString() },
      { id: 'v-7', product_id: 'p-4', sku: 'LIP-NUDE', attributes: { shade: 'Velvet Nude 04' }, price_override: null, stock_qty: 45, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-5',
    name: 'Smudgeproof Gel Eyeliner Pen',
    description: 'Intense jet black waterproof liquid felt-tip eyeliner pen.',
    base_price: 290,
    category_id: 'sub-14',
    has_variants: false,
    category: MOCK_CATEGORIES[6],
    images: ['https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-8', product_id: 'p-5', sku: 'EYE-DEF', attributes: {}, price_override: null, stock_qty: 80, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-6',
    name: 'Slim Fit Premium Linen Casual Shirt',
    description: '100% breathable organic linen button-down shirt for summer styling.',
    base_price: 1650,
    category_id: 'sub-21',
    has_variants: true,
    category: MOCK_CATEGORIES[9],
    images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-9', product_id: 'p-6', sku: 'SHRT-WHT-M', attributes: { size: 'M', color: 'Crisp White' }, price_override: null, stock_qty: 30, created_at: new Date().toISOString() },
      { id: 'v-10', product_id: 'p-6', sku: 'SHRT-WHT-L', attributes: { size: 'L', color: 'Crisp White' }, price_override: null, stock_qty: 35, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-7',
    name: 'Minimalist Stainless Steel Watch',
    description: 'Surgical-grade steel watch with Japanese quartz movement and 30m water resistance.',
    base_price: 1850,
    category_id: 'sub-22',
    has_variants: true,
    category: MOCK_CATEGORIES[10],
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-11', product_id: 'p-7', sku: 'WTC-SLV', attributes: { strap: 'Silver Stainless Steel' }, price_override: null, stock_qty: 15, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-8',
    name: '65W USB-C GaN Fast Wall Charger',
    description: 'Ultra-fast dual port Type-C GaN charger for laptops, phones and tablets.',
    base_price: 1150,
    category_id: 'sub-31',
    has_variants: false,
    category: MOCK_CATEGORIES[13],
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-12', product_id: 'p-8', sku: 'CHG-GAN-65W', attributes: {}, price_override: null, stock_qty: 60, created_at: new Date().toISOString() }
    ]
  },
  {
    id: 'p-9',
    name: 'Rechargeable USB Desktop Fan',
    description: '4-speed silent rechargeable mini desk fan with 4000mAh long battery life.',
    base_price: 850,
    category_id: 'sub-32',
    has_variants: true,
    category: MOCK_CATEGORIES[14],
    images: ['https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80'],
    status: 'active',
    created_at: new Date().toISOString(),
    variants: [
      { id: 'v-13', product_id: 'p-9', sku: 'FAN-WHT', attributes: { color: 'Arctic White' }, price_override: null, stock_qty: 45, created_at: new Date().toISOString() }
    ]
  },
  ...Array.from({ length: 155 }).map((_, i) => {
    const subcats = [
      { id: 'sub-11', catIdx: 3, name: 'Dhakai Jamdani Saree', img: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80', minP: 3500 },
      { id: 'sub-12', catIdx: 4, name: 'Reshmi Glass Churi Set', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80', minP: 350 },
      { id: 'sub-13', catIdx: 5, name: 'Matte Velvet Liquid Lipstick', img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80', minP: 380 },
      { id: 'sub-14', catIdx: 6, name: 'Smudgeproof Gel Eyeliner Pen', img: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80', minP: 290 },
      { id: 'sub-15', catIdx: 7, name: 'Eyeshadow Makeup Palette', img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80', minP: 850 },
      { id: 'sub-16', catIdx: 8, name: 'Women\'s Anarkali Kurti', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80', minP: 2200 },
      { id: 'sub-21', catIdx: 9, name: 'Organic Linen Casual Shirt', img: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80', minP: 1450 },
      { id: 'sub-22', catIdx: 10, name: 'Stainless Steel Quartz Watch', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', minP: 2800 },
      { id: 'sub-23', catIdx: 11, name: 'Full-Grain Genuine Leather Belt', img: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80', minP: 750 },
      { id: 'sub-24', catIdx: 12, name: 'Polarized UV400 Sunglasses', img: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', minP: 950 },
      { id: 'sub-31', catIdx: 13, name: '65W USB-C GaN Fast Charger', img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', minP: 1150 },
      { id: 'sub-32', catIdx: 14, name: 'Silent Rechargeable Desk Fan', img: 'https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80', minP: 1250 },
      { id: 'sub-33', catIdx: 15, name: 'Solar Outdoor Motion Sensor Light', img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', minP: 680 }
    ];

    const sub = subcats[i % subcats.length];
    const itemNum = Math.floor(i / subcats.length) + 1;

    return {
      id: `p-gen-${i + 10}`,
      name: `${sub.name} Edition ${itemNum}`,
      description: `Premium quality ${sub.name.toLowerCase()} specially curated for BD shoppers with fast home delivery.`,
      base_price: sub.minP + (i * 45) % 1800,
      category_id: sub.id,
      has_variants: true,
      category: MOCK_CATEGORIES[sub.catIdx],
      images: [sub.img],
      status: 'active' as const,
      created_at: new Date().toISOString(),
      variants: [
        {
          id: `v-gen-${i + 100}`,
          product_id: `p-gen-${i + 10}`,
          sku: `SKU-${sub.id}-${i}`,
          attributes: { size: ['S', 'M', 'L', 'XL', '2.4', '2.6'][i % 6] },
          price_override: null,
          stock_qty: 15 + (i % 25),
          created_at: new Date().toISOString()
        }
      ]
    };
  })
  ];
  cachedMockProducts = baseProducts;
  return cachedMockProducts;
}

// Mock Combos dataset
export const MOCK_COMBOS: ComboPackage[] = [
  {
    id: 'c-1',
    name: 'Eid Special Glamour Combo',
    description: 'Complete festive combo featuring Dhakai Jamdani Saree, 24-pc Crimson Glass Churi, Matte Velvet Lipstick, and Gel Eyeliner.',
    image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    badge_text: 'Eid Special • Save 18%',
    combo_price: 5200,
    original_price: 5820,
    status: 'active',
    created_at: new Date().toISOString(),
    included_items: [
      'Traditional Dhakai Jamdani Cotton Saree',
      '24-Pcs Reshmi Crimson Glass Churi Set',
      '16hr Transfer-Proof Velvet Liquid Lipstick',
      'Jet Black Waterproof Gel Eyeliner Pen'
    ],
    item_details: [
      { name: 'Traditional Dhakai Jamdani Cotton Saree', image_url: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80' },
      { name: '24-Pcs Reshmi Crimson Glass Churi Set', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80' },
      { name: '16hr Transfer-Proof Velvet Liquid Lipstick', image_url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80' },
      { name: 'Jet Black Waterproof Gel Eyeliner Pen', image_url: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  {
    id: 'c-2',
    name: 'Wedding Guest Royalty Set',
    description: 'Royal Katan Silk Saree, Gold Kundan Churi, and All-in-One Eyeshadow Palette for special celebrations.',
    image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    badge_text: 'Best Seller • Save 15%',
    combo_price: 7200,
    original_price: 8600,
    status: 'active',
    created_at: new Date().toISOString(),
    included_items: [
      'Royal Katan Silk Saree with Zardozi Work',
      'Gold Kundan Festive Churi Set',
      '12-Shade All-in-One Eyeshadow Palette'
    ],
    item_details: [
      { name: 'Royal Katan Silk Saree with Zardozi Work', image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80' },
      { name: 'Gold Kundan Festive Churi Set', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80' },
      { name: '12-Shade All-in-One Eyeshadow Palette', image_url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  {
    id: 'c-3',
    name: 'Gentleman\'s Full Executive Set',
    description: 'Linen Casual Shirt, Chino Trousers, Stainless Steel Watch, Leather Belt, and Polarized Sunglasses.',
    image_url: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80',
    badge_text: 'Top Value • Save 20%',
    combo_price: 6250,
    original_price: 7500,
    status: 'active',
    created_at: new Date().toISOString(),
    included_items: [
      '100% Breathable Organic Linen Shirt',
      'Minimalist Stainless Steel Quartz Watch',
      'Full-Grain Genuine Leather Belt',
      'Polarized UV400 Sunglasses'
    ],
    item_details: [
      { name: '100% Breathable Organic Linen Shirt', image_url: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80' },
      { name: 'Minimalist Stainless Steel Quartz Watch', image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
      { name: 'Full-Grain Genuine Leather Belt', image_url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80' },
      { name: 'Polarized UV400 Sunglasses', image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  {
    id: 'c-4',
    name: 'Office Ready Men\'s Essentials',
    description: 'Linen Casual Shirt, Chino Trousers, and Full-Grain Genuine Leather Belt.',
    image_url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
    badge_text: 'Popular • Save 14%',
    combo_price: 3800,
    original_price: 4450,
    status: 'active',
    created_at: new Date().toISOString(),
    included_items: [
      'Slim Fit Premium Linen Casual Shirt',
      'Custom Tailored Stretch Chino Pants',
      'Full-Grain Leather Formal Belt'
    ],
    item_details: [
      { name: 'Slim Fit Premium Linen Casual Shirt', image_url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80' },
      { name: 'Custom Tailored Stretch Chino Pants', image_url: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80' },
      { name: 'Full-Grain Leather Formal Belt', image_url: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80' }
    ]
  },
  {
    id: 'c-5',
    name: 'Summer Chill Electronics Kit',
    description: '65W USB-C GaN Fast Charger, USB Portable Desk Fan, and Solar Motion Light.',
    image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    badge_text: 'Summer Essential • Save 15%',
    combo_price: 2350,
    original_price: 2750,
    status: 'active',
    created_at: new Date().toISOString(),
    included_items: [
      '65W Dual Port USB-C GaN Fast Charger',
      '4000mAh Silent Rechargeable Desk Fan',
      'Solar Outdoor Waterproof Motion Light'
    ],
    item_details: [
      { name: '65W Dual Port USB-C GaN Fast Charger', image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80' },
      { name: '4000mAh Silent Rechargeable Desk Fan', image_url: 'https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80' },
      { name: 'Solar Outdoor Waterproof Motion Light', image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80' }
    ]
  }
];

let mockOrdersStore: any[] = [];

export async function fetchCategories(): Promise<Category[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('categories').select('*');
      if (!error && data) return data as Category[];
    } catch (e) {
      console.warn('Supabase fetch categories failed, using mock:', e);
    }
  }
  return MOCK_CATEGORIES;
}

export async function fetchProducts(includeInactive = false): Promise<ProductWithVariants[]> {
  if (supabase) {
    try {
      let query = supabase.from('products').select('*, variants:product_variants(*), category:categories(*)');
      if (!includeInactive) {
        query = query.eq('status', 'active');
      }
      const { data, error } = await query;
      if (!error && data) return data as ProductWithVariants[];
    } catch (e) {
      console.warn('Supabase fetch products failed, using mock:', e);
    }
  }
  return includeInactive ? getMockProducts() : getMockProducts().filter(p => p.status === 'active');
}

export async function fetchCombos(): Promise<ComboPackage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('combo_packages').select('*').eq('status', 'active');
      if (!error && data) return data as ComboPackage[];
    } catch (e) {
      console.warn('Supabase fetch combos failed, using mock:', e);
    }
  }
  return MOCK_COMBOS;
}

export async function createPichiPieCheckout(
  customerData: {
    name: string;
    email: string;
    phone: string;
    division: string;
    district: string;
    upazila: string;
    street_address: string;
    postal_code?: string;
  },
  cartItems: {
    product_id?: string;
    variant_id?: string;
    combo_id?: string;
    quantity: number;
    unit_price: number;
  }[],
  paymentMethod: string,
  extraDetails?: {
    isGift?: boolean;
    giftBoxFee?: number;
    giftMsg?: string;
    totalAmount?: number;
    paymentTrxId?: string;
    paymentPhone?: string;
  }
): Promise<{ success: boolean; orderId?: string; error?: string }> {

  if (supabase) {
    try {
      const { data: rpcRes, error: rpcError } = await supabase.rpc('process_pichipie_checkout', {
        p_customer_name: customerData.name,
        p_customer_email: customerData.email,
        p_customer_phone: customerData.phone,
        p_division: customerData.division,
        p_district: customerData.district,
        p_upazila: customerData.upazila,
        p_street_address: customerData.street_address,
        p_postal_code: customerData.postal_code || '',
        p_payment_method: paymentMethod,
        p_cart_items: cartItems
      });

      if (!rpcError && rpcRes && rpcRes.success) {
        return {
          success: true,
          orderId: rpcRes.order_id
        };
      }
      if (rpcRes && rpcRes.error) {
        return { success: false, error: rpcRes.error };
      }
    } catch (e: any) {
      console.warn('Supabase checkout error, using mock:', e);
      if (e.message && e.message.includes('Stock for SKU')) {
        return { success: false, error: e.message };
      }
    }
  }

  // Local Mock Order Simulation with Stock Validation
  for (const item of cartItems) {
    if (item.variant_id) {
      let targetVariant = null;
      for (const prod of getMockProducts()) {
        const v = prod.variants.find(v => v.id === item.variant_id);
        if (v) {
          targetVariant = v;
          break;
        }
      }
      if (targetVariant && targetVariant.stock_qty < item.quantity) {
        return {
          success: false,
          error: `Stock for SKU ${targetVariant.sku} is no longer available! (Requested: ${item.quantity}, Available: ${targetVariant.stock_qty})`
        };
      }
    }
  }

  // Decrement Stock
  cartItems.forEach(item => {
    if (item.variant_id) {
      getMockProducts().forEach(prod => {
        const v = prod.variants.find(v => v.id === item.variant_id);
        if (v) v.stock_qty -= item.quantity;
      });
    }
  });

  const calculatedTotal = extraDetails?.totalAmount ?? cartItems.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);
  const newOrderId = 'pichipie-ord-' + Math.random().toString(36).substring(2, 10);

  const newOrder = {
    id: newOrderId,
    customer_id: 'cust-' + Math.random().toString(36).substring(2, 9),
    status: 'pending' as OrderStatus,
    total: calculatedTotal,
    payment_method: extraDetails?.paymentTrxId ? `${paymentMethod} (TrxID: ${extraDetails.paymentTrxId})` : paymentMethod,
    is_gift: extraDetails?.isGift || false,
    gift_box_fee: extraDetails?.giftBoxFee || 0,
    gift_msg: extraDetails?.giftMsg || '',
    created_at: new Date().toISOString(),
    customer: customerData,
    items: cartItems
  };

  mockOrdersStore.unshift(newOrder);

  // Trigger Realtime Admin Notification
  try {
    addAdminNotification({
      type: 'order',
      title: 'New Order Placed',
      message: `${customerData.name} placed Order #${newOrderId} for ৳${calculatedTotal.toLocaleString('en-BD')}`,
      user_name: customerData.name,
      user_email: customerData.email,
      link_tab: 'orders',
      target_id: newOrderId,
    });
  } catch (e) { }

  // Sync to local storage for user order history and admin realtime dashboard
  try {
    const existingOrders = JSON.parse(localStorage.getItem('pichipie_user_orders') || '[]');
    existingOrders.unshift(newOrder);
    localStorage.setItem('pichipie_user_orders', JSON.stringify(existingOrders));
  } catch (e) {
    console.warn('Failed to store order in local user history:', e);
  }

  return { success: true, orderId: newOrderId };
}

// Persistent Product Reviews & Q&A Store
let MOCK_REVIEWS: ProductReview[] = [];
let MOCK_QUESTIONS: ProductQuestion[] = [];

// Load stored reviews & questions
try {
  const savedReviews = localStorage.getItem('pichipie_reviews');
  if (savedReviews) MOCK_REVIEWS = JSON.parse(savedReviews);
  const savedQuestions = localStorage.getItem('pichipie_questions');
  if (savedQuestions) MOCK_QUESTIONS = JSON.parse(savedQuestions);
} catch (e) {
  console.error('Error loading reviews/questions from localStorage:', e);
}

const saveReviewsToStorage = () => {
  try {
    localStorage.setItem('pichipie_reviews', JSON.stringify(MOCK_REVIEWS));
  } catch (e) { }
};

const saveQuestionsToStorage = () => {
  try {
    localStorage.setItem('pichipie_questions', JSON.stringify(MOCK_QUESTIONS));
  } catch (e) { }
};

let reviewSummaryCache: Map<string, { avgRating: number; count: number }> | null = null;

const invalidateReviewSummaryCache = () => {
  reviewSummaryCache = null;
};

export const fetchProductReviews = async (productId: string): Promise<ProductReview[]> => {
  return MOCK_REVIEWS.filter((r) => r.product_id === productId);
};

export const fetchAllProductReviews = async (): Promise<ProductReview[]> => {
  return MOCK_REVIEWS;
};

export const getProductReviewSummary = (productId: string): { avgRating: number; count: number } => {
  if (!reviewSummaryCache) {
    const totals = new Map<string, { sum: number; count: number }>();
    for (const r of MOCK_REVIEWS) {
      const curr = totals.get(r.product_id);
      if (curr) {
        curr.sum += r.rating;
        curr.count += 1;
      } else {
        totals.set(r.product_id, { sum: r.rating, count: 1 });
      }
    }
    reviewSummaryCache = new Map();
    totals.forEach((val, key) => {
      reviewSummaryCache!.set(key, {
        avgRating: Number((val.sum / val.count).toFixed(1)),
        count: val.count,
      });
    });
  }
  return reviewSummaryCache.get(productId) || { avgRating: 0, count: 0 };
};

export const checkUserHasPurchasedProduct = (userEmail: string, productId: string): boolean => {
  if (!userEmail) return false;
  try {
    let allOrders = [...mockOrdersStore];
    const saved = localStorage.getItem('pichipie_user_orders');
    if (saved) {
      const parsed = JSON.parse(saved);
      allOrders = [...allOrders, ...parsed];
    }
    const userEmailLower = userEmail.toLowerCase().trim();
    return allOrders.some((order: any) => {
      const emailMatches = order.customer?.email?.toLowerCase().trim() === userEmailLower;
      if (!emailMatches) return false;
      const items = order.items || [];
      return items.some((item: any) => item.product_id === productId || item.product?.id === productId);
    });
  } catch (e) {
    return false;
  }
};

export const addProductReview = async (
  reviewData: Omit<ProductReview, 'id' | 'created_at'>
): Promise<ProductReview> => {
  const newReview: ProductReview = {
    ...reviewData,
    id: 'rev-' + Math.random().toString(36).substring(2, 9),
    created_at: new Date().toISOString(),
  };
  MOCK_REVIEWS.unshift(newReview);
  invalidateReviewSummaryCache();
  saveReviewsToStorage();

  // Trigger Realtime Admin Notification
  try {
    addAdminNotification({
      type: 'review',
      title: 'New Customer Review',
      message: `${reviewData.user_name} posted a ${reviewData.rating}★ review: "${reviewData.title}"`,
      user_name: reviewData.user_name,
      user_email: reviewData.user_email,
      link_tab: 'reviews_questions',
      target_id: newReview.id,
    });
  } catch (e) { }

  return newReview;
};

export const replyToProductReview = async (reviewId: string, replyText: string): Promise<ProductReview | null> => {
  const rev = MOCK_REVIEWS.find((r) => r.id === reviewId);
  if (rev) {
    rev.admin_reply = replyText;
    rev.admin_reply_at = new Date().toISOString();
    saveReviewsToStorage();
    return rev;
  }
  return null;
};

export const deleteProductReview = async (reviewId: string): Promise<boolean> => {
  MOCK_REVIEWS = MOCK_REVIEWS.filter((r) => r.id !== reviewId);
  invalidateReviewSummaryCache();
  saveReviewsToStorage();
  return true;
};

export const fetchProductQuestions = async (productId: string): Promise<ProductQuestion[]> => {
  return MOCK_QUESTIONS.filter((q) => q.product_id === productId);
};

export const fetchAllProductQuestions = async (): Promise<ProductQuestion[]> => {
  return MOCK_QUESTIONS;
};

export const addProductQuestion = async (
  questionData: Omit<ProductQuestion, 'id' | 'created_at' | 'answer' | 'answered_at'>
): Promise<ProductQuestion> => {
  const newQuestion: ProductQuestion = {
    ...questionData,
    id: 'q-' + Math.random().toString(36).substring(2, 9),
    answer: null,
    answered_at: null,
    created_at: new Date().toISOString(),
  };
  MOCK_QUESTIONS.unshift(newQuestion);
  saveQuestionsToStorage();

  // Trigger Realtime Admin Notification
  try {
    addAdminNotification({
      type: 'question',
      title: 'New Product Question',
      message: `${questionData.user_name} asked: "${questionData.question}"`,
      user_name: questionData.user_name,
      user_email: questionData.user_email,
      link_tab: 'reviews_questions',
      target_id: newQuestion.id,
    });
  } catch (e) { }

  return newQuestion;
};

export const answerProductQuestion = async (questionId: string, answerText: string): Promise<ProductQuestion | null> => {
  const q = MOCK_QUESTIONS.find((item) => item.id === questionId);
  if (q) {
    q.answer = answerText;
    q.answered_at = new Date().toISOString();
    saveQuestionsToStorage();
    return q;
  }
  return null;
};

export const deleteProductQuestion = async (questionId: string): Promise<boolean> => {
  MOCK_QUESTIONS = MOCK_QUESTIONS.filter((q) => q.id !== questionId);
  saveQuestionsToStorage();
  return true;
};
