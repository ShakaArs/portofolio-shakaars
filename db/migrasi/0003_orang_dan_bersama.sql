-- Orang-orang di peron, kalimat sebelum perjalanan, dan foto wisuda.
-- Isi yang sudah diubah lewat admin dibiarkan.

ALTER TABLE stasiun ADD COLUMN orang TEXT NOT NULL DEFAULT 'teman';

UPDATE stasiun SET orang = 'wisuda' WHERE id = 'udinus';
UPDATE stasiun SET orang = 'organisasi' WHERE id = 'bem';
UPDATE stasiun SET orang = 'pengabdian' WHERE id = 'ppk';
UPDATE stasiun SET orang = 'koding' WHERE id = 'bengkod';
UPDATE stasiun SET orang = 'belajar' WHERE id = 'apple';
UPDATE stasiun SET orang = 'kantor' WHERE id = 'lldikti';
UPDATE stasiun SET orang = 'tim' WHERE id = 'indosat';

UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama', json_object(
  'awal', 'Selama perjalanan, banyak yang terlibat.',
  'bersama', 'Kita bersama sampai di pemberhentian yang sama.',
  'berpisah', 'Setelah itu, kita melanjutkan perjalanan masing-masing.',
  'penutup', 'Maknai setiap perjalanan.'
))
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama') IS NULL;

-- Foto wisuda hanya dipasang kalau dinding kenangan UDINUS masih kosong
INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'udinus', 'kenangan', 0, '/img/foto/udinus-wisuda.webp', '/img/foto/udinus-wisuda-k.webp', 'Wisuda ke-83 Universitas Dian Nuswantoro, 2025', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'udinus')
  AND NOT EXISTS (SELECT 1 FROM foto WHERE stasiun_id = 'udinus' AND kelompok = 'kenangan');
