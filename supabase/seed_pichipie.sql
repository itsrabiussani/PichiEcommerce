-- Seed Script for PichiPie Store (Bangladesh E-Commerce Platform)

TRUNCATE order_items, orders, customers, combo_package_items, combo_packages, product_variants, products, categories CASCADE;

-- 1. Insert Parent & Subcategories
INSERT INTO categories (id, name, slug, parent_category, image_url) VALUES
('cat-00000000-0000-0000-0000-000000000001', 'Women', 'women', NULL, 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000002', 'Men', 'men', NULL, 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000003', 'Electronics', 'electronics', NULL, 'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=800&q=80');

-- Subcategories under Women
INSERT INTO categories (id, name, slug, parent_category, image_url) VALUES
('cat-00000000-0000-0000-0000-000000000011', 'Saree', 'saree', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000012', 'Churi (Bangles)', 'churi', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000013', 'Lipstick', 'lipstick', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000014', 'Eyeliner', 'eyeliner', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000015', 'Makeup', 'makeup', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000016', 'Women''s Clothing', 'womens-clothing', 'cat-00000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80');

-- Subcategories under Men
INSERT INTO categories (id, name, slug, parent_category, image_url) VALUES
('cat-00000000-0000-0000-0000-000000000021', 'Men''s Clothing', 'mens-clothing', 'cat-00000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000022', 'Watches', 'watches', 'cat-00000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000023', 'Belts', 'belts', 'cat-00000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000024', 'Sunglasses', 'sunglasses', 'cat-00000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80');

-- Subcategories under Electronics
INSERT INTO categories (id, name, slug, parent_category, image_url) VALUES
('cat-00000000-0000-0000-0000-000000000031', 'Chargers', 'chargers', 'cat-00000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000032', 'Fans', 'fans', 'cat-00000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80'),
('cat-00000000-0000-0000-0000-000000000033', 'Lights', 'lights', 'cat-00000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80');

-- 2. Insert ~30 Realistic Products (BDT Prices)

-- Women -> Saree
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000001', 'Traditional Dhakai Jamdani Saree', 'Handwoven pure cotton Dhakai Jamdani saree with intricate floral motif embroidery work.', 4800.00, 'cat-00000000-0000-0000-0000-000000000011', true, ARRAY['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000002', 'Royal Katan Silk Party Saree', 'Luxurious Katan silk saree featuring rich zardozi border work and matching unstitched blouse piece.', 6500.00, 'cat-00000000-0000-0000-0000-000000000011', true, ARRAY['https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000003', 'Breathable Muslin Cotton Saree', 'Soft lightweight muslin cotton saree ideal for summer celebrations and festive occasions.', 3200.00, 'cat-00000000-0000-0000-0000-000000000011', false, ARRAY['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80'], 'active');

-- Women -> Churi
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000004', 'Crimson Glass Churi Set (24 Pcs)', 'Traditional Reshmi glass bangles set handcrafted for Eid and wedding festivals.', 350.00, 'cat-00000000-0000-0000-0000-000000000012', true, ARRAY['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000005', 'Gold-Plated Kundan Brass Churi', 'Antique gold polished brass bangle pair studded with Kundan stone detailing.', 850.00, 'cat-00000000-0000-0000-0000-000000000012', true, ARRAY['https://images.unsplash.com/photo-1611591475140-be3e72a203d4?auto=format&fit=crop&w=800&q=80'], 'active');

-- Women -> Cosmetics (Lipstick, Eyeliner, Makeup)
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000006', 'Matte Velvet Liquid Lipstick', 'Long-lasting 16hr transfer-proof matte liquid lipstick enriched with vitamin E.', 380.00, 'cat-00000000-0000-0000-0000-000000000013', true, ARRAY['https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000007', 'Smudgeproof Gel Eyeliner Pen', 'Intense jet black waterproof liquid felt-tip eyeliner pen.', 290.00, 'cat-00000000-0000-0000-0000-000000000014', false, ARRAY['https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000008', 'Glamour All-in-One Eyeshadow Palette', '18 highly pigmented shimmer and matte eyeshadow shades palette.', 1250.00, 'cat-00000000-0000-0000-0000-000000000015', false, ARRAY['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'], 'active');

-- Women -> Clothing
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000009', 'Designer Cotton Salwar Kameez Set', 'Three-piece embroidered cotton kameez set with chiffon dupatta and comfortable trousers.', 2200.00, 'cat-00000000-0000-0000-0000-000000000016', true, ARRAY['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'], 'active');

-- Men -> Clothing
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000010', 'Slim Fit Premium Linen Casual Shirt', '100% breathable organic linen button-down shirt for summer styling.', 1650.00, 'cat-00000000-0000-0000-0000-000000000021', true, ARRAY['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000011', 'Tailored Chino Trousers', 'Stretch cotton casual chino trousers with comfortable waistband.', 1850.00, 'cat-00000000-0000-0000-0000-000000000021', true, ARRAY['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000012', 'Festive Kabli Panjabi Set', 'Elegant embroidered semi-long Panjabi set with pajama pants for festivals.', 2800.00, 'cat-00000000-0000-0000-0000-000000000021', true, ARRAY['https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=800&q=80'], 'active');

-- Men -> Watches, Belts, Sunglasses
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000013', 'Minimalist Stainless Steel Watch', 'Surgical-grade steel watch with Japanese quartz movement and 30m water resistance.', 1850.00, 'cat-00000000-0000-0000-0000-000000000022', true, ARRAY['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000014', 'Full-Grain Genuine Leather Belt', 'Reversible genuine cowhide leather belt with auto-lock zinc buckle.', 950.00, 'cat-00000000-0000-0000-0000-000000000023', true, ARRAY['https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000015', 'Polarized UV400 Wayfarer Sunglasses', 'Classic UV400 polarized anti-glare sunglasses with matte black frame.', 1200.00, 'cat-00000000-0000-0000-0000-000000000024', false, ARRAY['https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'], 'active');

-- Electronics -> Chargers, Fans, Lights
INSERT INTO products (id, name, description, base_price, category_id, has_variants, images, status) VALUES
('p0000000-0000-0000-0000-000000000016', '65W USB-C GaN Fast Wall Charger', 'Ultra-fast dual port Type-C GaN charger for laptops, phones and tablets.', 1150.00, 'cat-00000000-0000-0000-0000-000000000031', false, ARRAY['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000017', 'Rechargeable USB Desktop Fan', '4-speed silent rechargeable mini desk fan with 4000mAh long battery life.', 850.00, 'cat-00000000-0000-0000-0000-000000000032', true, ARRAY['https://images.unsplash.com/photo-1618941721653-968944510006?auto=format&fit=crop&w=800&q=80'], 'active'),
('p0000000-0000-0000-0000-000000000018', 'Solar Motion Sensor Outdoor LED Light', 'IP65 waterproof solar powered security LED light with automatic motion sensor.', 750.00, 'cat-00000000-0000-0000-0000-000000000033', false, ARRAY['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'], 'active');

-- 3. Product Variants

-- Jamdani Saree Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'SAR-JAM-RED', '{"color": "Royal Crimson Red"}'::jsonb, NULL, 25),
('v0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000001', 'SAR-JAM-BLU', '{"color": "Peacock Royal Blue"}'::jsonb, 5200.00, 15);

-- Katan Saree Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000002', 'SAR-KAT-GLD', '{"color": "Gold & Maroon"}'::jsonb, NULL, 10);

-- Single-SKU Saree Default Variant
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000003', 'SAR-MUS-DEF', '{}'::jsonb, NULL, 40);

-- Churi Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000004', 'CHR-GLS-RED-24', '{"size": "2.4", "color": "Red"}'::jsonb, NULL, 50),
('v0000000-0000-0000-0000-000000000006', 'p0000000-0000-0000-0000-000000000004', 'CHR-GLS-RED-26', '{"size": "2.6", "color": "Red"}'::jsonb, NULL, 40),
('v0000000-0000-0000-0000-000000000007', 'p0000000-0000-0000-0000-000000000005', 'CHR-KND-GLD-26', '{"size": "2.6", "color": "Antique Gold"}'::jsonb, NULL, 20);

-- Lipstick Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000008', 'p0000000-0000-0000-0000-000000000006', 'LIP-MAT-RUBY', '{"shade": "Ruby Red 01"}'::jsonb, NULL, 60),
('v0000000-0000-0000-0000-000000000009', 'p0000000-0000-0000-0000-000000000006', 'LIP-MAT-NUDE', '{"shade": "Velvet Nude 04"}'::jsonb, NULL, 45);

-- Single-SKU Eyeliner & Makeup Default Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000010', 'p0000000-0000-0000-0000-000000000007', 'EYE-GEL-DEF', '{}'::jsonb, NULL, 80),
('v0000000-0000-0000-0000-000000000011', 'p0000000-0000-0000-0000-000000000008', 'MKP-PLT-DEF', '{}'::jsonb, NULL, 30);

-- Men Linen Shirt Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000012', 'p0000000-0000-0000-0000-000000000010', 'SHRT-LIN-WHT-M', '{"size": "M", "color": "Crisp White"}'::jsonb, NULL, 30),
('v0000000-0000-0000-0000-000000000013', 'p0000000-0000-0000-0000-000000000010', 'SHRT-LIN-WHT-L', '{"size": "L", "color": "Crisp White"}'::jsonb, NULL, 35);

-- Chino Trousers Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000014', 'p0000000-0000-0000-0000-000000000011', 'PNT-CHN-NVY-32', '{"size": "32", "color": "Navy Blue"}'::jsonb, NULL, 25),
('v0000000-0000-0000-0000-000000000015', 'p0000000-0000-0000-0000-000000000011', 'PNT-CHN-BEI-34', '{"size": "34", "color": "Beige"}'::jsonb, NULL, 20);

-- Watch & Belt Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000016', 'p0000000-0000-0000-0000-000000000013', 'WTC-SLV-DEF', '{"strap": "Silver Stainless Steel"}'::jsonb, NULL, 15),
('v0000000-0000-0000-0000-000000000017', 'p0000000-0000-0000-0000-000000000014', 'BLT-LTR-BLK', '{"size": "Free", "color": "Black"}'::jsonb, NULL, 40),
('v0000000-0000-0000-0000-000000000018', 'p0000000-0000-0000-0000-000000000015', 'SNG-WAY-BLK', '{}'::jsonb, NULL, 50);

-- Electronics Variants
INSERT INTO product_variants (id, product_id, sku, attributes, price_override, stock_qty) VALUES
('v0000000-0000-0000-0000-000000000019', 'p0000000-0000-0000-0000-000000000016', 'CHG-GAN-65W', '{}'::jsonb, NULL, 60),
('v0000000-0000-0000-0000-000000000020', 'p0000000-0000-0000-0000-000000000017', 'FAN-DSK-WHT', '{"color": "White"}'::jsonb, NULL, 45),
('v0000000-0000-0000-0000-000000000021', 'p0000000-0000-0000-0000-000000000018', 'LGT-SOL-DEF', '{}'::jsonb, NULL, 70);

-- 4. Insert 5 Combo Packages
INSERT INTO combo_packages (id, name, description, image_url, badge_text, combo_price, original_price, status) VALUES
(
    'c0000000-0000-0000-0000-000000000001',
    'Eid Special Glamour Combo',
    'Complete festive combo featuring Dhakai Jamdani Saree, 24-pc Crimson Glass Churi, Matte Velvet Lipstick, and Gel Eyeliner.',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    'Eid Special • Save 18%',
    5200.00,
    5820.00,
    'active'
),
(
    'c0000000-0000-0000-0000-000000000002',
    'Wedding Guest Royalty Set',
    'Royal Katan Silk Saree, Gold Kundan Churi, and All-in-One Eyeshadow Palette for special celebrations.',
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    'Best Seller • Save 15%',
    7200.00,
    8600.00,
    'active'
),
(
    'c0000000-0000-0000-0000-000000000003',
    'Gentleman''s Full Executive Set',
    'Linen Casual Shirt, Chino Trousers, Stainless Steel Watch, Leather Belt, and Polarized Sunglasses.',
    'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=800&q=80',
    'Top Value • Save 20%',
    6250.00,
    7500.00,
    'active'
),
(
    'c0000000-0000-0000-0000-000000000004',
    'Office Ready Men''s Essentials',
    'Linen Casual Shirt, Chino Trousers, and Full-Grain Genuine Leather Belt.',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
    'Popular • Save 14%',
    3800.00,
    4450.00,
    'active'
),
(
    'c0000000-0000-0000-0000-000000000005',
    'Summer Chill Electronics Kit',
    '65W USB-C GaN Fast Charger, USB Portable Desk Fan, and Solar Motion Light.',
    'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    'Summer Essential • Save 15%',
    2350.00,
    2750.00,
    'active'
);

-- 5. Insert Combo Package Items (Mapping Variants to Combos)

-- Eid Special Items
INSERT INTO combo_package_items (combo_id, variant_id, quantity) VALUES
('c0000000-0000-0000-0000-000000000001', 'v0000000-0000-0000-0000-000000000001', 1), -- Jamdani Saree Red
('c0000000-0000-0000-0000-000000000001', 'v0000000-0000-0000-0000-000000000005', 1), -- Churi Set
('c0000000-0000-0000-0000-000000000001', 'v0000000-0000-0000-0000-000000000008', 1), -- Matte Lipstick
('c0000000-0000-0000-0000-000000000001', 'v0000000-0000-0000-0000-000000000010', 1); -- Gel Eyeliner

-- Wedding Guest Set Items
INSERT INTO combo_package_items (combo_id, variant_id, quantity) VALUES
('c0000000-0000-0000-0000-000000000002', 'v0000000-0000-0000-0000-000000000003', 1), -- Katan Saree
('c0000000-0000-0000-0000-000000000002', 'v0000000-0000-0000-0000-000000000007', 1), -- Kundan Churi
('c0000000-0000-0000-0000-000000000002', 'v0000000-0000-0000-0000-000000000011', 1); -- Eyeshadow Palette

-- Gentleman's Set Items
INSERT INTO combo_package_items (combo_id, variant_id, quantity) VALUES
('c0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000012', 1), -- Linen Shirt
('c0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000014', 1), -- Chino Pants
('c0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000016', 1), -- Watch
('c0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000017', 1), -- Leather Belt
('c0000000-0000-0000-0000-000000000003', 'v0000000-0000-0000-0000-000000000018', 1); -- Sunglasses

-- Office Ready Items
INSERT INTO combo_package_items (combo_id, variant_id, quantity) VALUES
('c0000000-0000-0000-0000-000000000004', 'v0000000-0000-0000-0000-000000000012', 1), -- Linen Shirt
('c0000000-0000-0000-0000-000000000004', 'v0000000-0000-0000-0000-000000000014', 1), -- Chino Pants
('c0000000-0000-0000-0000-000000000004', 'v0000000-0000-0000-0000-000000000017', 1); -- Leather Belt

-- Summer Chill Electronics Items
INSERT INTO combo_package_items (combo_id, variant_id, quantity) VALUES
('c0000000-0000-0000-0000-000000000005', 'v0000000-0000-0000-0000-000000000019', 1), -- 65W GaN Charger
('c0000000-0000-0000-0000-000000000005', 'v0000000-0000-0000-0000-000000000020', 1), -- USB Fan
('c0000000-0000-0000-0000-000000000005', 'v0000000-0000-0000-0000-000000000021', 1); -- Solar LED Light

-- 6. Insert Sample BD Customer & Order
INSERT INTO customers (id, name, email, phone, division, district, upazila, street_address, postal_code) VALUES
(
    'cust-0000000-0000-0000-0000-000000000001',
    'Tariqul Islam',
    'tariqul.dhaka@example.com',
    '+8801712345678',
    'Dhaka',
    'Dhaka',
    'Dhanmondi',
    'House 42, Road 10/A, Dhanmondi R/A',
    '1209'
);

INSERT INTO orders (id, customer_id, status, total, payment_method, created_at) VALUES
(
    'ord-00000000-0000-0000-0000-000000000001',
    'cust-0000000-0000-0000-0000-000000000001',
    'pending',
    5200.00,
    'Cash on Delivery',
    now() - INTERVAL '1 day'
);

INSERT INTO order_items (id, order_id, product_id, variant_id, combo_id, quantity, unit_price) VALUES
(
    gen_random_uuid(),
    'ord-00000000-0000-0000-0000-000000000001',
    NULL,
    NULL,
    'c0000000-0000-0000-0000-000000000001', -- Eid Special Combo
    1,
    5200.00
);
