-- logical FK: persembahans.pic_contact_id → contacts.id (checked in the service, no DB constraint)
-- NULL only for rows saved before 014; every save sets it. A deleted contact leaves the id in place and the read shows no PIC.
ALTER TABLE persembahans ADD COLUMN IF NOT EXISTS pic_contact_id BIGINT NULL;
CREATE INDEX IF NOT EXISTS idx_persembahans_pic_contact_id ON persembahans (pic_contact_id);
-- Dropped without carrying data over: nothing is deployed yet (05 §6).
ALTER TABLE persembahans DROP COLUMN IF EXISTS pic, DROP COLUMN IF EXISTS pic_phone;
