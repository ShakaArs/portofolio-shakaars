-- Stasiun PT Mustika Jaya Lestari dan Freelance (AkaRaya dK) dengan proyeknya, kalimat pembuka dihapus, dan kalimat perjalanan dirapikan.
-- Isi yang sudah diubah lewat admin dibiarkan. Database yang masih kosong diisi oleh db/isi-awal.ts.

UPDATE pengaturan SET nilai = json_set(nilai, '$.kalimat', '')
WHERE kunci = 'profil' AND json_extract(nilai, '$.kalimat') = 'Saya berangkat dari situs wisata Brebes tahun 2021. Sekarang saya membuat aplikasi mobile yang dipakai lebih dari 2.500 pengguna.';

UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.awal', 'Banyak teman yang ikut di perjalanan ini.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.awal') = 'Selama perjalanan, banyak yang terlibat.';

UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.bersama', 'Kami sempat berhenti di stasiun yang sama.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.bersama') = 'Kita bersama sampai di pemberhentian yang sama.';

UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.berpisah', 'Setelah itu, lanjut ke tujuan masing-masing.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.berpisah') = 'Setelah itu, kita melanjutkan perjalanan masing-masing.';

INSERT INTO stasiun (urutan, id, kode, pendek, nama, label, tahun, kuliah, wisuda, suasana, orang, peran, isi, ucapan, tautan)
SELECT (SELECT max(urutan) + 1 FROM stasiun), 'mustika', 'MJL', 'Mustika', 'PT Mustika Jaya Lestari', 'Kerja', '2025 sampai sekarang', 0, 0, 'pagi', 'rekan', 'Web dan Mobile Developer, tim MIS', 'Saya merancang ulang tampilan web MIS, sistem informasi yang dipakai di dalam perusahaan, lalu mengerjakan aplikasi mobile-nya. My MIS dan Notulen Mustika sekarang sudah ada di Play Store.', 'Stasiun saya sekarang.', '[{"teks": "My MIS di Play Store", "url": "https://play.google.com/store/apps/details?id=com.misptmjl.app"}, {"teks": "Notulen di Play Store", "url": "https://play.google.com/store/apps/details?id=com.mis.notulen"}]'
WHERE EXISTS (SELECT 1 FROM stasiun) AND NOT EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'produk', 0, '/img/foto/mustika-mis.webp', '/img/foto/mustika-mis-k.webp', 'MIS: tampilan web dan mobile', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'produk', 1, '/img/foto/mustika-mis-play.webp', '/img/foto/mustika-mis-play-k.webp', 'My MIS di Play Store', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'produk', 2, '/img/foto/mustika-notulen-play.webp', '/img/foto/mustika-notulen-play-k.webp', 'Notulen Mustika di Play Store', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'kenangan', 0, '/img/foto/mustika-kantor.webp', '/img/foto/mustika-kantor-k.webp', 'Di depan kantor PT Mustika Jaya Lestari', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'kenangan', 1, '/img/foto/mustika-panggung.webp', '/img/foto/mustika-panggung-k.webp', 'Acara Mustika Airlines', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'kenangan', 2, '/img/foto/mustika-santai.webp', '/img/foto/mustika-santai-k.webp', 'Swafoto bareng tim', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'kenangan', 3, '/img/foto/mustika-batik.webp', '/img/foto/mustika-batik-k.webp', 'Foto bersama pakai batik', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'mustika', 'kenangan', 4, '/img/foto/mustika-rapat.webp', '/img/foto/mustika-rapat-k.webp', 'Presentasi di ruang rapat', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika');

