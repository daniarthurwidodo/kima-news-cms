-- 90 renungan, one per day, ending today (Asia/Jakarta). Safe to run again: dates that already have one are skipped.
-- Verse text is a placeholder because Bible translations such as TB-LAI are copyrighted.
WITH themes AS (
  SELECT ARRAY[
    'Kasih yang Memulihkan|Yohanes 3:16', 'Tuhan Gembalaku|Mazmur 23:1', 'Percaya Sepenuh Hati|Amsal 3:5',
    'Kekuatan Baru|Yesaya 40:31', 'Rancangan Damai Sejahtera|Yeremia 29:11', 'Turut Bekerja untuk Kebaikan|Roma 8:28',
    'Segala Perkara Dapat Kutanggung|Filipi 4:13', 'Jangan Khawatir|Matius 6:34', 'Marilah Kepada-Ku|Matius 11:28',
    'Jangan Takut|Yesaya 41:10', 'Pelita bagi Kakiku|Mazmur 119:105', 'Kasih itu Sabar|1 Korintus 13:4',
    'Buah Roh|Galatia 5:22', 'Diselamatkan karena Anugerah|Efesus 2:8', 'Iman dan Pengharapan|Ibrani 11:1',
    'Serahkan Kekhawatiranmu|1 Petrus 5:7', 'Bersukacitalah Senantiasa|1 Tesalonika 5:16', 'Kuatkan dan Teguhkan Hatimu|Yosua 1:9',
    'Penolong dalam Kesesakan|Mazmur 46:2', 'Damai yang Melampaui Akal|Filipi 4:7', 'Ciptaan Baru|2 Korintus 5:17',
    'Garam dan Terang|Matius 5:14', 'Pokok Anggur yang Benar|Yohanes 15:5', 'Setia dalam Perkara Kecil|Lukas 16:10',
    'Mengampuni seperti Kristus|Kolose 3:13', 'Rahmat Selalu Baru|Ratapan 3:23', 'Carilah Dahulu Kerajaan-Nya|Matius 6:33',
    'Hikmat dari Allah|Yakobus 1:5', 'Tinggal Tenang|Mazmur 46:11', 'Melayani dengan Kasih|Galatia 5:13'
  ] AS entries
),
days AS (
  SELECT day::date AS date, (row_number() OVER (ORDER BY day))::int AS number
  FROM generate_series(
    (now() AT TIME ZONE 'Asia/Jakarta')::date - 89,
    (now() AT TIME ZONE 'Asia/Jakarta')::date,
    interval '1 day'
  ) AS day
),
planned AS (
  SELECT days.date, themes.entries[1 + ((days.number - 1) % array_length(themes.entries, 1))] AS entry
  FROM days CROSS JOIN themes
)
INSERT INTO renungan (date, judul, ayat, isi_ayat, deskripsi)
SELECT
  planned.date,
  split_part(planned.entry, '|', 1),
  split_part(planned.entry, '|', 2),
  'Isi ayat diisi oleh admin',
  'Renungan contoh tentang "' || split_part(planned.entry, '|', 1) || '". Baca ' || split_part(planned.entry, '|', 2)
    || ', renungkan bagaimana firman itu berbicara kepadamu hari ini, lalu berdoalah.'
FROM planned
WHERE NOT EXISTS (
  SELECT 1 FROM renungan existing WHERE existing.date = planned.date AND existing.deleted_at IS NULL
);
