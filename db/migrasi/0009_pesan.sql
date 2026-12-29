-- Pesan dari pengunjung, notifikasi WhatsApp, dan tautan di bawah halaman.

CREATE TABLE pesan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  kontak TEXT NOT NULL,
  isi TEXT NOT NULL,
  saat INTEGER NOT NULL,
  dibaca INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX pesan_saat ON pesan (saat);

-- Hanya satu baris. Dipisah dari tabel pengaturan karena tabel itu dibaca halaman depan.
CREATE TABLE notifikasi (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  aktif INTEGER NOT NULL DEFAULT 0,
  layanan TEXT NOT NULL,
  nomor TEXT NOT NULL,
  token TEXT NOT NULL,
  terakhir INTEGER NOT NULL DEFAULT 0,
  galat TEXT NOT NULL DEFAULT ''
);

-- Blogspot sudah tidak dipakai. Tautan lain yang ditambahkan lewat admin tidak ikut terhapus.
UPDATE pengaturan SET nilai = json_set(nilai, '$.tautan', json((
  SELECT json_group_array(json(t.value)) FROM json_each(pengaturan.nilai, '$.tautan') AS t
  WHERE json_extract(t.value, '$.url') NOT LIKE '%blogspot.com%'
)))
WHERE kunci = 'profil';

-- Kalau masih tautan bawaan, urutannya jadi GitHub, Instagram, LinkedIn
UPDATE pengaturan SET nilai = json_set(nilai, '$.tautan', json_array(
  json_object('teks', 'GitHub', 'url', 'https://github.com/ShakaArs'),
  json_object('teks', 'Instagram', 'url', 'https://www.instagram.com/shaka_ars/'),
  json_object('teks', 'LinkedIn', 'url', 'https://www.linkedin.com/in/shaka-arisya/')
))
WHERE kunci = 'profil'
  AND json_array_length(nilai, '$.tautan') = 2
  AND json_extract(nilai, '$.tautan[0].url') = 'https://www.linkedin.com/in/shaka-arisya-3b92601a7/'
  AND json_extract(nilai, '$.tautan[1].url') = 'https://github.com/ShakaArs';
