CREATE TABLE komsels (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL,          -- "komsel id" shown to users, e.g. "KS-01"; unique among live rows, enforced in service
  name VARCHAR(100) NOT NULL,
  pic VARCHAR(100) NOT NULL,          -- person in charge (name)
  location VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_komsels_code ON komsels (code);
CREATE INDEX idx_komsels_name ON komsels (name);