INSERT INTO stasiun (urutan, id, kode, pendek, nama, label, tahun, kuliah, wisuda, suasana, orang, peran, isi, ucapan, tautan)
SELECT (SELECT max(urutan) + 1 FROM stasiun), 'freelance', 'FRL', 'Freelance', 'AkaRaya dK', 'Proyek lepas', 'Juli 2026', 0, 0, 'cerah', 'klien', 'Web Developer', 'Juli 2026 saya mengerjakan website AkaRaya dK, usaha kontraktor dan desain interior. Isinya layanan, cara kerja, portofolio proyek, sampai formulir konsultasi. Websitenya sudah online dan bisa dibuka lewat tombol di bawah.', 'Websitenya sudah online.', '[{"teks": "Buka akaraya.id", "url": "https://akaraya.id/"}]'
WHERE EXISTS (SELECT 1 FROM stasiun) AND NOT EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'freelance', 'produk', 0, '/img/foto/akaraya.webp', '/img/foto/akaraya-k.webp', 'Beranda akaraya.id di laptop dan HP', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'freelance', 'produk', 1, '/img/foto/akaraya-portofolio.webp', '/img/foto/akaraya-portofolio-k.webp', 'Portofolio proyek, bisa disaring per jenis', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'freelance', 'produk', 2, '/img/foto/akaraya-layanan.webp', '/img/foto/akaraya-layanan-k.webp', 'Daftar layanan', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'freelance', 'produk', 3, '/img/foto/akaraya-tentang.webp', '/img/foto/akaraya-tentang-k.webp', 'Profil usaha dengan video', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

INSERT INTO foto (stasiun_id, kelompok, urutan, besar, kecil, ket, video)
SELECT 'freelance', 'produk', 4, '/img/foto/akaraya-hp.webp', '/img/foto/akaraya-hp-k.webp', 'Tampilan di HP', ''
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance');

-- Proyek terbaru tampil paling depan
UPDATE proyek SET urutan = urutan + 3;

INSERT INTO proyek (urutan, id, stasiun_id, tahun, jenis, nama, pendek, peran, teknologi, status, isi, gambar, tautan)
SELECT 0, 'mis', 'mustika', 2026, 'Mobile', 'My MIS', 'My MIS', 'Web dan Mobile Developer', 'Web, Android', 'Terbit di Play Store', 'Sistem informasi perusahaan. Agenda, data produksi, KPI, sampai kotak saran dibuka dari satu aplikasi. Saya merancang ulang versi web dan mengerjakan versi mobile-nya.', '/img/proyek/mis.jpg', '[{"teks": "Play Store", "url": "https://play.google.com/store/apps/details?id=com.misptmjl.app"}]'
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika') AND NOT EXISTS (SELECT 1 FROM proyek WHERE id = 'mis');

INSERT INTO proyek (urutan, id, stasiun_id, tahun, jenis, nama, pendek, peran, teknologi, status, isi, gambar, tautan)
SELECT 1, 'notulen', 'mustika', 2026, 'Mobile', 'Notulen Mustika', 'Notulen', 'Mobile Developer', 'Android, Gemini', 'Terbit di Play Store', 'Rapat direkam, lalu notulennya ditulis otomatis. Aplikasi ini juga bisa meringkas PDF dan mengubah format data, misalnya dari JSON ke XML.', '/img/proyek/notulen.jpg', '[{"teks": "Play Store", "url": "https://play.google.com/store/apps/details?id=com.mis.notulen"}]'
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'mustika') AND NOT EXISTS (SELECT 1 FROM proyek WHERE id = 'notulen');

INSERT INTO proyek (urutan, id, stasiun_id, tahun, jenis, nama, pendek, peran, teknologi, status, isi, gambar, tautan)
SELECT 2, 'akaraya', 'freelance', 2026, 'Web', 'AkaRaya dK', 'AkaRaya dK', 'Web Developer', 'Laravel, Tailwind CSS', 'Sudah online', 'Website kontraktor dan desain interior, proyek lepas Juli 2026. Ada galeri proyek yang bisa disaring per jenis, video profil, tanya jawab, dan formulir konsultasi.', '/img/proyek/akaraya.jpg', '[{"teks": "Buka website", "url": "https://akaraya.id/"}]'
WHERE EXISTS (SELECT 1 FROM stasiun WHERE id = 'freelance') AND NOT EXISTS (SELECT 1 FROM proyek WHERE id = 'akaraya');
