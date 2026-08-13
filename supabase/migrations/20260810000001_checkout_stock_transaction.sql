-- Stored Procedure for Atomic Order Checkout & Stock Concurrency Control

CREATE OR REPLACE FUNCTION process_checkout_order(
    p_customer_name TEXT,
    p_customer_email TEXT,
    p_customer_phone TEXT,
    p_customer_address JSONB,
    p_payment_method TEXT,
    p_cart_items JSONB -- JSON Array of {product_id, variant_id, quantity, unit_price}
) RETURNS JSONB AS $$
DECLARE
    v_customer_id UUID;
    v_order_id UUID;
    v_total NUMERIC(10, 2) := 0;
    v_item JSONB;
    v_variant_id UUID;
    v_qty INT;
    v_price NUMERIC(10, 2);
    v_product_id UUID;
    v_current_stock INT;
    v_sku TEXT;
BEGIN
    -- 1. Upsert Customer Record by Email
    SELECT id INTO v_customer_id FROM customers WHERE email = p_customer_email;
    IF v_customer_id IS NULL THEN
        INSERT INTO customers (name, email, phone, address)
        VALUES (p_customer_name, p_customer_email, p_customer_phone, p_customer_address)
        RETURNING id INTO v_customer_id;
    ELSE
        UPDATE customers
        SET name = p_customer_name,
            phone = COALESCE(p_customer_phone, phone),
            address = p_customer_address
        WHERE id = v_customer_id;
    END IF;

    -- 2. Validate Stock & Calculate Total (Row Locking with FOR UPDATE)
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_cart_items)
    LOOP
        v_variant_id := (v_item->>'variant_id')::UUID;
        v_qty := (v_item->>'quantity')::INT;
        v_price := (v_item->>'unit_price')::NUMERIC;
        
        -- Acquire row lock on product variant to prevent race conditions
        SELECT stock_qty, sku INTO v_current_stock, v_sku
        FROM product_variants
        WHERE id = v_variant_id
        FOR UPDATE;

        IF v_current_stock IS NULL THEN
            RAISE EXCEPTION 'Variant ID % does not exist', v_variant_id;
        END IF;

        IF v_current_stock < v_qty THEN
            RAISE EXCEPTION 'Stock for SKU % is no longer available! (Requested: %, Stock left: %)', v_sku, v_qty, v_current_stock;
        END IF;

        v_total := v_total + (v_price * v_qty);
    END LOOP;

    -- 3. Create Order
    INSERT INTO orders (customer_id, status, total, payment_method)
    VALUES (v_customer_id, 'pending', v_total, p_payment_method)
    RETURNING id INTO v_order_id;

    -- 4. Insert Order Items & Decrement Variant Stock
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_cart_items)
    LOOP
        v_product_id := (v_item->>'product_id')::UUID;
        v_variant_id := (v_item->>'variant_id')::UUID;
        v_qty := (v_item->>'quantity')::INT;
        v_price := (v_item->>'unit_price')::NUMERIC;

        INSERT INTO order_items (order_id, product_id, variant_id, quantity, unit_price)
        VALUES (v_order_id, v_product_id, v_variant_id, v_qty, v_price);

        -- Decrement Stock (guaranteed stock_qty >= 0 by check constraint & row lock)
        UPDATE product_variants
        SET stock_qty = stock_qty - v_qty
        WHERE id = v_variant_id;
    END LOOP;

    RETURN jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'customer_id', v_customer_id,
        'total', v_total
    );
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object(
        'success', false,
        'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
