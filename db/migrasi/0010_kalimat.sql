-- Kalimat di website ditulis ulang supaya lebih langsung, dan kalimat tentang kereta tampil tanpa judul.
-- Hanya mengganti isi bawaan. Kalau sudah diubah lewat admin, isinya dibiarkan.

UPDATE stasiun SET penumpang = 'Saya kuliah di sini bersama *teman-teman seangkatan*, dari 2021 sampai wisuda. Yang mengajari kami para *dosen* Teknik Informatika.'
WHERE id = 'udinus' AND penumpang = 'Empat tahun satu gerbong dengan *teman-teman seangkatan*. Ada juga *dosen* yang mengajari kami, dari semester satu sampai akhirnya pakai toga.';
UPDATE stasiun SET penumpang = 'Situsnya saya kerjakan bertiga dengan *teman satu tim*. Acaranya diurus *panitia FIKRANIA*.'
WHERE id = 'bem' AND penumpang = 'Timnya cuma tiga orang, jadi semua kebagian kerja. *Panitia* menyiapkan acaranya, *kami bertiga* menyiapkan situsnya.';
UPDATE stasiun SET penumpang = 'Saya memimpin *tim SIRESMA*, didampingi *dosen* kami. Di lapangan, kami bekerja langsung dengan *warga Sambiroto* yang memakai aplikasinya.'
WHERE id = 'ppk' AND penumpang = 'Kali ini penumpangnya ramai. Ada *tim SIRESMA* yang saya pimpin, *dosen pendamping*, dan *warga Sambiroto* yang memakai aplikasinya.';
UPDATE stasiun SET penumpang = 'Aplikasinya saya buat bersama *tim Bengkel Koding*. Yang memakainya *mahasiswa*, untuk membuka kelas lewat HP.'
WHERE id = 'bengkod' AND penumpang = 'Saya ikut *tim Bengkel Koding* membuat aplikasinya. Penumpangnya *mahasiswa*, yang sekarang bisa membuka kelasnya lewat HP.';
UPDATE stasiun SET penumpang = 'Satu tim isinya *enam orang*. Waktu itu saya baru belajar SwiftUI, dibantu *teman satu tim* dan *mentor*.'
WHERE id = 'apple' AND penumpang = 'Kami *berenam* dalam satu tim. Saya belajar SwiftUI sambil jalan, dan kalau buntu ada *mentor* yang bisa ditanya.';
UPDATE stasiun SET penumpang = 'Saya magang di sini bersama *teman-teman*. Kebutuhan aplikasinya dijelaskan *pembimbing* dan *pegawai LLDIKTI*, lalu saya buat rancangannya.'
WHERE id = 'lldikti' AND penumpang = 'Saya magang di sini bareng *teman-teman*. *Pembimbing* dan *pegawai LLDIKTI* menjelaskan apa yang mereka butuhkan, lalu saya tuangkan ke KLIK 7.';
UPDATE stasiun SET penumpang = 'Saya masuk *tim Elang AI* dan bekerja dengan arahan *atasan* kami. Aplikasinya dipakai *tim sales* saat mengunjungi outlet.'
WHERE id = 'indosat' AND penumpang = 'Aplikasinya dibawa *tim sales* ke lapangan setiap hari. Yang membuatnya *tim Elang AI*, dan saya salah satunya, dengan arahan *atasan* kami.';
UPDATE stasiun SET penumpang = 'Sekarang saya bekerja di sini bersama *tim MIS* dan *atasan* saya. Sistemnya dipakai *rekan kantor* dari bagian lain.'
WHERE id = 'mustika' AND penumpang = 'Ini gerbong yang sekarang saya naiki. Di sini ada *tim MIS*, *atasan*, dan *rekan kantor* dari bagian lain yang memakai sistemnya untuk bekerja.';
UPDATE stasiun SET penumpang = 'Proyek ini saya kerjakan sendiri. Kebutuhannya saya bicarakan langsung dengan *AkaRaya*, sampai websitenya online.'
WHERE id = 'freelance' AND penumpang = 'Penumpangnya sedikit, cuma saya dan *AkaRaya*. Kebutuhannya dibicarakan langsung, lalu saya kerjakan sampai websitenya online.';

