CREATE TABLE feature_flags (
  id BIGSERIAL PRIMARY KEY,
  key VARCHAR(50) NOT NULL,                  -- matches FEATURE_FLAG constants in both apps
  label VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL,         -- what turning it off hides
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  -- logical FK: feature_flags.updated_by_admin_user_id → admin_users.id. NULL = never changed by an admin (seeded)
  updated_by_admin_user_id BIGINT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE UNIQUE INDEX uq_feature_flags_key ON feature_flags (key);   -- technical: lookup key
CREATE INDEX idx_feature_flags_updated_by_admin_user_id ON feature_flags (updated_by_admin_user_id);

INSERT INTO feature_flags (key, label, description) VALUES
  ('renungan', 'Renungan', 'Kartu renungan di Home dan layar renungan'),
  ('prayer_request', 'Prayer Request', 'Form permohonan doa di tab Community'),
  ('komsel', 'Komsel', 'Daftar komsel di tab Community'),
  ('persembahan', 'Persembahan', 'Tab Giving'),
  ('resources', 'Warta & Kotbah', 'Tab Resources dan rail di Home'),
  ('contacts', 'Contacts', 'Tab Contacts');
