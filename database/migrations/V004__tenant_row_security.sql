CREATE FUNCTION smartbiz.current_tenant_id() RETURNS uuid
LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
    SELECT NULLIF(current_setting('smartbiz.tenant_id', true), '')::uuid
$$;

-- An authenticated server operation sets its verified tenant on the transaction.
-- The runtime database role must not own these tables or have BYPASSRLS.
DO $$
DECLARE
    table_name text;
BEGIN
    FOREACH table_name IN ARRAY ARRAY[
        'branches', 'branch_vat_settings', 'products', 'product_variants', 'inventory',
        'sales', 'sale_items', 'invoices', 'cash_tenders', 'stock_movements', 'checkout_idempotency'
    ] LOOP
        EXECUTE format('ALTER TABLE smartbiz.%I ENABLE ROW LEVEL SECURITY', table_name);
        EXECUTE format(
            'CREATE POLICY tenant_rows ON smartbiz.%I
                USING (tenant_id = smartbiz.current_tenant_id())
                WITH CHECK (tenant_id = smartbiz.current_tenant_id())',
            table_name
        );
    END LOOP;
END;
$$;
