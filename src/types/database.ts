export type ProductStatus = 'draft' | 'active' | 'archived';
export type OrderStatus = 'pending' | 'paid' | 'fulfilled' | 'cancelled';
export type ComboStatus = 'active' | 'archived';
export type AdminRole = 'admin' | 'staff';

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_category: string | null;
  image_url: string | null;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  base_price: number; // in BDT
  category_id: string | null;
  has_variants: boolean;
  images: string[];
  status: ProductStatus;
  created_at: string;
  category?: Category;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  attributes: Record<string, string>;
  price_override: number | null;
  stock_qty: number;
  created_at: string;
}

export interface ComboItemDetail {
  name: string;
  image_url: string;
}

export interface ComboPackage {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  badge_text: string | null;
  combo_price: number; // in BDT
  original_price: number; // in BDT
  status: ComboStatus;
  created_at: string;
  included_items?: string[];
  item_details?: ComboItemDetail[];
  items?: { variant: ProductVariant; quantity: number }[];
}

export interface ProductWithVariants extends Product {
  variants: ProductVariant[];
}

export interface BDCustomerAddress {
  division: string;
  district: string;
  upazila: string;
  street_address: string;
  postal_code?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  street_address: string;
  postal_code: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  customer_id: string | null;
  status: OrderStatus;
  total: number;
  payment_method: string;
  created_at: string;
  customer?: Customer;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  combo_id: string | null;
  quantity: number;
  unit_price: number;
  product?: Product;
  variant?: ProductVariant;
  combo?: ComboPackage;
}

export interface CartItem {
  product?: Product;
  variant?: ProductVariant;
  combo?: ComboPackage;
  quantity: number;
}

export interface BDCheckoutPayload {
  name: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  upazila: string;
  street_address: string;
  postal_code?: string;
  payment_method: string;
}

export interface ProductReview {
  id: string;
  product_id: string;
  user_email: string;
  user_name: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  created_at: string;
  verified_purchase: boolean;
  admin_reply?: string | null;
  admin_reply_at?: string | null;
}

export interface ProductQuestion {
  id: string;
  product_id: string;
  user_email: string;
  user_name: string;
  question: string;
  answer: string | null;
  answered_at: string | null;
  created_at: string;
}

export interface AdminNotification {
  id: string;
  type: 'signup' | 'order' | 'question' | 'review';
  title: string;
  message: string;
  user_name?: string;
  user_email?: string;
  link_tab?: 'dashboard' | 'orders' | 'reviews_questions' | 'users';
  target_id?: string;
  read: boolean;
  created_at: string;
}
