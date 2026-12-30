-- Narasi berhuruf besar diringkas supaya enak dibaca. Hanya mengganti isi bawaan, isian dari admin dibiarkan.

UPDATE pengaturan SET nilai = json_set(nilai, '$.tema', 'Perjalanan menggunakan kereta api itu mengajarkan saya *disiplin*: tepat waktu, teratur, dan tertib. Di tiap *stasiun* saya jadi kenal rekan kuliah dan rekan kerja yang tadinya asing.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.tema') = 'Perjalanan menggunakan kereta api itu mengajarkan saya *disiplin*, karena di dalamnya ada ketepatan waktu, keteraturan, dan ketertiban. Penumpang di *gerbong* adalah rekan kuliah dan rekan kerja, yang tadinya tidak saya kenal. Di tiap *stasiun* saya belajar hal baru dan jadi kenal dengan mereka, baik yang tujuannya sama maupun yang berbeda. *Barang bawaannya* skill saya, dan sampai sekarang masih terus bertambah.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[0].keterangan', 'Dari teman kuliah, warga Sambiroto, dan orang kantor, saya belajar melihat satu masalah dari beberapa sudut pandang.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].keterangan') = 'Teman kuliah, warga Sambiroto, dan orang kantor punya pendapat masing-masing. Dari mereka saya belajar melihat satu masalah dari beberapa sudut pandang.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].keterangan', 'Tahun 2024 saya diminta untuk kuat: kuliah, magang di dua tempat, dan belajar di Apple Foundation.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].keterangan') = 'Tahun 2024 saya diminta untuk kuat. Waktu itu saya kuliah sambil magang di Bengkel Koding dan LLDIKTI, dan juga belajar di Apple Foundation. Semuanya harus selesai, jadi saya tidak boleh gampang menyerah.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].keterangan', 'Kebiasaan orang di kampus, di Sambiroto, dan di kantor berbeda. Saya belajar menghargai budaya tiap tempat.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].keterangan') = 'Kebiasaan orang di kampus, di Sambiroto, dan di kantor tidak sama. Saya yang menyesuaikan diri, dan dari situ saya belajar menghargai budaya tiap tempat.';

UPDATE stasiun SET penumpang = 'Saya kuliah di sini bersama *teman-teman seangkatan*, diajar para *dosen* Teknik Informatika.'
WHERE id = 'udinus' AND penumpang = 'Saya kuliah di sini bersama *teman-teman seangkatan*, dari 2021 sampai wisuda. Yang mengajari kami para *dosen* Teknik Informatika.';
UPDATE stasiun SET penumpang = 'Saya memimpin *tim SIRESMA* dan bekerja langsung dengan *warga Sambiroto*, didampingi *dosen* kami.'
WHERE id = 'ppk' AND penumpang = 'Saya memimpin *tim SIRESMA*, didampingi *dosen* kami. Di lapangan, kami bekerja langsung dengan *warga Sambiroto* yang memakai aplikasinya.';
UPDATE stasiun SET penumpang = 'Aplikasinya saya buat bersama *tim Bengkel Koding*, untuk dipakai *mahasiswa*.'
WHERE id = 'bengkod' AND penumpang = 'Aplikasinya saya buat bersama *tim Bengkel Koding*. Yang memakainya *mahasiswa*, untuk membuka kelas lewat HP.';
UPDATE stasiun SET penumpang = 'Saya magang bersama *teman-teman*. Kebutuhan aplikasinya dijelaskan *pembimbing* dan *pegawai LLDIKTI*.'
WHERE id = 'lldikti' AND penumpang = 'Saya magang di sini bersama *teman-teman*. Kebutuhan aplikasinya dijelaskan *pembimbing* dan *pegawai LLDIKTI*, lalu saya buat rancangannya.';
UPDATE stasiun SET penumpang = 'Saya bekerja di *tim Elang AI* dengan arahan *atasan* kami. Yang memakai aplikasinya *tim sales*.'
WHERE id = 'indosat' AND penumpang = 'Saya masuk *tim Elang AI* dan bekerja dengan arahan *atasan* kami. Aplikasinya dipakai *tim sales* saat mengunjungi outlet.';
UPDATE stasiun SET penumpang = 'Sekarang saya bekerja bersama *tim MIS* dan *atasan* saya. Sistemnya dipakai *rekan kantor* dari bagian lain.'
WHERE id = 'mustika' AND penumpang = 'Sekarang saya bekerja di sini bersama *tim MIS* dan *atasan* saya. Sistemnya dipakai *rekan kantor* dari bagian lain.';
UPDATE stasiun SET penumpang = 'Proyek ini saya kerjakan sendiri, dan kebutuhannya saya bicarakan langsung dengan *AkaRaya*.'
WHERE id = 'freelance' AND penumpang = 'Proyek ini saya kerjakan sendiri. Kebutuhannya saya bicarakan langsung dengan *AkaRaya*, sampai websitenya online.';
