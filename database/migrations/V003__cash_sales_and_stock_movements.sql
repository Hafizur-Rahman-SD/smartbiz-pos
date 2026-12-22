CREATE TABLE smartbiz.sales (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    created_by uuid NOT NULL,
    currency text NOT NULL DEFAULT 'BDT' CHECK (currency = 'BDT'),
    vat_enabled boolean NOT NULL,
    vat_rate_percent numeric(7, 4) NOT NULL CHECK (vat_rate_percent BETWEEN 0 AND 100),
    subtotal numeric(22, 2) NOT NULL CHECK (subtotal >= 0 AND subtotal <> 'NaN'::numeric),
    vat numeric(22, 2) NOT NULL CHECK (vat >= 0 AND vat <> 'NaN'::numeric),
    total numeric(22, 2) GENERATED ALWAYS AS (subtotal + vat) STORED,
    completed_at timestamptz,
    PRIMARY KEY (tenant_id, branch_id, id),
    UNIQUE (tenant_id, branch_id, id, created_by),
    FOREIGN KEY (tenant_id, branch_id) REFERENCES smartbiz.branches (tenant_id, id),
    FOREIGN KEY (tenant_id, created_by) REFERENCES smartbiz.memberships (tenant_id, user_id),
    CHECK (vat_enabled OR (vat_rate_percent = 0 AND vat = 0))
);

CREATE INDEX sales_branch_date_idx ON smartbiz.sales (tenant_id, branch_id, completed_at DESC, id)
    WHERE completed_at IS NOT NULL;
CREATE INDEX sales_actor_idx ON smartbiz.sales (tenant_id, created_by);

CREATE TABLE smartbiz.sale_items (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    sale_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    item_name text NOT NULL CHECK (btrim(item_name) <> ''),
    sku text NOT NULL CHECK (btrim(sku) <> ''),
    quantity bigint NOT NULL CHECK (quantity > 0),
    unit_price numeric(18, 2) NOT NULL CHECK (unit_price >= 0 AND unit_price <> 'NaN'::numeric),
    unit_cost numeric(18, 2) CHECK (unit_cost >= 0 AND unit_cost <> 'NaN'::numeric),
    line_subtotal numeric(22, 2) GENERATED ALWAYS AS (unit_price * quantity) STORED,
    line_vat numeric(22, 2) NOT NULL CHECK (line_vat >= 0 AND line_vat <> 'NaN'::numeric),
    line_total numeric(22, 2) GENERATED ALWAYS AS (unit_price * quantity + line_vat) STORED,
    PRIMARY KEY (tenant_id, branch_id, sale_id, variant_id),
    FOREIGN KEY (tenant_id, branch_id, sale_id) REFERENCES smartbiz.sales (tenant_id, branch_id, id),
    FOREIGN KEY (tenant_id, variant_id) REFERENCES smartbiz.product_variants (tenant_id, id)
);

CREATE INDEX sale_items_variant_idx ON smartbiz.sale_items (tenant_id, variant_id);

CREATE TABLE smartbiz.invoices (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    sale_id uuid NOT NULL,
    invoice_number text NOT NULL CHECK (btrim(invoice_number) <> ''),
    shop_name text NOT NULL CHECK (btrim(shop_name) <> ''),
    PRIMARY KEY (tenant_id, branch_id, sale_id),
    UNIQUE (tenant_id, invoice_number),
    FOREIGN KEY (tenant_id, branch_id, sale_id) REFERENCES smartbiz.sales (tenant_id, branch_id, id)
);

CREATE TABLE smartbiz.cash_tenders (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    sale_id uuid NOT NULL,
    cash_received numeric(22, 2) NOT NULL CHECK (cash_received >= 0 AND cash_received <> 'NaN'::numeric),
    change_amount numeric(22, 2) NOT NULL CHECK (change_amount BETWEEN 0 AND cash_received),
    PRIMARY KEY (tenant_id, branch_id, sale_id),
    FOREIGN KEY (tenant_id, branch_id, sale_id) REFERENCES smartbiz.sales (tenant_id, branch_id, id)
);

