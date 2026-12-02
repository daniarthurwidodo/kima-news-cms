-- Demo renungan images (16:9, stored like an upload from the CMS). Safe to run again: only rows without one are touched.
UPDATE renungan
SET image_url = '/uploads/renungan-' || (1 + ((id - 1) % 3)) || '.jpg',
    updated_at = now()
WHERE deleted_at IS NULL AND (image_url IS NULL OR image_url = '');
