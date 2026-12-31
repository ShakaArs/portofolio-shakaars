-- Narasi dan deskripsi tiap stasiun ditulis ulang dari portofolio dan LinkedIn: formal, tetapi tetap santai.
-- Hanya mengganti isi bawaan, isian dari admin dibiarkan.

UPDATE stasiun SET isi = 'Saya lulus dari Teknik Informatika dengan predikat cumlaude. Selama kuliah, saya membangun beberapa website dan aplikasi mobile, termasuk APOTI untuk posyandu di desa saya.'
WHERE id = 'udinus' AND isi = 'Lulus cumlaude. Di sini saya mulai membuat situs web dan aplikasi, dari tugas kuliah sampai proyek untuk desa sendiri.';
UPDATE stasiun SET penumpang = 'Masa kuliah saya jalani bersama *teman-teman seangkatan*, dengan bimbingan para *dosen* Teknik Informatika.'
WHERE id = 'udinus' AND penumpang = 'Saya kuliah di sini bersama *teman-teman seangkatan*, diajar para *dosen* Teknik Informatika.';
UPDATE stasiun SET isi = 'FIKRANIA adalah acara seni dan budaya yang diadakan BEM FIK UDINUS. Website ini menangani pendaftarannya melalui Google Forms, lengkap dengan pembuatan PDF dan notifikasi WhatsApp.'
WHERE id = 'bem' AND isi = 'Membuat situs FIKRANIA, acara seni dan budaya fakultas, bersama tim berisi tiga orang. Pendaftarannya tersambung ke notifikasi panitia.';
UPDATE stasiun SET penumpang = 'Bersama *dua rekan satu tim*, saya membangun website FIKRANIA untuk membantu *panitia* dan *peserta* acara.'
WHERE id = 'bem' AND penumpang = 'Situsnya saya kerjakan bertiga dengan *teman satu tim*. Acaranya diurus *panitia FIKRANIA*.';
UPDATE stasiun SET isi = 'SIRESMA adalah sistem informasi bank sampah untuk TPS3R Resik Mandiri di Sambiroto, Semarang. Saya berperan sebagai project manager sekaligus front end developer. Aplikasinya terbit di Play Store dan digunakan 140 pengguna.'
WHERE id = 'ppk' AND isi = 'Memimpin tim SIRESMA, sistem bank sampah untuk warga Sambiroto, Semarang. Aplikasinya terbit di Play Store dan dipakai 140 pengguna.';
UPDATE stasiun SET penumpang = 'Saya memimpin *tim SIRESMA* dan berdiskusi langsung dengan *warga Sambiroto* tentang kebutuhan mereka.'
WHERE id = 'ppk' AND penumpang = 'Saya memimpin *tim SIRESMA* dan bekerja langsung dengan *warga Sambiroto*, didampingi *dosen* kami.';
UPDATE stasiun SET isi = 'Bengkel Koding adalah platform belajar di UDINUS. Saya merancang dan mengembangkan versi mobile-nya dengan Flutter dan Riverpod, untuk kelas mobile, data science, dan web.'
WHERE id = 'bengkod' AND isi = 'Membangun versi mobile dari platform belajar kampus dengan Flutter, untuk kelas mobile, data science, dan web.';
UPDATE stasiun SET penumpang = 'Saya mengerjakan aplikasi ini bersama *satu rekan mobile developer*, *tim backend*, dan seorang *scrum master*.'
WHERE id = 'bengkod' AND penumpang = 'Aplikasinya saya buat bersama *tim Bengkel Koding*, untuk dipakai *mahasiswa*.';
UPDATE stasiun SET isi = 'Di sini saya belajar membuat aplikasi iOS dengan SwiftUI. Tim kami membangun MoGu, pengingat servis motor. Idenya berawal dari pengalaman saya sendiri saat motor bermasalah di jalan.'
WHERE id = 'apple' AND isi = 'Belajar membuat aplikasi iOS, lalu membangun MoGu, pengingat servis motor, bersama tim berisi enam orang.';
UPDATE stasiun SET penumpang = 'Di tim berisi *enam orang* dengan latar belakang berbeda, saya belajar menyatukan ide menjadi satu aplikasi.'
WHERE id = 'apple' AND penumpang = 'Satu tim isinya *enam orang*. Waktu itu saya baru belajar SwiftUI, dibantu *teman satu tim* dan *mentor*.';
UPDATE stasiun SET isi = 'KLIK 7 adalah aplikasi untuk memantau tunjangan sertifikasi dosen. Saya mengerjakannya dari rancangan UI/UX sampai frontend dengan Flutter, supaya dosen mudah memantau status tunjangannya.'
WHERE id = 'lldikti' AND isi = 'Mengerjakan KLIK 7, aplikasi pemantauan tunjangan sertifikasi dosen, dari rancangan UI/UX sampai frontend.';
UPDATE stasiun SET penumpang = 'Saya mengerjakan KLIK 7 bersama *teman-teman satu tim*, dengan masukan dari para *kepala divisi*.'
WHERE id = 'lldikti' AND penumpang = 'Saya magang bersama *teman-teman*. Kebutuhan aplikasinya dijelaskan *pembimbing* dan *pegawai LLDIKTI*.';
UPDATE stasiun SET isi = 'Saya magang pada Januari sampai April 2025 dan ikut merilis Elang AI, yang digunakan lebih dari 2.500 anggota tim sales. Setelah itu saya lanjut sebagai pekerja lepas hingga Juni untuk Elang AI v2, Mitra Elang, Elang AI Pro, dan BRAIND.'
WHERE id = 'indosat' AND isi = 'Magang Januari sampai April 2025 membangun Elang AI, yang dipakai lebih dari 2.500 anggota tim sales di Jawa Tengah, Jawa Timur, dan Bali Nusra. Lanjut sebagai pekerja lepas sampai Juni untuk Elang AI v2, Mitra Elang, Elang AI Pro, dan BRAIND.';
UPDATE stasiun SET penumpang = 'Sebagai bagian dari *Tim Elang*, saya membangun aplikasi yang digunakan *tim sales* Indosat di lapangan.'
WHERE id = 'indosat' AND penumpang = 'Saya bekerja di *tim Elang AI* dengan arahan *atasan* kami. Yang memakai aplikasinya *tim sales*.';
UPDATE stasiun SET isi = 'Saya merancang ulang tampilan web MIS, sistem informasi internal perusahaan, lalu mengembangkan aplikasi mobile-nya. My MIS dan Notulen Mustika sudah tersedia di Play Store.'
WHERE id = 'mustika' AND isi = 'Saya merancang ulang tampilan web MIS, sistem informasi yang dipakai di dalam perusahaan, lalu mengerjakan aplikasi mobile-nya. My MIS dan Notulen Mustika sekarang sudah ada di Play Store.';
UPDATE stasiun SET penumpang = 'Saat ini saya bekerja di *tim MIS* bersama *atasan* dan *rekan kantor* dari berbagai bagian.'
WHERE id = 'mustika' AND penumpang = 'Sekarang saya bekerja bersama *tim MIS* dan *atasan* saya. Sistemnya dipakai *rekan kantor* dari bagian lain.';
UPDATE stasiun SET isi = 'AkaRaya dK adalah usaha kontraktor dan desain interior. Saya membangun website-nya dengan Laravel dan Tailwind CSS, mulai dari halaman layanan dan portofolio sampai formulir konsultasi.'
WHERE id = 'freelance' AND isi = 'Juli 2026 saya mengerjakan website AkaRaya dK, usaha kontraktor dan desain interior. Isinya layanan, cara kerja, portofolio proyek, sampai formulir konsultasi. Websitenya sudah online dan bisa dibuka lewat tombol di bawah.';
UPDATE stasiun SET penumpang = 'Proyek ini saya kerjakan secara mandiri, dengan kebutuhan yang dibicarakan langsung bersama *AkaRaya*.'
WHERE id = 'freelance' AND penumpang = 'Proyek ini saya kerjakan sendiri, dan kebutuhannya saya bicarakan langsung dengan *AkaRaya*.';

UPDATE pengaturan SET nilai = json_set(nilai, '$.bersama.penutup', 'Maknai setiap momen dalam perjalanan.')
WHERE kunci = 'profil' AND json_extract(nilai, '$.bersama.penutup') = 'Maknai setiap perjalanan.';