CREATE TABLE smartbiz.stock_movements (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    branch_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    actor_id uuid NOT NULL,
    kind text NOT NULL CHECK (kind IN ('STOCK_IN', 'ADJUSTMENT', 'CASH_SALE')),
    quantity_delta bigint NOT NULL CHECK (quantity_delta <> 0),
    reason text CHECK (btrim(reason) <> ''),
    request_key text CHECK (btrim(request_key) <> '' AND length(request_key) <= 128),
    sale_id uuid,
    occurred_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, id),
    UNIQUE (tenant_id, request_key),
    FOREIGN KEY (tenant_id, branch_id, variant_id) REFERENCES smartbiz.inventory (tenant_id, branch_id, variant_id),
    FOREIGN KEY (tenant_id, actor_id) REFERENCES smartbiz.memberships (tenant_id, user_id),
    FOREIGN KEY (tenant_id, branch_id, sale_id, variant_id)
        REFERENCES smartbiz.sale_items (tenant_id, branch_id, sale_id, variant_id),
    FOREIGN KEY (tenant_id, branch_id, sale_id, actor_id)
        REFERENCES smartbiz.sales (tenant_id, branch_id, id, created_by),
    CHECK (
        (kind = 'STOCK_IN' AND quantity_delta > 0 AND sale_id IS NULL AND request_key IS NOT NULL)
        OR (kind = 'ADJUSTMENT' AND reason IS NOT NULL AND sale_id IS NULL AND request_key IS NOT NULL)
        OR (kind = 'CASH_SALE' AND quantity_delta < 0 AND sale_id IS NOT NULL AND request_key IS NULL)
    )
);

CREATE UNIQUE INDEX stock_movements_sale_variant_uq
    ON smartbiz.stock_movements (tenant_id, branch_id, sale_id, variant_id) WHERE sale_id IS NOT NULL;
CREATE INDEX stock_movements_inventory_date_idx
    ON smartbiz.stock_movements (tenant_id, branch_id, variant_id, occurred_at DESC, id);
CREATE INDEX stock_movements_branch_date_idx
    ON smartbiz.stock_movements (tenant_id, branch_id, occurred_at DESC, id);
CREATE INDEX stock_movements_actor_idx ON smartbiz.stock_movements (tenant_id, actor_id);

CREATE TABLE smartbiz.checkout_idempotency (
    tenant_id uuid NOT NULL,
    operation text NOT NULL DEFAULT 'CASH_CHECKOUT' CHECK (operation = 'CASH_CHECKOUT'),
    request_key text NOT NULL CHECK (btrim(request_key) <> '' AND length(request_key) <= 128),
    branch_id uuid NOT NULL,
    actor_id uuid NOT NULL,
    normalized_request jsonb NOT NULL CHECK (jsonb_typeof(normalized_request) = 'object'),
    sale_id uuid,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, operation, request_key),
    UNIQUE (tenant_id, branch_id, sale_id),
    FOREIGN KEY (tenant_id, branch_id) REFERENCES smartbiz.branches (tenant_id, id),
    FOREIGN KEY (tenant_id, actor_id) REFERENCES smartbiz.memberships (tenant_id, user_id),
    FOREIGN KEY (tenant_id, branch_id, sale_id, actor_id) REFERENCES smartbiz.sales (tenant_id, branch_id, id, created_by)
);

CREATE INDEX checkout_idempotency_actor_idx ON smartbiz.checkout_idempotency (tenant_id, actor_id);

CREATE FUNCTION smartbiz.reject_history_edit() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
    RAISE EXCEPTION 'Ledger and receipt records are immutable' USING ERRCODE = '23514';
END;
$$;

CREATE TRIGGER sale_items_immutable BEFORE UPDATE OR DELETE ON smartbiz.sale_items
    FOR EACH ROW EXECUTE FUNCTION smartbiz.reject_history_edit();
CREATE TRIGGER invoices_immutable BEFORE UPDATE OR DELETE ON smartbiz.invoices
    FOR EACH ROW EXECUTE FUNCTION smartbiz.reject_history_edit();
CREATE TRIGGER cash_tenders_immutable BEFORE UPDATE OR DELETE ON smartbiz.cash_tenders
    FOR EACH ROW EXECUTE FUNCTION smartbiz.reject_history_edit();
CREATE TRIGGER stock_movements_immutable BEFORE UPDATE OR DELETE ON smartbiz.stock_movements
    FOR EACH ROW EXECUTE FUNCTION smartbiz.reject_history_edit();

