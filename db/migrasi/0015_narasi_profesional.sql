-- Narasi menonjolkan peran dan hasil di tiap pengalaman. Hanya mengganti isi bawaan, isian dari admin dibiarkan.

UPDATE pengaturan SET nilai = json_set(nilai, '$.tema', 'Perjalanan menggunakan kereta api itu mengajarkan saya *disiplin*: tepat waktu, teratur, dan tertib. Prinsip yang sama saya terapkan saat bekerja dengan *rekan kuliah* maupun *rekan kerja*.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.tema') = 'Perjalanan menggunakan kereta api itu mengajarkan saya *disiplin*: tepat waktu, teratur, dan tertib. Di tiap *stasiun* saya jadi kenal rekan kuliah dan rekan kerja yang tadinya asing.';
UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.awal', 'Awalnya kita tidak saling kenal.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.awal') = 'Banyak teman yang ikut di perjalanan ini.';
UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.bersama', 'Lalu kita singgah di stasiun yang sama.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.bersama') = 'Kami sempat berhenti di stasiun yang sama.';
UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.berpisah', 'Setelah itu, kita melanjutkan perjalanan masing-masing.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.berpisah') = 'Setelah itu, lanjut ke tujuan masing-masing.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[0].keterangan', 'Terbiasa melihat kebutuhan dari berbagai sudut pandang, dari warga desa, dosen, sampai tim sales.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[0].keterangan') = 'Dari teman kuliah, warga Sambiroto, dan orang kantor, saya belajar melihat satu masalah dari beberapa sudut pandang.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[1].keterangan', 'Kuat bekerja di bawah tekanan. Pada 2024, saya menjalani kuliah, magang, dan program Apple Foundation sekaligus.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[1].keterangan') = 'Tahun 2024 saya diminta untuk kuat: kuliah, magang di dua tempat, dan belajar di Apple Foundation.';
UPDATE pengaturan SET nilai = json_set(nilai, '$[2].keterangan', 'Mudah beradaptasi dengan budaya kerja yang berbeda, dari kampus, desa, sampai perusahaan.')
WHERE kunci = 'gerbong' AND json_extract(nilai, '$[2].keterangan') = 'Kebiasaan orang di kampus, di Sambiroto, dan di kantor berbeda. Saya belajar menghargai budaya tiap tempat.';

