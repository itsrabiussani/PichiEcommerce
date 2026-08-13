# Full-Stack E-Commerce Project (React + Vite + Tailwind CSS + Supabase)

A production-ready e-commerce platform built with React, Vite, Tailwind CSS, and Supabase (PostgreSQL).

## Architecture Highlights

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Backend & Database**: Supabase (PostgreSQL) with Row Level Security (RLS) policies.
- **Deployment Ready**: Standard SPA configuration for Vercel (`vercel.json`) and Netlify (`netlify.toml`).

---

## Database Schema & Relationships

The Supabase database schema consists of 5 core tables:

1. **`products`**
   - `id` (uuid, primary key)
   - `name` (text), `description` (text), `base_price` (numeric)
   - `has_variants` (boolean, default `false`)
   - `category` (text), `images` (text[])
   - `status` (enum: `'draft'`, `'active'`, `'archived'`)
   - `created_at` (timestamptz)

2. **`product_variants`**
   - `id` (uuid, primary key)
   - `product_id` (foreign key -> `products(id)` ON DELETE CASCADE)
   - `sku` (text, unique)
   - `attributes` (jsonb, e.g. `{"size": "M", "color": "Red"}`)
   - `price_override` (numeric, nullable)
   - `stock_qty` (integer, default `0`)
   - `created_at` (timestamptz)
   
   > **Note**: Every product gets at least one variant row, even if `has_variants` is `false`. For single-SKU products, a default variant with `attributes = {}` is created automatically via a PostgreSQL trigger (`trg_auto_create_default_variant`).

3. **`customers`**
   - `id` (uuid, primary key)
   - `name` (text), `email` (text, unique), `phone` (text)
   - `address` (jsonb)
   - `created_at` (timestamptz)

4. **`orders`**
   - `id` (uuid, primary key)
   - `customer_id` (foreign key -> `customers(id)`)
   - `status` (enum: `'pending'`, `'paid'`, `'fulfilled'`, `'cancelled'`)
   - `total` (numeric), `payment_method` (text)
   - `created_at` (timestamptz)

5. **`order_items`**
   - `id` (uuid, primary key)
   - `order_id` (foreign key -> `orders(id)` ON DELETE CASCADE)
   - `product_id` (foreign key -> `products(id)`)
   - `variant_id` (foreign key -> `product_variants(id)`)
   - `quantity` (integer), `unit_price` (numeric)

---

## Row Level Security (RLS) Policies

- **`products` & `product_variants`**: Public read access for `status = 'active'`; write operations restricted to the `admin` role.
- **`orders` & `order_items` & `customers`**: Users can only read/update their own records (`auth.uid()`); `admin` role can read/write all records.

---

## Setup & Migration Instructions

### 1. Run Migration & Seed Scripts in Supabase

- Copy and run `supabase/migrations/20260810000000_create_ecommerce_schema.sql` in your Supabase SQL Editor.
- Copy and run `supabase/seed.sql` to populate 10 sample products (mix of variant and non-variant SKUs), sample customers, and sample orders.

### 2. Configure Environment Variables

Create `.env.local` in the project root:

```env
VITE_SUPABASE_URL=https://your-supabase-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

### 3. Local Development

```bash
npm install
npm run dev
```

---

## Deployment

### Vercel
Connect your repository to Vercel. `vercel.json` ensures client-side routing works for all paths. Add environment variables in Vercel project settings.

### Netlify
Connect your repository to Netlify. `netlify.toml` automatically configures build settings (`npm run build`, output `dist`) and SPA redirect rules.