CREATE FUNCTION smartbiz.require_open_sale() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
    IF NEW.sale_id IS NOT NULL THEN
        PERFORM 1 FROM smartbiz.sales
        WHERE tenant_id = NEW.tenant_id AND branch_id = NEW.branch_id AND id = NEW.sale_id
            AND completed_at IS NULL FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Sale does not exist or is already completed' USING ERRCODE = '23514';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER sale_items_require_open_sale BEFORE INSERT ON smartbiz.sale_items
    FOR EACH ROW EXECUTE FUNCTION smartbiz.require_open_sale();
CREATE TRIGGER invoices_require_open_sale BEFORE INSERT ON smartbiz.invoices
    FOR EACH ROW EXECUTE FUNCTION smartbiz.require_open_sale();
CREATE TRIGGER cash_tenders_require_open_sale BEFORE INSERT ON smartbiz.cash_tenders
    FOR EACH ROW EXECUTE FUNCTION smartbiz.require_open_sale();
CREATE TRIGGER stock_movements_require_open_sale BEFORE INSERT ON smartbiz.stock_movements
    FOR EACH ROW EXECUTE FUNCTION smartbiz.require_open_sale();

CREATE TRIGGER completed_sales_immutable BEFORE UPDATE OR DELETE ON smartbiz.sales
    FOR EACH ROW WHEN (OLD.completed_at IS NOT NULL) EXECUTE FUNCTION smartbiz.reject_history_edit();
CREATE TRIGGER checkout_keys_no_delete BEFORE DELETE ON smartbiz.checkout_idempotency
    FOR EACH ROW EXECUTE FUNCTION smartbiz.reject_history_edit();
CREATE TRIGGER completed_checkout_keys_immutable BEFORE UPDATE ON smartbiz.checkout_idempotency
    FOR EACH ROW WHEN (OLD.sale_id IS NOT NULL) EXECUTE FUNCTION smartbiz.reject_history_edit();

CREATE FUNCTION smartbiz.check_cash_sale_completion() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
    sale smartbiz.sales%ROWTYPE;
    item_count bigint;
    items_subtotal numeric;
    items_vat numeric;
    valid_items boolean;
BEGIN
    SELECT * INTO STRICT sale FROM smartbiz.sales
    WHERE tenant_id = NEW.tenant_id AND branch_id = NEW.branch_id AND id = NEW.id;

    SELECT count(*), sum(i.line_subtotal), sum(i.line_vat),
        bool_and(
            i.line_vat = round(i.line_subtotal * sale.vat_rate_percent / 100, 2)
            AND m.quantity_delta IS NOT NULL AND m.quantity_delta = -i.quantity
        )
    INTO item_count, items_subtotal, items_vat, valid_items
    FROM smartbiz.sale_items i
    LEFT JOIN smartbiz.stock_movements m USING (tenant_id, branch_id, sale_id, variant_id)
    WHERE i.tenant_id = sale.tenant_id AND i.branch_id = sale.branch_id AND i.sale_id = sale.id;

    IF sale.completed_at IS NULL OR item_count = 0 OR NOT valid_items
        OR items_subtotal <> sale.subtotal OR items_vat <> sale.vat
        OR NOT EXISTS (SELECT 1 FROM smartbiz.invoices
                       WHERE (tenant_id, branch_id, sale_id) = (sale.tenant_id, sale.branch_id, sale.id))
        OR NOT EXISTS (SELECT 1 FROM smartbiz.cash_tenders
                       WHERE (tenant_id, branch_id, sale_id) = (sale.tenant_id, sale.branch_id, sale.id)
                           AND cash_received - change_amount = sale.total)
        OR NOT EXISTS (SELECT 1 FROM smartbiz.checkout_idempotency
                       WHERE (tenant_id, branch_id, sale_id) = (sale.tenant_id, sale.branch_id, sale.id)) THEN
        RAISE EXCEPTION 'Cash sale, receipt, tender, checkout key and stock ledger must balance at commit'
            USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER cash_sale_complete AFTER INSERT ON smartbiz.sales
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION smartbiz.check_cash_sale_completion();

CREATE FUNCTION smartbiz.check_checkout_claim_completion() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM smartbiz.checkout_idempotency
                   WHERE (tenant_id, operation, request_key) = (NEW.tenant_id, NEW.operation, NEW.request_key)
                       AND sale_id IS NOT NULL) THEN
        RAISE EXCEPTION 'A committed checkout key must reference its sale' USING ERRCODE = '23514';
    END IF;
    RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER checkout_claim_complete AFTER INSERT ON smartbiz.checkout_idempotency
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION smartbiz.check_checkout_claim_completion();
