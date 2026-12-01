-- false hides the contact from the public Contacts tab; it stays pickable as a PIC (04, 05).
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS is_listed BOOLEAN NOT NULL DEFAULT true;
