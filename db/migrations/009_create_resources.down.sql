DROP INDEX IF EXISTS idx_resources_judul_trgm;
DROP INDEX IF EXISTS idx_resources_type_tanggal;
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS resource_types;
-- pg_trgm stays installed: other migrations may rely on it and dropping a shared extension is destructive.
