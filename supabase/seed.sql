-- Seed Script for Supabase E-Commerce Database

-- Clear existing data if needed
TRUNCATE order_items, orders, customers, product_variants, products CASCADE;

-- Insert 10 Sample Products
INSERT INTO products (id, name, description, base_price, has_variants, category, images, status) VALUES
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'Wireless Noise-Canceling Headphones',
    'Premium over-ear wireless headphones with active noise cancellation, 30-hour battery life, and spatial audio.',
    199.99,
    true,
    'Electronics',
    ARRAY['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'Minimalist Leather Watch',
    'Crafted with genuine Italian leather and surgical-grade stainless steel. Water-resistant up to 50m.',
    149.00,
    true,
    'Accessories',
    ARRAY['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'Ergonomic Mechanical Keyboard',
    'Customizable RGB mechanical keyboard with hot-swappable switches, wireless Bluetooth 5.1, and PBT keycaps.',
    129.50,
    true,
    'Electronics',
    ARRAY['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    'Organic Cotton Heavyweight Hoodie',
    '100% organic combed cotton hoodie featuring relaxed fit, double-lined hood, and pre-shrunk fleece interior.',
    78.00,
    true,
    'Apparel',
    ARRAY['https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    'Pro Ceramic Coffee Dripper & Carafe',
    'Precision thermal ceramic pour-over set with heat-resistant borosilicate glass carafe (600ml capacity).',
    45.00,
    false,
    'Kitchen',
    ARRAY['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    'Smart Stainless Steel Water Bottle',
    'Double-wall vacuum insulated water bottle with UV-C cap purification technology. Keeps drinks cold 24h.',
    39.99,
    true,
    'Fitness',
    ARRAY['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17',
    'Ultra-Slim Aluminum Laptop Stand',
    'Foldable ergonomic laptop riser machined from anodized aluminum alloy. Fits 11" to 17" laptops.',
    54.00,
    false,
    'Electronics',
    ARRAY['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18',
    'Aromatic Cedar & Sandalwood Candle',
    'Hand-poured soy wax candle scented with natural essential oils. Burns clean for 50+ hours in amber glass jar.',
    28.00,
    false,
    'Home',
    ARRAY['https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a19',
    'Breathable Mesh Running Shoes',
    'Lightweight road running shoes with responsive foam cushioning and high-traction rubber outsole.',
    110.00,
    true,
    'Footwear',
    ARRAY['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'],
    'active'
),
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a1a',
    'Compact Bluetooth Studio Speaker',
    '360-degree room-filling acoustic sound with deep bass reflex port and IPX7 waterproof rating.',
    89.99,
    false,
    'Electronics',
    ARRAY['https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80'],
    'active'
);

-- Insert Product Variants (both multi-variant and single-SKU default variants)

-- 1. Wireless Headphones Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'HP-NC-BLK', '{"color": "Matte Black"}'::jsonb, NULL, 45),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'HP-NC-SLV', '{"color": "Silver Alum"}'::jsonb, NULL, 30),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'HP-NC-BLU', '{"color": "Midnight Blue"}'::jsonb, 219.99, 15);

-- 2. Minimalist Watch Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'WTCH-TAN-SLV', '{"strap": "Tan Leather", "case": "Silver"}'::jsonb, NULL, 20),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'WTCH-BLK-MAT', '{"strap": "Black Leather", "case": "Matte Black"}'::jsonb, 169.00, 12);

-- 3. Mechanical Keyboard Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b31', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'KB-MECH-BRN', '{"switch": "Tactile Brown"}'::jsonb, NULL, 50),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b32', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'KB-MECH-RED', '{"switch": "Linear Red"}'::jsonb, NULL, 40),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b33', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'KB-MECH-BLU', '{"switch": "Clicky Blue"}'::jsonb, NULL, 25);

-- 4. Organic Cotton Hoodie Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b41', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'HD-WHT-S', '{"size": "S", "color": "Off-White"}'::jsonb, NULL, 18),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b42', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'HD-WHT-M', '{"size": "M", "color": "Off-White"}'::jsonb, NULL, 35),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b43', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'HD-GRN-M', '{"size": "M", "color": "Forest Green"}'::jsonb, 82.00, 22),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b44', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'HD-GRN-L', '{"size": "L", "color": "Forest Green"}'::jsonb, 82.00, 14);

-- 5. Pro Ceramic Coffee Dripper (Single-SKU)
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b51', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'CF-DRIP-DEF', '{}'::jsonb, NULL, 60);

-- 6. Smart Water Bottle Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b61', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'BTL-500-SLT', '{"capacity": "500ml", "color": "Slate Gray"}'::jsonb, NULL, 40),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b62', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'BTL-750-SLT', '{"capacity": "750ml", "color": "Slate Gray"}'::jsonb, 44.99, 25),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b63', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16', 'BTL-750-CYN', '{"capacity": "750ml", "color": "Neon Cyan"}'::jsonb, 44.99, 18);

-- 7. Ultra-Slim Laptop Stand (Single-SKU)
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b71', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17', 'LP-STD-DEF', '{}'::jsonb, NULL, 80);

-- 8. Cedar & Sandalwood Candle (Single-SKU)
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b81', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18', 'CNDL-CDR-DEF', '{}'::jsonb, NULL, 100);

-- 9. Running Shoes Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b91', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', 'SH-BLU-9', '{"size": "US 9", "color": "Electric Blue"}'::jsonb, NULL, 15),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b92', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', 'SH-BLU-10', '{"size": "US 10", "color": "Electric Blue"}'::jsonb, NULL, 28),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b93', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a19', 'SH-BLK-105', '{"size": "US 10.5", "color": "Stealth Black"}'::jsonb, 115.00, 10);

-- 10. Bluetooth Studio Speaker (Single-SKU)
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380ba1', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a1a', 'SPK-BT-DEF', '{}'::jsonb, NULL, 35);

-- Insert Sample Customers
INSERT INTO customers (id, name, email, phone, address) VALUES
(
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
    'Alex Morgan',
    'alex.morgan@example.com',
    '+1 (555) 234-5678',
    '{"street": "742 Evergreen Terrace", "city": "Springfield", "state": "OR", "zip": "97477", "country": "USA"}'::jsonb
),
(
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',
    'Sophia Chen',
    'sophia.chen@example.com',
    '+1 (555) 876-5432',
    '{"street": "100 Innovation Way", "city": "San Francisco", "state": "CA", "zip": "94105", "country": "USA"}'::jsonb
);

-- Insert Sample Orders
INSERT INTO orders (id, customer_id, status, total, payment_method, created_at) VALUES
(
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d11',
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c11',
    'fulfilled',
    348.99,
    'Credit Card (Visa)',
    now() - INTERVAL '3 days'
),
(
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d12',
    'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380c12',
    'paid',
    129.50,
    'PayPal',
    now() - INTERVAL '1 day'
);

-- Insert Sample Order Items
INSERT INTO order_items (id, order_id, product_id, variant_id, quantity, unit_price) VALUES
(
    gen_random_uuid(),
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d11',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b11',
    1,
    199.99
),
(
    gen_random_uuid(),
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d11',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b22',
    1,
    169.00
),
(
    gen_random_uuid(),
    'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380d12',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380b31',
    1,
    129.50
);
