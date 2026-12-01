-- NULL = no photo; the app draws the initials avatar. Same width as church_profiles.logo_url, which shares the URL rule.
ALTER TABLE contacts ADD COLUMN IF NOT EXISTS photo_url VARCHAR(2048) NULL;
