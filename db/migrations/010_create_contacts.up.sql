CREATE TABLE contacts (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,         -- free text, e.g. 'Gembala', 'Sekretariat'
  mobile_number VARCHAR(20) NOT NULL, -- stored +62…, normalised by phoneSchema in the service
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_contacts_sort_order ON contacts (sort_order);