UPDATE stasiun SET isi = 'Beberapa di antaranya website pariwisata Kabupaten Brebes dan APOTI, aplikasi yang membantu petugas posyandu di desa saya mencatat data kesehatan warga.'
WHERE id = 'udinus' AND isi = 'Saya lulus dari Teknik Informatika dengan predikat cumlaude. Selama kuliah, saya membangun beberapa website dan aplikasi mobile, termasuk APOTI untuk posyandu di desa saya.';
UPDATE stasiun SET penumpang = 'Lulusan *cumlaude* Teknik Informatika yang membangun *website dan aplikasi* sejak tahun pertama kuliah.'
WHERE id = 'udinus' AND penumpang = 'Masa kuliah saya jalani bersama *teman-teman seangkatan*, dengan bimbingan para *dosen* Teknik Informatika.';
UPDATE stasiun SET isi = 'Website ini menjadi pusat informasi dan pendaftaran peserta. Pendaftarannya terhubung dengan pembuatan PDF dan notifikasi WhatsApp untuk membantu panitia dan peserta.'
WHERE id = 'bem' AND isi = 'FIKRANIA adalah acara seni dan budaya yang diadakan BEM FIK UDINUS. Website ini menangani pendaftarannya melalui Google Forms, lengkap dengan pembuatan PDF dan notifikasi WhatsApp.';
UPDATE stasiun SET penumpang = 'Membangun website *FIKRANIA*, acara seni dan budaya tingkat fakultas, dalam tim beranggotakan *tiga orang*.'
WHERE id = 'bem' AND penumpang = 'Bersama *dua rekan satu tim*, saya membangun website FIKRANIA untuk membantu *panitia* dan *peserta* acara.';
UPDATE stasiun SET isi = 'Sebagai project manager sekaligus front end developer, saya mengoordinasikan tim dan warga dari tahap perencanaan sampai aplikasinya terbit di Play Store.'
WHERE id = 'ppk' AND isi = 'SIRESMA adalah sistem informasi bank sampah untuk TPS3R Resik Mandiri di Sambiroto, Semarang. Saya berperan sebagai project manager sekaligus front end developer. Aplikasinya terbit di Play Store dan digunakan 140 pengguna.';
UPDATE stasiun SET penumpang = 'Memimpin tim pengembang *SIRESMA*, sistem bank sampah digital dengan *140 pengguna* di Sambiroto, Semarang.'
WHERE id = 'ppk' AND penumpang = 'Saya memimpin *tim SIRESMA* dan berdiskusi langsung dengan *warga Sambiroto* tentang kebutuhan mereka.';
UPDATE stasiun SET isi = 'Saya dan satu rekan membangun sisi mobile dengan Flutter dan Riverpod, berkolaborasi dengan tim backend, tim web, dan scrum master. Kelasnya mencakup mobile, data science, dan web.'
WHERE id = 'bengkod' AND isi = 'Bengkel Koding adalah platform belajar di UDINUS. Saya merancang dan mengembangkan versi mobile-nya dengan Flutter dan Riverpod, untuk kelas mobile, data science, dan web.';
UPDATE stasiun SET penumpang = 'Membawa Bengkel Koding, platform belajar UDINUS, ke *aplikasi mobile* yang kini *terbit di Play Store*.'
WHERE id = 'bengkod' AND penumpang = 'Saya mengerjakan aplikasi ini bersama *satu rekan mobile developer*, *tim backend*, dan seorang *scrum master*.';
UPDATE stasiun SET isi = 'MoGu mengingatkan jadwal ganti oli, ban, dan perawatan rem berdasarkan jarak tempuh dan waktu pemakaian. Idenya berawal dari pengalaman pribadi saya, lalu kami wujudkan dengan SwiftUI.'
WHERE id = 'apple' AND isi = 'Di sini saya belajar membuat aplikasi iOS dengan SwiftUI. Tim kami membangun MoGu, pengingat servis motor. Idenya berawal dari pengalaman saya sendiri saat motor bermasalah di jalan.';
UPDATE stasiun SET penumpang = 'Mengembangkan *MoGu*, aplikasi iOS pengingat servis motor, dalam tim *enam orang* dari berbagai latar belakang.'
WHERE id = 'apple' AND penumpang = 'Di tim berisi *enam orang* dengan latar belakang berbeda, saya belajar menyatukan ide menjadi satu aplikasi.';
UPDATE stasiun SET isi = 'Bersama satu rekan, saya menangani rancangan UI/UX sampai front end dengan Flutter dan Riverpod, lengkap dengan notifikasi real-time. Setiap fitur dikembangkan berdasarkan masukan para kepala divisi.'
WHERE id = 'lldikti' AND isi = 'KLIK 7 adalah aplikasi untuk memantau tunjangan sertifikasi dosen. Saya mengerjakannya dari rancangan UI/UX sampai frontend dengan Flutter, supaya dosen mudah memantau status tunjangannya.';
UPDATE stasiun SET penumpang = 'Merancang dan mengembangkan *KLIK 7*, aplikasi pemantau *tunjangan sertifikasi dosen* LLDIKTI Wilayah 7.'
WHERE id = 'lldikti' AND penumpang = 'Saya mengerjakan KLIK 7 bersama *teman-teman satu tim*, dengan masukan dari para *kepala divisi*.';
UPDATE stasiun SET isi = 'Dimulai sebagai magang pada Januari 2025, lalu berlanjut sebagai pekerja lepas sampai Juni untuk mengembangkan dan memelihara empat aplikasi: Elang AI v2, Mitra Elang, Elang AI Pro, dan BRAIND.'
WHERE id = 'indosat' AND isi = 'Saya magang pada Januari sampai April 2025 dan ikut merilis Elang AI, yang digunakan lebih dari 2.500 anggota tim sales. Setelah itu saya lanjut sebagai pekerja lepas hingga Juni untuk Elang AI v2, Mitra Elang, Elang AI Pro, dan BRAIND.';
UPDATE stasiun SET penumpang = 'Mengembangkan *Elang AI*, aplikasi lapangan yang digunakan lebih dari *2.500 anggota tim sales* Indosat.'
WHERE id = 'indosat' AND penumpang = 'Sebagai bagian dari *Tim Elang*, saya membangun aplikasi yang digunakan *tim sales* Indosat di lapangan.';
UPDATE stasiun SET isi = 'Saya memperbarui tampilan web MIS serta mengembangkan My MIS dan Notulen Mustika. Fungsinya mencakup agenda, data produksi, KPI, sampai notulen rapat otomatis.'
WHERE id = 'mustika' AND isi = 'Saya merancang ulang tampilan web MIS, sistem informasi internal perusahaan, lalu mengembangkan aplikasi mobile-nya. My MIS dan Notulen Mustika sudah tersedia di Play Store.';
UPDATE stasiun SET penumpang = 'Merancang ulang *sistem informasi perusahaan* dan merilis *dua aplikasi mobile* di Play Store.'
WHERE id = 'mustika' AND penumpang = 'Saat ini saya bekerja di *tim MIS* bersama *atasan* dan *rekan kantor* dari berbagai bagian.';
UPDATE stasiun SET isi = 'Website ini menampilkan layanan, galeri proyek yang bisa disaring per jenis, dan formulir konsultasi untuk calon klien. Dibangun dengan Laravel dan Tailwind CSS.'
WHERE id = 'freelance' AND isi = 'AkaRaya dK adalah usaha kontraktor dan desain interior. Saya membangun website-nya dengan Laravel dan Tailwind CSS, mulai dari halaman layanan dan portofolio sampai formulir konsultasi.';
UPDATE stasiun SET penumpang = 'Membangun website *AkaRaya dK*, jasa kontraktor dan desain interior, dari awal sampai *online*.'
WHERE id = 'freelance' AND penumpang = 'Proyek ini saya kerjakan secara mandiri, dengan kebutuhan yang dibicarakan langsung bersama *AkaRaya*.';
