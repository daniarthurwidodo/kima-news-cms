-- lookup instead of ENUM
CREATE TABLE prayer_request_statuses (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL,       -- matches PRAYER_STATUS in the CMS
  label VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE UNIQUE INDEX uq_prayer_request_statuses_code ON prayer_request_statuses (code); -- technical: lookup key
INSERT INTO prayer_request_statuses (code, label) VALUES ('new', 'Baru'), ('prayed', 'Sudah didoakan');

-- logical FK: prayer_requests.status_id → prayer_request_statuses.id (enforced in service)
CREATE TABLE prayer_requests (
  id BIGSERIAL PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  deskripsi TEXT NOT NULL,
  status_id BIGINT NOT NULL,
  submitter_hash CHAR(64) NOT NULL,   -- sha256(ip + PRAYER_HASH_SALT); rate limit only, not identity
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_prayer_requests_status_id ON prayer_requests (status_id);
CREATE INDEX idx_prayer_requests_submitter_hash_created_at ON prayer_requests (submitter_hash, created_at);
CREATE INDEX idx_prayer_requests_created_at ON prayer_requests (created_at);
