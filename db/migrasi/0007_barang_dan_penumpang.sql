-- Alasan memilih tema kereta, narasi tiap gerbong, kegunaan tiap keahlian dan gambar barangnya, dan narasi penumpang tiap stasiun.
-- Isi yang sudah diubah lewat admin dibiarkan.

ALTER TABLE keahlian ADD COLUMN barang TEXT NOT NULL DEFAULT 'koper';
ALTER TABLE keahlian ADD COLUMN guna TEXT NOT NULL DEFAULT '';
ALTER TABLE stasiun ADD COLUMN penumpang TEXT NOT NULL DEFAULT '';

UPDATE keahlian SET barang = 'koper', guna = 'Framework untuk membuat aplikasi Android dan iPhone dari satu basis kode Dart.'
WHERE nama = 'Flutter';
UPDATE keahlian SET barang = 'dompet', guna = 'Mengatur state di aplikasi Flutter, supaya tampilannya ikut berubah saat datanya berubah.'
WHERE nama = 'Riverpod';
UPDATE keahlian SET barang = 'ransel', guna = 'Framework Apple untuk membuat tampilan aplikasi iOS dengan bahasa Swift.'
WHERE nama = 'SwiftUI';
UPDATE keahlian SET barang = 'botol', guna = 'Layanan backend dari Google, seperti login, database, dan notifikasi.'
WHERE nama = 'Firebase';
UPDATE keahlian SET barang = 'tiket', guna = 'Dasar semua website: struktur halaman, tampilan, dan interaksinya.'
WHERE nama = 'HTML, CSS, JavaScript';
UPDATE keahlian SET barang = 'bantal', guna = 'Framework CSS untuk menyusun tampilan yang rapi dari HP sampai laptop.'
WHERE nama = 'Bootstrap';
UPDATE keahlian SET barang = 'bacaan', guna = 'Framework PHP dengan pola MVC untuk membangun aplikasi web.'
WHERE nama = 'CodeIgniter 3';
UPDATE keahlian SET barang = 'powerbank', guna = 'PHP mengolah data di server, MySQL menyimpannya di database.'
WHERE nama = 'PHP dan MySQL';
UPDATE keahlian SET barang = 'jam', guna = 'Membagi tugas, mengatur jadwal, dan menjaga proyek selesai tepat waktu.'
WHERE nama = 'Manajemen proyek';
UPDATE keahlian SET barang = 'buku', guna = 'Menyusun alur dan tampilan aplikasi sebelum ditulis jadi kode.'
WHERE nama = 'Rancangan UI/UX';
UPDATE keahlian SET barang = 'hp', guna = 'Menyambungkan tampilan ke API Laravel yang dibuat tim backend.'
WHERE nama = 'Kerja dengan backend Laravel';
UPDATE keahlian SET barang = 'bekal', guna = 'Mengerjakan tampilan, logika di server, sampai databasenya.'
WHERE nama = 'Fullstack';

UPDATE stasiun SET penumpang = 'Empat tahun satu gerbong dengan *teman-teman seangkatan*. Ada juga *dosen* yang mengajari kami, dari semester satu sampai akhirnya pakai toga.'
WHERE id = 'udinus';
UPDATE stasiun SET penumpang = 'Timnya cuma tiga orang, jadi semua kebagian kerja. *Panitia* menyiapkan acaranya, *kami bertiga* menyiapkan situsnya.'
WHERE id = 'bem';
UPDATE stasiun SET penumpang = 'Kali ini penumpangnya ramai. Ada *tim SIRESMA* yang saya pimpin, *dosen pendamping*, dan *warga Sambiroto* yang memakai aplikasinya.'
WHERE id = 'ppk';
UPDATE stasiun SET penumpang = 'Saya ikut *tim Bengkel Koding* membuat aplikasinya. Penumpangnya *mahasiswa*, yang sekarang bisa membuka kelasnya lewat HP.'
WHERE id = 'bengkod';
UPDATE stasiun SET penumpang = 'Kami *berenam* dalam satu tim. Saya belajar SwiftUI sambil jalan, dan kalau buntu ada *mentor* yang bisa ditanya.'
WHERE id = 'apple';
UPDATE stasiun SET penumpang = 'Saya magang di sini bareng *teman-teman*. *Pembimbing* dan *pegawai LLDIKTI* menjelaskan apa yang mereka butuhkan, lalu saya tuangkan ke KLIK 7.'
WHERE id = 'lldikti';
UPDATE stasiun SET penumpang = 'Aplikasinya dibawa *tim sales* ke lapangan setiap hari. Yang membuatnya *tim Elang AI*, dan saya salah satunya, dengan arahan *atasan* kami.'
WHERE id = 'indosat';
UPDATE stasiun SET penumpang = 'Ini gerbong yang sekarang saya naiki. Di sini ada *tim MIS*, *atasan*, dan *rekan kantor* dari bagian lain yang memakai sistemnya untuk bekerja.'
WHERE id = 'mustika';
UPDATE stasiun SET penumpang = 'Penumpangnya sedikit, cuma saya dan *AkaRaya*. Kebutuhannya dibicarakan langsung, lalu saya kerjakan sampai websitenya online.'
WHERE id = 'freelance';

UPDATE pengaturan SET nilai = json_set(nilai, '$.tema', 'Cara saya belajar dan bekerja mirip naik kereta. Di *gerbong* ada teman, rekan, dan atasan yang ikut di perjalanan yang sama. *Barang bawaannya* skill saya, ada yang dibawa dari awal, ada juga yang baru didapat di tengah jalan. *Stasiun* jadi tempat berhenti dan belajar, lalu saya lanjut ke stasiun berikutnya.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.tema') IS NULL;

UPDATE pengaturan SET nilai = json_set(nilai, '$[0].keterangan', 'Ada masanya saya belajar melihat dunia dari banyak sudut pandang. Dari teman kuliah, dari warga Sambiroto, dari orang kantor. Satu hal yang sama bisa kelihatan berbeda, tergantung duduk di sisi mana.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].keterangan') = 'Jendelanya lebar, atapnya pun kaca.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[0].ucapan', 'Panoramic, kelihatan dari segala sisi.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].ucapan') = 'Panoramic, atapnya kaca.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].keterangan', 'Ada juga masanya saya diminta untuk kuat. Kuliah, magang, dan proyek datang bersamaan, dan semuanya harus selesai. Capek, iya, tapi dari situ saya jadi lebih tahan.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].keterangan') = 'Bodi baja dengan pita jendela yang menyambung.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].ucapan', 'Stainless, di sini saya diminta kuat.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].ucapan') = 'Bodinya stainless steel.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[0].kereta', 'Kereta Panoramic')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].kereta') = 'Kereta panoramic';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].kereta', 'Kereta Stainless Steel')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].kereta') = 'Kereta stainless steel';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].kereta', 'Kereta Wisata')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].kereta') = 'Kawis, kereta wisata';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].keterangan', 'Kereta ini membawa budaya dari banyak daerah. Perjalanan saya juga begitu. Di kampus, di Sambiroto, sampai di kantor, orangnya punya kebiasaan sendiri-sendiri, dan saya belajar menyesuaikan diri.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].keterangan') = 'Salon cokelat bergaris emas dengan balkon di ujungnya.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].ucapan', 'Kawis, ada unsur budayanya.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].ucapan') = 'Kawis, ada balkonnya.';
