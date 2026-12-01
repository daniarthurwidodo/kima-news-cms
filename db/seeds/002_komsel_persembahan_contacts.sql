-- Demo rows for Contacts (07), Komsel (04) and Persembahan (05). Safe to run again: rows are matched on their natural key.
-- Contacts go first: komsel and persembahan PICs link to them by name (07 §6, 04 §6, 05 §6).
-- Komsel leaders and the misi PIC are hidden from the Contacts tab (is_listed = false).
INSERT INTO contacts (name, role, mobile_number, sort_order, is_listed)
SELECT v.name, v.role, v.mobile_number, v.sort_order, v.is_listed
FROM (VALUES
  ('Pdt. Daniel Situmorang', 'Gembala Sidang', '+628111222333', 1, true),
  ('Pdt. Esther Manurung', 'Wakil Gembala', '+628111222334', 2, true),
  ('Yohana Sitohang', 'Sekretariat', '+628123450001', 3, true),
  ('Budi Santoso', 'Bendahara', '+628123450002', 4, true),
  ('Ruth Aruan', 'Diakonia', '+628123450003', 5, true),
  ('Markus Tambunan', 'Diakon Misi', '+628123450004', 6, false),
  ('Yohanes Pratama', 'PIC Komsel', '+628123450011', 10, false),
  ('Maria Simanjuntak', 'PIC Komsel', '+628123450012', 10, false),
  ('Andreas Wijaya', 'PIC Komsel', '+628123450013', 10, false),
  ('Ruth Hutapea', 'PIC Komsel', '+628123450014', 10, false),
  ('Stefanus Lumban', 'PIC Komsel', '+628123450015', 10, false),
  ('Debora Sihombing', 'PIC Komsel', '+628123450016', 10, false)
) AS v(name, role, mobile_number, sort_order, is_listed)
WHERE NOT EXISTS (SELECT 1 FROM contacts live WHERE live.name = v.name AND live.deleted_at IS NULL);

INSERT INTO komsels (code, name, pic_contact_id, location)
SELECT v.code, v.name, pic.id, v.location
FROM (VALUES
  ('KS-01', 'Komsel Sukacita', 'Yohanes Pratama', 'Jl. Melati No. 12, Jakarta Barat'),
  ('KS-02', 'Komsel Damai Sejahtera', 'Maria Simanjuntak', 'Jl. Kenanga No. 8, Jakarta Pusat'),
  ('KS-03', 'Komsel Kasih Karunia', 'Andreas Wijaya', 'Jl. Anggrek No. 21, Jakarta Selatan'),
  ('KS-04', 'Komsel Terang Dunia', 'Ruth Hutapea', 'Jl. Cempaka No. 5, Jakarta Timur'),
  ('KS-05', 'Komsel Bait Allah', 'Stefanus Lumban', 'Jl. Mawar No. 17, Jakarta Utara'),
  ('KS-06', 'Komsel Generasi Baru', 'Debora Sihombing', 'Jl. Flamboyan No. 3, Tangerang')
) AS v(code, name, pic_name, location)
LEFT JOIN LATERAL (
  SELECT c.id FROM contacts c WHERE c.name = v.pic_name AND c.deleted_at IS NULL ORDER BY c.id LIMIT 1
) pic ON true
WHERE NOT EXISTS (SELECT 1 FROM komsels live WHERE live.code = v.code AND live.deleted_at IS NULL);

INSERT INTO persembahans (jenis, pic_contact_id, account_number, bank_name, account_holder, sort_order)
SELECT v.jenis, pic.id, v.account_number, v.bank_name, v.account_holder, v.sort_order
FROM (VALUES
  ('Persepuluhan', 'Budi Santoso', '1234567890', 'BCA', 'GKI Kima News', 1),
  ('Pembangunan', 'Yohana Sitohang', '9876543210', 'Mandiri', 'GKI Kima News', 2),
  ('Misi dan Penginjilan', 'Markus Tambunan', '5556667778', 'BNI', 'GKI Kima News', 3),
  ('Diakonia', 'Ruth Aruan', '1112223334', 'BRI', 'GKI Kima News', 4)
) AS v(jenis, pic_name, account_number, bank_name, account_holder, sort_order)
LEFT JOIN LATERAL (
  SELECT c.id FROM contacts c WHERE c.name = v.pic_name AND c.deleted_at IS NULL ORDER BY c.id LIMIT 1
) pic ON true
WHERE NOT EXISTS (
  SELECT 1 FROM persembahans live
  WHERE live.jenis = v.jenis AND live.bank_name = v.bank_name AND live.deleted_at IS NULL
);