UPDATE pengaturan SET nilai = json_set(nilai, '$.tema', 'Perjalanan menggunakan kereta api itu mengajarkan saya untuk tidak buru-buru. Keretanya berhenti di banyak *stasiun*, dan di tiap stasiun saya belajar hal baru. Saya juga tidak sendirian, karena di *gerbong* selalu ada teman, rekan, dan atasan yang ikut membantu. *Barang bawaannya* skill saya, dan sampai sekarang masih terus bertambah.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.tema') = 'Cara saya belajar dan bekerja mirip naik kereta. Di *gerbong* ada teman, rekan, dan atasan yang ikut di perjalanan yang sama. *Barang bawaannya* skill saya, ada yang dibawa dari awal, ada juga yang baru didapat di tengah jalan. *Stasiun* jadi tempat berhenti dan belajar, lalu saya lanjut ke stasiun berikutnya.';
UPDATE pengaturan SET nilai = json_set(nilai, '$.cerita', 'Ini cerita {nama}.')
WHERE kunci = 'ucapan' AND json_extract(nilai, '$.cerita') = 'Ini cerita di balik {nama}.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[0].keterangan', 'Teman kuliah, warga Sambiroto, dan orang kantor punya pendapat masing-masing. Dari mereka saya belajar melihat satu masalah dari beberapa sudut pandang.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].keterangan') = 'Ada masanya saya belajar melihat dunia dari banyak sudut pandang. Dari teman kuliah, dari warga Sambiroto, dari orang kantor. Satu hal yang sama bisa kelihatan berbeda, tergantung duduk di sisi mana.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].keterangan', 'Tahun 2024 saya diminta untuk kuat. Waktu itu saya kuliah sambil magang di Bengkel Koding dan LLDIKTI, dan juga belajar di Apple Foundation. Semuanya harus selesai, jadi saya tidak boleh gampang menyerah.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].keterangan') = 'Ada juga masanya saya diminta untuk kuat. Kuliah, magang, dan proyek datang bersamaan, dan semuanya harus selesai. Capek, iya, tapi dari situ saya jadi lebih tahan.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].keterangan', 'Kebiasaan orang di kampus, di Sambiroto, dan di kantor tidak sama. Saya yang menyesuaikan diri, dan dari situ saya belajar menghargai budaya tiap tempat.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].keterangan') = 'Kereta ini membawa budaya dari banyak daerah. Perjalanan saya juga begitu. Di kampus, di Sambiroto, sampai di kantor, orangnya punya kebiasaan sendiri-sendiri, dan saya belajar menyesuaikan diri.';

UPDATE keahlian SET guna = 'HTML untuk struktur halaman, CSS untuk tampilannya, JavaScript untuk interaksinya.'
WHERE nama = 'HTML, CSS, JavaScript' AND guna = 'Dasar semua website: struktur halaman, tampilan, dan interaksinya.';
UPDATE keahlian SET guna = 'Membagi tugas tim dan mengatur jadwal supaya proyek selesai tepat waktu.'
WHERE nama = 'Manajemen proyek' AND guna = 'Membagi tugas, mengatur jadwal, dan menjaga proyek selesai tepat waktu.';
UPDATE keahlian SET guna = 'Menyusun alur dan tampilan aplikasi di Figma sebelum ditulis jadi kode.'
WHERE nama = 'Rancangan UI/UX' AND guna = 'Menyusun alur dan tampilan aplikasi sebelum ditulis jadi kode.';

UPDATE proyek SET cerita_bab = json_set(cerita_bab, '$[0].isi', 'TPS3R Resik Mandiri di Sambiroto, Semarang butuh sistem untuk mengelola sampah warga, dengan data yang selalu terbaru.')
WHERE id = 'siresma' AND json_extract(cerita_bab, '$[0].isi') = 'TPS3R Resik Mandiri di Sambiroto, Semarang membutuhkan sistem untuk mengelola sampah warga dengan data yang selalu terbaru.';
UPDATE proyek SET cerita_bab = json_set(cerita_bab, '$[2].isi', 'Warga bekerja di hari biasa, jadi kami sering bertemu hari Minggu. Kalau ada salah paham di tim, kami bicarakan langsung.')
WHERE id = 'siresma' AND json_extract(cerita_bab, '$[2].isi') = 'Warga bekerja di hari biasa, jadi pertemuan sering dilakukan hari Minggu. Salah paham dalam tim diselesaikan dengan komunikasi langsung.';
