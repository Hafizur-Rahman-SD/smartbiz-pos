CREATE TABLE smartbiz.branch_vat_settings (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    enabled boolean NOT NULL,
    rate_percent numeric(7, 4),
    updated_by uuid NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, branch_id),
    FOREIGN KEY (tenant_id, branch_id) REFERENCES smartbiz.branches (tenant_id, id),
    FOREIGN KEY (tenant_id, updated_by) REFERENCES smartbiz.memberships (tenant_id, user_id),
    CHECK ((enabled AND rate_percent IS NOT NULL AND rate_percent BETWEEN 0 AND 100)
        OR (NOT enabled AND rate_percent IS NULL))
);

CREATE INDEX branch_vat_settings_actor_idx ON smartbiz.branch_vat_settings (tenant_id, updated_by);

CREATE TABLE smartbiz.products (
    tenant_id uuid NOT NULL REFERENCES smartbiz.organizations (id),
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    archived_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, id)
);

CREATE INDEX products_active_name_idx ON smartbiz.products (tenant_id, lower(name), id)
    WHERE archived_at IS NULL;

CREATE TABLE smartbiz.product_variants (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    sku text NOT NULL CHECK (sku <> '' AND sku = btrim(sku)),
    barcode text CHECK (barcode <> '' AND barcode = btrim(barcode)),
    name text CHECK (btrim(name) <> ''),
    unit_price numeric(18, 2) NOT NULL CHECK (unit_price >= 0 AND unit_price <> 'NaN'::numeric),
    unit_cost numeric(18, 2) CHECK (unit_cost >= 0 AND unit_cost <> 'NaN'::numeric),
    low_stock_threshold bigint NOT NULL DEFAULT 0 CHECK (low_stock_threshold >= 0),
    archived_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, id),
    UNIQUE (tenant_id, sku),
    UNIQUE (tenant_id, barcode),
    FOREIGN KEY (tenant_id, product_id) REFERENCES smartbiz.products (tenant_id, id)
);

CREATE INDEX product_variants_product_idx ON smartbiz.product_variants (tenant_id, product_id);

CREATE TABLE smartbiz.inventory (
    tenant_id uuid NOT NULL,
    branch_id uuid NOT NULL,
    variant_id uuid NOT NULL,
    quantity bigint NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, branch_id, variant_id),
    FOREIGN KEY (tenant_id, branch_id) REFERENCES smartbiz.branches (tenant_id, id),
    FOREIGN KEY (tenant_id, variant_id) REFERENCES smartbiz.product_variants (tenant_id, id)
);

CREATE INDEX inventory_variant_idx ON smartbiz.inventory (tenant_id, variant_id);
