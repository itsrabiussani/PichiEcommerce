-- 1. Create Enums
CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived');
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'fulfilled', 'cancelled');

-- 2. Create Products Table
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    base_price NUMERIC(10, 2) NOT NULL CHECK (base_price >= 0),
    has_variants BOOLEAN NOT NULL DEFAULT false,
    category TEXT NOT NULL,
    images TEXT[] NOT NULL DEFAULT '{}',
    status product_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create Product Variants Table
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku TEXT UNIQUE NOT NULL,
    attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
    price_override NUMERIC(10, 2) CHECK (price_override IS NULL OR price_override >= 0),
    stock_qty INTEGER NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create Customers Table
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Create Orders Table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
    status order_status NOT NULL DEFAULT 'pending',
    total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    payment_method TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Create Order Items Table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID NOT NULL REFERENCES product_variants(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

-- 7. Indexes for Query Performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_variant_id ON order_items(variant_id);

-- 8. Automatic Default Variant Trigger for Single-SKU Products
-- Every product gets at least one variant row, even if has_variants is false.
CREATE OR REPLACE FUNCTION handle_new_product_default_variant()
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

CREATE TRIGGER trg_auto_create_default_variant
AFTER INSERT ON products
FOR EACH ROW
EXECUTE FUNCTION handle_new_product_default_variant();

-- 9. Row Level Security (RLS) Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Products Policies: Public read for active products; full access for admin role
CREATE POLICY "Public read active products"
    ON products FOR SELECT
    USING (status = 'active' OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

CREATE POLICY "Admin write access for products"
    ON products FOR ALL
    USING ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin')
    WITH CHECK ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

-- Product Variants Policies: Public read for variants of active products; full access for admin
CREATE POLICY "Public read active product variants"
    ON product_variants FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM products
            WHERE products.id = product_variants.product_id
              AND (products.status = 'active' OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin')
        )
    );

CREATE POLICY "Admin write access for product variants"
    ON product_variants FOR ALL
    USING ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin')
    WITH CHECK ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

-- Customers Policies: Users can read/write their own records; admin can access all
CREATE POLICY "Customers read own record or admin"
    ON customers FOR SELECT
    USING (id = auth.uid() OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

CREATE POLICY "Customers update own record or admin"
    ON customers FOR UPDATE
    USING (id = auth.uid() OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

CREATE POLICY "Public insert customer record during checkout"
    ON customers FOR INSERT
    WITH CHECK (true);

-- Orders Policies: Users can read/write their own orders; admin can access all
CREATE POLICY "Orders read own record or admin"
    ON orders FOR SELECT
    USING (customer_id = auth.uid() OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

CREATE POLICY "Public insert orders during checkout"
    ON orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Orders admin write access"
    ON orders FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');

-- Order Items Policies: Users can read items of their orders; public insert; admin full access
CREATE POLICY "Order items read own order items or admin"
    ON order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = order_items.order_id
              AND (orders.customer_id = auth.uid() OR (auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin')
        )
    );

CREATE POLICY "Public insert order items during checkout"
    ON order_items FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Order items admin update"
    ON order_items FOR UPDATE
    USING ((auth.jwt() ->> 'role') = 'admin' OR current_setting('app.current_user_role', true) = 'admin');
