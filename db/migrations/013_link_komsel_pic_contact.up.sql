-- logical FK: komsels.pic_contact_id → contacts.id (checked in the service, no DB constraint)
-- NULL only for rows saved before 013; every save sets it. A deleted contact leaves the id in place and reads as no PIC.
ALTER TABLE komsels ADD COLUMN IF NOT EXISTS pic_contact_id BIGINT NULL;
CREATE INDEX IF NOT EXISTS idx_komsels_pic_contact_id ON komsels (pic_contact_id);
-- Dropped without carrying data over: nothing is deployed yet, so the usual two-step drop is skipped.
ALTER TABLE komsels DROP COLUMN IF EXISTS pic;
