CREATE TABLE persembahans (
  id BIGSERIAL PRIMARY KEY,
  jenis VARCHAR(100) NOT NULL,          -- jenis persembahan, e.g. 'Persepuluhan'
  pic VARCHAR(100) NOT NULL,            -- person in charge (name)
  pic_phone VARCHAR(20) NOT NULL,       -- 'no pic', stored +62…
  account_number VARCHAR(30) NOT NULL,  -- 'no rek', digits only
  bank_name VARCHAR(50) NOT NULL,
  account_holder VARCHAR(100) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,    -- admin controls display order
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_persembahans_sort_order ON persembahans (sort_order);
