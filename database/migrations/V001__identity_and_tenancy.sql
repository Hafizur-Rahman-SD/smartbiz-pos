REVOKE ALL ON SCHEMA smartbiz FROM PUBLIC;

CREATE TABLE smartbiz.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE CHECK (email <> '' AND email = lower(btrim(email))),
    password_digest text CHECK (password_digest <> ''),
    email_verified_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE smartbiz.provider_identities (
    issuer text NOT NULL CHECK (btrim(issuer) <> ''),
    subject text NOT NULL CHECK (btrim(subject) <> ''),
    user_id uuid NOT NULL REFERENCES smartbiz.users (id),
    linked_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (issuer, subject),
    UNIQUE (user_id, issuer)
);

CREATE TABLE smartbiz.user_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES smartbiz.users (id),
    session_digest bytea NOT NULL UNIQUE CHECK (octet_length(session_digest) > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    revoked_at timestamptz CHECK (revoked_at >= created_at)
);

CREATE INDEX user_sessions_user_idx ON smartbiz.user_sessions (user_id, created_at DESC);

CREATE TABLE smartbiz.identity_challenges (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES smartbiz.users (id),
    purpose text NOT NULL CHECK (purpose IN ('VERIFY_EMAIL', 'RESET_PASSWORD')),
    token_digest bytea NOT NULL UNIQUE CHECK (octet_length(token_digest) > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    consumed_at timestamptz CHECK (consumed_at >= created_at AND consumed_at < expires_at)
);

CREATE INDEX identity_challenges_user_idx ON smartbiz.identity_challenges (user_id, purpose);

CREATE TABLE smartbiz.organizations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE smartbiz.branches (
    tenant_id uuid NOT NULL REFERENCES smartbiz.organizations (id),
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (tenant_id, id),
    CONSTRAINT branches_one_selling_location UNIQUE (tenant_id)
);

CREATE TABLE smartbiz.memberships (
    tenant_id uuid NOT NULL REFERENCES smartbiz.organizations (id),
    user_id uuid NOT NULL REFERENCES smartbiz.users (id),
    role text NOT NULL CHECK (role IN ('OWNER', 'CASHIER')),
    created_at timestamptz NOT NULL DEFAULT now(),
    revoked_at timestamptz CHECK (revoked_at >= created_at),
    PRIMARY KEY (tenant_id, user_id)
);

CREATE INDEX memberships_user_idx ON smartbiz.memberships (user_id, tenant_id);

CREATE TABLE smartbiz.staff_invitations (
    tenant_id uuid NOT NULL,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    created_by uuid NOT NULL,
    email text NOT NULL CHECK (email <> '' AND email = lower(btrim(email))),
    role text NOT NULL DEFAULT 'CASHIER' CHECK (role = 'CASHIER'),
    token_digest bytea NOT NULL UNIQUE CHECK (octet_length(token_digest) > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL CHECK (expires_at > created_at),
    accepted_at timestamptz CHECK (accepted_at >= created_at AND accepted_at < expires_at),
    revoked_at timestamptz CHECK (revoked_at >= created_at),
    PRIMARY KEY (tenant_id, id),
    FOREIGN KEY (tenant_id, created_by) REFERENCES smartbiz.memberships (tenant_id, user_id),
    CHECK (num_nonnulls(accepted_at, revoked_at) <= 1)
);

CREATE INDEX staff_invitations_sender_idx ON smartbiz.staff_invitations (tenant_id, created_by);

CREATE TABLE smartbiz.email_delivery_jobs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id uuid UNIQUE REFERENCES smartbiz.identity_challenges (id),
    tenant_id uuid,
    invitation_id uuid,
    protected_payload bytea,
    available_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    finished_at timestamptz,
    UNIQUE (tenant_id, invitation_id),
    FOREIGN KEY (tenant_id, invitation_id) REFERENCES smartbiz.staff_invitations (tenant_id, id) MATCH FULL,
    CHECK (num_nonnulls(challenge_id, invitation_id) = 1),
    CHECK ((finished_at IS NULL) = (protected_payload IS NOT NULL))
);

CREATE INDEX email_delivery_jobs_ready_idx ON smartbiz.email_delivery_jobs (available_at, id)
    WHERE finished_at IS NULL;
