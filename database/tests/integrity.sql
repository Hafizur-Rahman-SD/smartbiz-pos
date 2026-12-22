\set ON_ERROR_STOP on

BEGIN;

CREATE ROLE p04_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA smartbiz TO p04_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON smartbiz.branches, smartbiz.branch_vat_settings,
    smartbiz.products, smartbiz.product_variants, smartbiz.inventory, smartbiz.sales,
    smartbiz.sale_items, smartbiz.invoices, smartbiz.cash_tenders, smartbiz.stock_movements,
    smartbiz.checkout_idempotency TO p04_runtime;

CREATE FUNCTION pg_temp.expect_error(statement text, expected text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
    BEGIN
        EXECUTE statement;
    EXCEPTION WHEN OTHERS THEN
        IF SQLSTATE = expected THEN RETURN; END IF;
        RAISE;
    END;
    RAISE EXCEPTION 'Expected SQLSTATE % for %', expected, statement;
END;
$$;

INSERT INTO smartbiz.organizations (id, name) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Fixture shop A'),
    ('00000000-0000-0000-0000-000000000002', 'Fixture shop B');
INSERT INTO smartbiz.users (id, email) VALUES
    ('00000000-0000-0000-0000-000000000011', 'owner-a@example.test'),
    ('00000000-0000-0000-0000-000000000012', 'owner-b@example.test');
INSERT INTO smartbiz.memberships (tenant_id, user_id, role) VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'OWNER'),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012', 'OWNER');
INSERT INTO smartbiz.branches (tenant_id, id, name) VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', 'Location A'),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000022', 'Location B');
INSERT INTO smartbiz.products (tenant_id, id, name) VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000031', 'Product A'),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000032', 'Product B');
INSERT INTO smartbiz.product_variants (tenant_id, id, product_id, sku, barcode, unit_price) VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000041',
     '00000000-0000-0000-0000-000000000031', 'SKU-1', '123', 0.05),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000043',
     '00000000-0000-0000-0000-000000000031', 'SKU-2', NULL, 0.05),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000042',
     '00000000-0000-0000-0000-000000000032', 'SKU-1', '123', 0.05);
INSERT INTO smartbiz.inventory (tenant_id, branch_id, variant_id, quantity) VALUES
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021',
     '00000000-0000-0000-0000-000000000041', 1),
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021',
     '00000000-0000-0000-0000-000000000043', 1),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000022',
     '00000000-0000-0000-0000-000000000042', 1);

SET LOCAL ROLE p04_runtime;
DO $$ BEGIN
    IF EXISTS (SELECT FROM smartbiz.products) THEN RAISE EXCEPTION 'Missing context exposed products'; END IF;
END $$;
SELECT set_config('smartbiz.tenant_id', '00000000-0000-0000-0000-000000000001', true);
DO $$ BEGIN
    IF (SELECT array_agg(name) FROM smartbiz.products) IS DISTINCT FROM ARRAY['Product A'] THEN
        RAISE EXCEPTION 'Tenant A did not see exactly its own product';
    END IF;
    UPDATE smartbiz.products SET name = 'Wrong tenant' WHERE id = '00000000-0000-0000-0000-000000000032';
    IF FOUND THEN RAISE EXCEPTION 'Cross-tenant update succeeded'; END IF;
    DELETE FROM smartbiz.products WHERE id = '00000000-0000-0000-0000-000000000032';
    IF FOUND THEN RAISE EXCEPTION 'Cross-tenant delete succeeded'; END IF;
END $$;
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.products (tenant_id, name) VALUES ('00000000-0000-0000-0000-000000000002', 'Wrong tenant')
$stmt$, '42501');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.product_variants (tenant_id, product_id, sku, unit_price)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000032', 'BAD', 1)
$stmt$, '23503');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.inventory (tenant_id, branch_id, variant_id)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021',
            '00000000-0000-0000-0000-000000000042')
$stmt$, '23503');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.branches (tenant_id, name) VALUES ('00000000-0000-0000-0000-000000000001', 'Second location')
$stmt$, '23505');
SELECT pg_temp.expect_error($stmt$
    UPDATE smartbiz.product_variants SET barcode = '123' WHERE sku = 'SKU-2'
$stmt$, '23505');
SELECT pg_temp.expect_error($stmt$ UPDATE smartbiz.inventory SET quantity = -1 $stmt$, '23514');

INSERT INTO smartbiz.branch_vat_settings (tenant_id, branch_id, enabled, rate_percent, updated_by)
VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021', true, 10,
        '00000000-0000-0000-0000-000000000011');
SELECT pg_temp.expect_error($stmt$ UPDATE smartbiz.branch_vat_settings SET rate_percent = NULL $stmt$, '23514');

INSERT INTO smartbiz.checkout_idempotency (tenant_id, branch_id, actor_id, request_key, normalized_request)
VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021',
        '00000000-0000-0000-0000-000000000011', 'checkout-a', '{"fixture":true}');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.checkout_idempotency (tenant_id, branch_id, actor_id, request_key, normalized_request)
    SELECT tenant_id, branch_id, actor_id, request_key, normalized_request FROM smartbiz.checkout_idempotency
$stmt$, '23505');

INSERT INTO smartbiz.sales (tenant_id, branch_id, id, created_by, vat_enabled, vat_rate_percent, subtotal, vat)
VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000021',
        '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000011', true, 10, 0.10, 0.02);

