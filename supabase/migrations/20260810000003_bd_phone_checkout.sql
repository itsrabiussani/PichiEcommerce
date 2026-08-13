-- Migration: Bangladesh Phone-Primary Customer Matching & Stock Transaction Procedure

-- 1. Drop existing procedure if signature changes
DROP FUNCTION IF EXISTS process_pichipie_checkout;

-- 2. Create Updated Atomic Procedure Matching Customer by Phone
CREATE OR REPLACE FUNCTION process_pichipie_checkout(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_email TEXT,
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
    v_cleaned_phone TEXT;
BEGIN
    -- Standardize Phone (strip non-digits, keep leading 880 or 01)
    v_cleaned_phone := REGEXP_REPLACE(p_customer_phone, '[^0-9+]', '', 'g');

    -- Match or Upsert Customer Primary by Phone Number
    SELECT id INTO v_customer_id FROM customers WHERE phone = v_cleaned_phone OR phone = p_customer_phone;
    
    IF v_customer_id IS NULL THEN
        INSERT INTO customers (name, email, phone, division, district, upazila, street_address, postal_code)
        VALUES (p_customer_name, COALESCE(p_customer_email, v_cleaned_phone || '@pichipie-customer.bd'), v_cleaned_phone, p_division, p_district, p_upazila, p_street_address, p_postal_code)
        RETURNING id INTO v_customer_id;
    ELSE
        UPDATE customers
        SET name = p_customer_name,
            email = COALESCE(p_customer_email, email),
            division = p_division,
            district = p_district,
            upazila = p_upazila,
            street_address = p_street_address,
            postal_code = p_postal_code
        WHERE id = v_customer_id;
    END IF;

    -- Validate Stock & Lock Rows FOR UPDATE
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

    -- Create Order
    INSERT INTO orders (customer_id, status, total, payment_method)
    VALUES (v_customer_id, 'pending', v_total, p_payment_method)
    RETURNING id INTO v_order_id;

    -- Insert Order Items & Decrement Stock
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
