-- PichiPie Store Supabase Schema Migration (Bangladesh E-Commerce Platform)

-- 1. Custom Enums
CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'fulfilled', 'cancelled');
CREATE TYPE combo_status AS ENUM ('active', 'archived');
CREATE TYPE admin_role AS ENUM ('admin', 'staff');

-- 2. Categories Table (Supports Parent-Child Subcategories)
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    parent_category UUID REFERENCES categories(id) ON DELETE CASCADE,
    image_url TEXT
);

-- 3. Products Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    has_variants BOOLEAN NOT NULL DEFAULT false,
    images TEXT[] NOT NULL DEFAULT '{}',
    status product_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Product Variants Table
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku TEXT UNIQUE NOT NULL,
    attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
    price_override NUMERIC(10, 2) CHECK (price_override IS NULL OR price_override >= 0),
    stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Combo Packages Table
CREATE TABLE combo_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    badge_text TEXT, -- e.g. 'Best Seller', 'Save 20%'
    combo_price NUMERIC(10, 2) NOT NULL CHECK (combo_price >= 0),
    original_price NUMERIC(10, 2) NOT NULL CHECK (original_price >= 0),
    status combo_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Combo Package Items Table
CREATE TABLE combo_package_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    combo_id UUID NOT NULL REFERENCES combo_packages(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

-- 7. Customers Table (Bangladesh Specific Address Schema)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    division TEXT NOT NULL,
    district TEXT NOT NULL,
    upazila TEXT NOT NULL,
    street_address TEXT NOT NULL,
    postal_code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    status order_status NOT NULL DEFAULT 'pending',
    total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    payment_method TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Order Items Table (References EITHER a variant OR a combo package)
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    combo_id UUID REFERENCES combo_packages(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    CONSTRAINT chk_order_item_target CHECK (
        (variant_id IS NOT NULL AND combo_id IS NULL) OR
        (variant_id IS NULL AND combo_id IS NOT NULL)
    )
);

-- 10. Admin Users Table (Matches Supabase auth.users)
CREATE TABLE admin_users (
    id UUID PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    role admin_role NOT NULL DEFAULT 'admin',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Indexes for Performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_combo_items_combo ON combo_package_items(combo_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- 12. Auto Default Variant Trigger for Products
CREATE OR REPLACE FUNCTION handle_pichipie_default_variant()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM product_variants WHERE product_id = NEW.id) THEN
        INSERT INTO product_variants (product_id, sku, attributes, price_override, stock_qty)
        VALUES (
            NEW.id,
            UPPER(REGEXP_REPLACE(NEW.name, '[^a-zA-Z0-9]', '', 'g')) || '-DEF-' || SUBSTRING(NEW.id::text FROM 1 FOR 6),
            '{}'::jsonb,
            NULL,
            50
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pichipie_auto_default_variant
AFTER INSERT ON products
FOR EACH ROW
EXECUTE FUNCTION handle_pichipie_default_variant();

-- 13. Atomic Checkout Procedure with Stock Row Locks
CREATE OR REPLACE FUNCTION process_pichipie_checkout(
    p_customer_name TEXT,
    p_customer_email TEXT,
    p_customer_phone TEXT,
    p_division TEXT,
    p_district TEXT,
    p_upazila TEXT,
    p_street_address TEXT,
    p_postal_code TEXT,
    p_payment_method TEXT,
    p_cart_items JSONB -- Array of {product_id, variant_id, combo_id, quantity, unit_price}
) RETURNS JSONB AS $$
DECLARE
    v_customer_id UUID;
    v_order_id UUID;
    v_total NUMERIC(10, 2) := 0;
    v_item JSONB;
    v_variant_id UUID;
    v_combo_id UUID;
    v_product_id UUID;
    v_qty INT;
    v_price NUMERIC(10, 2);
    v_stock INT;
    v_sku TEXT;
BEGIN
    -- Upsert Customer
    SELECT id INTO v_customer_id FROM customers WHERE email = p_customer_email;
    IF v_customer_id IS NULL THEN
        INSERT INTO customers (name, email, phone, division, district, upazila, street_address, postal_code)
        VALUES (p_customer_name, p_customer_email, p_customer_phone, p_division, p_district, p_upazila, p_street_address, p_postal_code)
        RETURNING id INTO v_customer_id;
    ELSE
        UPDATE customers
        SET name = p_customer_name, phone = p_customer_phone, division = p_division,
            district = p_district, upazila = p_upazila, street_address = p_street_address,
            postal_code = p_postal_code
        WHERE id = v_customer_id;
    END IF;

    -- Validate Stock & Calculate Total
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_cart_items)
    LOOP
        v_variant_id := NULLIF(v_item->>'variant_id', '')::UUID;
        v_combo_id := NULLIF(v_item->>'combo_id', '')::UUID;
        v_qty := (v_item->>'quantity')::INT;
        v_price := (v_item->>'unit_price')::NUMERIC;

        IF v_variant_id IS NOT NULL THEN
            SELECT stock_qty, sku INTO v_stock, v_sku FROM product_variants WHERE id = v_variant_id FOR UPDATE;
            IF v_stock IS NULL THEN
                RAISE EXCEPTION 'Variant ID % does not exist', v_variant_id;
            END IF;
            IF v_stock < v_qty THEN
                RAISE EXCEPTION 'Stock for SKU % is no longer available! (Requested: %, Available: %)', v_sku, v_qty, v_stock;
            END IF;
        END IF;

        v_total := v_total + (v_price * v_qty);
    END LOOP;

    -- Insert Order
    INSERT INTO orders (customer_id, status, total, payment_method)
    VALUES (v_customer_id, 'pending', v_total, p_payment_method)
    RETURNING id INTO v_order_id;

    -- Insert Items & Decrement Stock
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_cart_items)
    LOOP
        v_product_id := NULLIF(v_item->>'product_id', '')::UUID;
        v_variant_id := NULLIF(v_item->>'variant_id', '')::UUID;
        v_combo_id := NULLIF(v_item->>'combo_id', '')::UUID;
        v_qty := (v_item->>'quantity')::INT;
        v_price := (v_item->>'unit_price')::NUMERIC;

        INSERT INTO order_items (order_id, product_id, variant_id, combo_id, quantity, unit_price)
        VALUES (v_order_id, v_product_id, v_variant_id, v_combo_id, v_qty, v_price);

        IF v_variant_id IS NOT NULL THEN
            UPDATE product_variants SET stock_qty = stock_qty - v_qty WHERE id = v_variant_id;
        END IF;
    END LOOP;

    RETURN jsonb_build_object('success', true, 'order_id', v_order_id, 'total', v_total);
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'error', SQLERRM);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 14. Row Level Security Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE combo_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE combo_package_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read active products" ON products FOR SELECT USING (status = 'active');
CREATE POLICY "Public read active variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Public read active combos" ON combo_packages FOR SELECT USING (status = 'active');
CREATE POLICY "Public read combo items" ON combo_package_items FOR SELECT USING (true);

-- Admin Write Policies (matching admin_users)
CREATE POLICY "Admin write categories" ON categories FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
CREATE POLICY "Admin write products" ON products FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
CREATE POLICY "Admin write variants" ON product_variants FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
CREATE POLICY "Admin write combos" ON combo_packages FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
CREATE POLICY "Admin write combo items" ON combo_package_items FOR ALL USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));

-- Customers & Orders Policies
CREATE POLICY "Public insert customers during checkout" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert orders during checkout" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert order items during checkout" ON order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read all orders" ON orders FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
CREATE POLICY "Admin read all order items" ON order_items FOR SELECT USING (EXISTS (SELECT 1 FROM admin_users WHERE admin_users.id = auth.uid()));
