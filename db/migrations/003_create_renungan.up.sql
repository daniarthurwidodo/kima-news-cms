CREATE TABLE renungan (
  id BIGSERIAL PRIMARY KEY,
  date DATE NOT NULL,                 -- one per date, enforced in service
  judul VARCHAR(200) NOT NULL,
  ayat VARCHAR(100) NOT NULL,         -- reference, e.g. "Yohanes 3:16"
  isi_ayat TEXT NOT NULL,             -- verse text
  deskripsi TEXT NOT NULL,            -- devotion body
  image_url VARCHAR(2048) NULL,       -- NULL = no image (image is optional)
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);

CREATE INDEX idx_renungan_date ON renungan (date);
