CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE resource_types (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(20) NOT NULL,     -- 'warta', 'kotbah'
  label VARCHAR(50) NOT NULL,    -- 'Warta', 'Kotbah'
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE UNIQUE INDEX uq_resource_types_code ON resource_types (code); -- technical: lookup key
INSERT INTO resource_types (code, label) VALUES ('warta', 'Warta'), ('kotbah', 'Kotbah');

-- logical FK: resources.resource_type_id → resource_types.id (enforced in service)
CREATE TABLE resources (
  id BIGSERIAL PRIMARY KEY,
  resource_type_id BIGINT NOT NULL,
  judul VARCHAR(200) NOT NULL,
  tanggal DATE NOT NULL,
  youtube_url VARCHAR(2048) NOT NULL,
  youtube_video_id VARCHAR(20) NOT NULL,   -- parsed on write; drives the thumbnail
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ NULL DEFAULT NULL
);
CREATE INDEX idx_resources_type_tanggal ON resources (resource_type_id, tanggal DESC);
CREATE INDEX idx_resources_judul_trgm ON resources USING gin (judul gin_trgm_ops);
