# PichiPie Store

A full-stack e-commerce storefront and admin management platform built with React, TypeScript, Vite, Tailwind CSS v4, and Supabase (PostgreSQL). Designed for Bangladesh-focused retail with BDT (`৳`) pricing, division/district/upazila delivery coverage, and phone number validation, with a built-in local demo mode when Supabase credentials are not configured.

## Key Features

### Storefront
- **Product Catalog & Variants**: Multi-category browsing, search, filtering, and SKU/attribute variant selection (size, color, shade, strap).
- **Combo Packages & Custom Gift Boxes**: Bundled product deals with savings breakdown and an interactive custom gift box builder (`BuildCustomGiftBoxPage`).
- **Flash Sales**: Dedicated flash sale storefront view.
- **Shopping Cart & Checkout**: Slide-over cart drawer, Bangladesh division/district/upazila address selection, `+8801...` phone validation, and order confirmation receipts.
- **Customer Account & Order Tracking**: Sign-in/sign-up modal, phone OTP verification flow, order history, and order status tracking (`TrackOrderPage`).
- **Product Reviews & Q&A**: Verified-purchase reviews and product Q&A threads with inline admin replies.

### Admin Control Center
- **Protected Access**: Accessible via `#admin` (or the header trigger), backed by Supabase Auth + `admin_users` role verification when Supabase is configured (or local verification in demo mode).
- **Store Operations**: Management views for products, categories, combo packages, flash sales, clearance items, orders, customers, and reviews/Q&A.
- **Notifications & Team Views**: Real-time admin notification bell and admin profile/team management UI.

### Backend & Database (Supabase)
- **PostgreSQL Schema**: Tables for `categories`, `products`, `product_variants`, `combo_packages`, `combo_package_items`, `customers`, `orders`, `order_items`, and `admin_users`.
- **Database Automation**: Automatic default-variant trigger for single-SKU products and an atomic stock-validated checkout RPC (`process_pichipie_checkout`).
- **Row Level Security (RLS)**: Public read access for active catalog items; restricted access for customer records, orders, and admin mutations.

## Technology Stack

- **Frontend**: React 18, TypeScript 5.5, Vite 5.4
- **Styling & Animation**: Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, Lucide React
- **3D Visuals**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **Backend / Database**: Supabase (`@supabase/supabase-js`, PostgreSQL with RLS)
- **Deployment Configs**: Vercel (`vercel.json`) and Netlify (`netlify.toml`)

## Project Structure

```text
.
├── index.html
├── netlify.toml
├── package.json
├── package-lock.json
├── tsconfig.json
├── vercel.json
├── vite.config.ts
├── .env.example
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/         # UI primitives, modals, drawers, header/footer, admin gate & dashboard
│   ├── constants/          # Bangladesh geography/phone validation and i18n strings
│   ├── context/            # AuthContext and CartContext
│   ├── lib/                # Supabase client, mock fallback data, notification store
│   ├── pages/              # Storefront pages and admin sub-pages (src/pages/admin/)
│   └── types/              # TypeScript domain and database interfaces
└── supabase/
    ├── ADMIN_SETUP.md      # Instructions for creating an initial Supabase admin user
    ├── seed.sql
    ├── seed_pichipie.sql
    └── migrations/         # Ordered PostgreSQL schema, triggers, and checkout RPC migrations
```

## Prerequisites

- **Node.js** 18 or higher
- **npm** (included with Node.js)
- **Supabase account** (optional; required only for persistent cloud database & authentication)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables (Optional)

If you want to connect to a Supabase project, copy `.env.example` to `.env.local` and fill in your project credentials:

```bash
cp .env.example .env.local
```

```env
VITE_SUPABASE_URL=https://your-supabase-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

> **Note**: If `.env.local` is omitted or left with placeholder values, `src/lib/supabase.ts` automatically runs the application in **local demo mode** using the built-in mock catalog and `localStorage` persistence for cart, orders, reviews, and Q&A.

### 3. Set Up Supabase Database (Optional)

If connecting a live Supabase instance, run the SQL files in your Supabase **SQL Editor** in order:

1. `supabase/migrations/20260810000000_create_ecommerce_schema.sql`
2. `supabase/migrations/20260810000001_checkout_stock_transaction.sql`
3. `supabase/migrations/20260810000002_pichipie_schema.sql`
4. `supabase/migrations/20260810000003_bd_phone_checkout.sql`
5. `supabase/seed_pichipie.sql` (or `supabase/seed.sql`)

To set up an admin account in Supabase Auth, follow [supabase/ADMIN_SETUP.md](supabase/ADMIN_SETUP.md).

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| Development server | `npm run dev` | Starts Vite dev server (default: `http://localhost:5173`) |
| Type check | `npm run lint` | Runs TypeScript compiler check (`tsc`) |
| Production build | `npm run build` | Type-checks and builds production bundle into `dist/` |
| Preview build | `npm run preview` | Serves the production build locally |

## Deployment

### Vercel
1. Import the repository into Vercel.
2. `vercel.json` is preconfigured with SPA fallback rewrites to `/index.html`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings if using Supabase.

### Netlify
1. Connect the repository to Netlify.
2. `netlify.toml` is preconfigured (`npm run build`, publish directory `dist`, and SPA `200` redirect).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify Environment Variables if using Supabase.