INSERT INTO smartbiz.sale_items (tenant_id, branch_id, sale_id, variant_id, item_name, sku, quantity, unit_price, line_vat)
SELECT s.tenant_id, s.branch_id, s.id, v.id, 'Original display name', v.sku, 1, v.unit_price, 0.01
FROM smartbiz.sales s JOIN smartbiz.product_variants v USING (tenant_id);
UPDATE smartbiz.inventory SET quantity = quantity - 1;
INSERT INTO smartbiz.stock_movements (tenant_id, branch_id, variant_id, actor_id, kind, quantity_delta, sale_id)
SELECT i.tenant_id, i.branch_id, i.variant_id, s.created_by, 'CASH_SALE', -i.quantity, i.sale_id
FROM smartbiz.sale_items i JOIN smartbiz.sales s ON (s.tenant_id, s.branch_id, s.id) = (i.tenant_id, i.branch_id, i.sale_id);
INSERT INTO smartbiz.invoices (tenant_id, branch_id, sale_id, invoice_number, shop_name)
SELECT tenant_id, branch_id, id, 'INV-A-01', 'Original shop name' FROM smartbiz.sales;
INSERT INTO smartbiz.cash_tenders (tenant_id, branch_id, sale_id, cash_received, change_amount)
SELECT tenant_id, branch_id, id, 1.00, 0.88 FROM smartbiz.sales;
UPDATE smartbiz.checkout_idempotency SET sale_id = '00000000-0000-0000-0000-000000000051';
DO $$ BEGIN
    BEGIN
        UPDATE smartbiz.sales SET vat = 0.01, completed_at = now();
        SET CONSTRAINTS ALL IMMEDIATE;
        RAISE EXCEPTION 'A sale with VAT inconsistent with its lines was accepted';
    EXCEPTION WHEN check_violation THEN
        NULL;
    END;
END $$;
UPDATE smartbiz.sales SET completed_at = now();
SET CONSTRAINTS ALL IMMEDIATE;

UPDATE smartbiz.products SET archived_at = now(), name = 'New name';
UPDATE smartbiz.branch_vat_settings SET enabled = false, rate_percent = NULL;
DO $$ BEGIN
    IF (SELECT total FROM smartbiz.sales) IS DISTINCT FROM 0.12
        OR (SELECT sum(line_vat) FROM smartbiz.sale_items) IS DISTINCT FROM 0.02
        OR (SELECT cash_received - change_amount FROM smartbiz.cash_tenders) IS DISTINCT FROM 0.12
        OR (SELECT DISTINCT item_name FROM smartbiz.sale_items) IS DISTINCT FROM 'Original display name'
        OR EXISTS (SELECT 1 FROM smartbiz.inventory WHERE quantity <> 0) THEN
        RAISE EXCEPTION 'Completed checkout or receipt snapshots do not match';
    END IF;
END $$;
SELECT pg_temp.expect_error($stmt$ UPDATE smartbiz.invoices SET shop_name = 'Altered' $stmt$, '23514');
SELECT pg_temp.expect_error($stmt$ DELETE FROM smartbiz.stock_movements $stmt$, '23514');
SELECT pg_temp.expect_error($stmt$ UPDATE smartbiz.checkout_idempotency SET normalized_request = '{}' $stmt$, '23514');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.sale_items (tenant_id, branch_id, sale_id, variant_id, item_name, sku, quantity, unit_price, line_vat)
    SELECT tenant_id, branch_id, sale_id, variant_id, item_name, sku, quantity, unit_price, line_vat
    FROM smartbiz.sale_items WHERE sku = 'SKU-1'
$stmt$, '23514');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.sales (tenant_id, branch_id, created_by, vat_enabled, vat_rate_percent, subtotal, vat)
    SELECT tenant_id, branch_id, created_by, false, 0, 1, 0 FROM smartbiz.sales
$stmt$, '23514');
SELECT pg_temp.expect_error($stmt$
    INSERT INTO smartbiz.checkout_idempotency (tenant_id, branch_id, actor_id, request_key, normalized_request)
    SELECT tenant_id, branch_id, actor_id, 'orphan-checkout', '{}' FROM smartbiz.checkout_idempotency
$stmt$, '23514');

SELECT set_config('smartbiz.tenant_id', '00000000-0000-0000-0000-000000000002', true);
DO $$ BEGIN
    IF (SELECT array_agg(name) FROM smartbiz.products) IS DISTINCT FROM ARRAY['Product B']
        OR (SELECT quantity FROM smartbiz.inventory) IS DISTINCT FROM 1
        OR EXISTS (SELECT FROM smartbiz.sales UNION ALL SELECT FROM smartbiz.invoices
                   UNION ALL SELECT FROM smartbiz.cash_tenders UNION ALL SELECT FROM smartbiz.checkout_idempotency) THEN
        RAISE EXCEPTION 'Tenant B saw data or inventory changes from tenant A';
    END IF;
END $$;

SET LOCAL enable_seqscan = off;
EXPLAIN (COSTS OFF) SELECT id FROM smartbiz.sales
WHERE tenant_id = '00000000-0000-0000-0000-000000000002' AND branch_id = '00000000-0000-0000-0000-000000000022'
    AND completed_at >= TIMESTAMPTZ '2026-12-20 18:00:00+00' AND completed_at < TIMESTAMPTZ '2026-12-21 18:00:00+00'
ORDER BY completed_at DESC, id;

ROLLBACK;
\echo P04 database integrity and tenant isolation assertions passed.
