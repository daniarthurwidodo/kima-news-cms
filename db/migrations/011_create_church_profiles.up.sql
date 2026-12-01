-- Single-row table: the one profile is seeded here; admins only edit it (no create or delete).
CREATE TABLE church_profiles (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  logo_url VARCHAR(2048) NULL,        -- NULL = no logo
  address VARCHAR(255) NULL,          -- NULL = not shown
  maps_url VARCHAR(2048) NULL,        -- NULL = address not tappable
  youtube_url VARCHAR(2048) NULL,     -- NULL = link hidden (same for the links below)
  instagram_url VARCHAR(2048) NULL,
  facebook_url VARCHAR(2048) NULL,
  website_url VARCHAR(2048) NULL,
  whatsapp_number VARCHAR(20) NULL,   -- stored +62…, normalised by phoneSchema in the service
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
INSERT INTO church_profiles (name) VALUES ('Kima');
