-- Jadwal tiap perjalanan sampai bulannya, dan lokasinya. Waktu selesai yang kosong berarti masih berjalan.

ALTER TABLE stasiun ADD COLUMN mulai TEXT NOT NULL DEFAULT '';
ALTER TABLE stasiun ADD COLUMN selesai TEXT NOT NULL DEFAULT '';
ALTER TABLE stasiun ADD COLUMN lokasi TEXT NOT NULL DEFAULT '';

-- Tahun yang sudah tertulis dipakai dulu: tahun pertama jadi mulai, tahun terakhir jadi selesai.
UPDATE stasiun SET mulai = substr(tahun, instr(tahun, '20'), 4)
WHERE substr(tahun, instr(tahun, '20'), 4) GLOB '20[0-9][0-9]';
UPDATE stasiun SET selesai = CASE
  WHEN tahun LIKE '%sekarang%' OR tahun LIKE '%kini%' THEN ''
  WHEN substr(tahun, -4) GLOB '20[0-9][0-9]' THEN substr(tahun, -4)
  ELSE mulai
END;

-- Bulan yang sudah diketahui. Tahun yang sudah diubah lewat admin dibiarkan.
UPDATE stasiun SET selesai = '2025-02' WHERE id = 'udinus' AND tahun = '2021 sampai 2025';
UPDATE stasiun SET mulai = '2023-06', selesai = '2023-09' WHERE id = 'ppk' AND tahun = '2023';
UPDATE stasiun SET mulai = '2025-01', selesai = '2025-06' WHERE id = 'indosat' AND tahun = '2025';
UPDATE stasiun SET mulai = '2026-07', selesai = '2026-07' WHERE id = 'freelance' AND tahun = 'Juli 2026';

UPDATE stasiun SET lokasi = 'Semarang' WHERE id IN ('udinus', 'bem', 'ppk', 'bengkod', 'mustika');
UPDATE stasiun SET lokasi = 'Surabaya' WHERE id IN ('apple', 'lldikti');
UPDATE stasiun SET lokasi = 'Hybrid, lalu jarak jauh' WHERE id = 'indosat';
UPDATE stasiun SET peran = 'Web Developer (Freelance)' WHERE id = 'freelance' AND peran = 'Web Developer';
