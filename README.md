# Portofolio Shaka Arisya

Website portofolio bertema kereta api, dengan database dan halaman admin untuk mengubah isinya.

| Bagian         | Dipakai                                                                     |
| -------------- | --------------------------------------------------------------------------- |
| Kerangka       | [Astro](https://astro.build), halaman dirakit di server                     |
| Database       | SQLite lewat [libSQL](https://docs.turso.tech/libsql), bisa pindah ke Turso |
| Akses database | [Drizzle ORM](https://orm.drizzle.team)                                     |
| Animasi kereta | WebGL2, JavaScript tanpa library                                            |
| Halaman admin  | Astro Actions dan TypeScript                                                |

## Menjalankan di laptop

Butuh [Node.js](https://nodejs.org) versi 22.23.4 ke atas. Buka folder ini di VS Code, lalu di terminalnya:

```bash
npm install
npm run siapkan
npm run dev
```

`npm run siapkan` cukup sekali. Perintah itu membuat berkas `.env`, membuat database, mengisinya dengan isi website yang sekarang, lalu meminta Anda membuat nama pengguna dan kata sandi admin.

- Website: http://localhost:4321
- Admin: http://localhost:4321/admin

## Yang bisa diubah dari admin

| Menu       | Isinya                                                                                               |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| Perjalanan | Stasiun pengalaman kerja dan kuliah, orang-orang di peron, foto kenangan, video YouTube, foto produk |
| Proyek     | Tiket proyek, gambar, tautan, dan halaman cerita                                                     |
| Keahlian   | Isi tiga gerbong                                                                                     |
| Profil     | Nama, kalimat pembuka, email, tautan, ucapan karakter, teks untuk Google                             |
| Pesan      | Pesan dari formulir kontak, dan notifikasi WhatsApp                                                  |
| Akun       | Keluar dan ganti kata sandi                                                                          |

Perubahan langsung tampil di website setelah disimpan.

## Pesan dan notifikasi WhatsApp

Pesan dari formulir kontak masuk ke menu **Pesan** di admin. Satu pengunjung dibatasi 4 pesan per 10 menit, dan semuanya 100 pesan per hari.

Supaya dikabari lewat WhatsApp, buka **Pesan**, **Notifikasi WhatsApp**, lalu ikuti langkah di sana. Pengirimnya layanan pihak ketiga, Fonnte atau CallMeBot. Nomor dan token-nya tersimpan di database dan tidak pernah tampil di halaman depan. Menambah layanan lain cukup di `src/lib/layanan.ts` dan `src/lib/notifikasi.ts`.

## Perintah

| Perintah               | Gunanya                                  |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Menjalankan website sambil mengubah kode |
| `npm run build`        | Merakit website untuk dipasang di server |
| `npm start`            | Menjalankan hasil `build`                |
| `npm run db:cadangkan` | Menyalin isi database ke folder `data/`  |
| `npm run db:migrasi`   | Menerapkan berkas baru di `db/migrasi`   |
| `npm run admin:sandi`  | Membuat kata sandi baru kalau lupa       |
| `npm run cek`          | Memeriksa kesalahan kode                 |
| `npm run rapikan`      | Merapikan format kode                    |

## Isi folder

```text
db/
  migrasi/            susunan tabel database
  isi-awal.ts         isi website saat database baru dibuat
skrip/                perintah persiapan, cadangan, dan kata sandi
public/               gambar kereta, foto bawaan, dan huruf
src/
  pages/              alamat website. index.astro halaman depan, admin/ halaman admin
  components/situs/   bagian halaman depan
  components/admin/   potongan formulir admin
  layouts/            kerangka halaman depan dan admin
  styles/             gaya tampilan
  scripts/situs/      interaksi halaman depan, mesin/ berisi animasi kereta dan orang di peron
  scripts/admin/      formulir, daftar, dan unggah foto
  actions/            yang boleh dilakukan dari admin
  lib/                database, masuk, validasi, dan penyimpanan
  middleware.ts       penjaga halaman admin
vercel.json           cara Vercel memasang website ini
```

Menambah kolom baru biasanya menyentuh lima tempat: berkas baru di `db/migrasi`, `src/lib/db/skema.ts`, `src/lib/sah.ts`, formulirnya di `src/pages/admin`, dan komponen yang menampilkannya.

## Cadangan

Semua isi dan foto yang diunggah tersimpan di `data/portofolio.db`. Folder `data` dan berkas `.env` tidak ikut ke GitHub, jadi jalankan `npm run db:cadangkan` sesekali dan simpan salinannya di tempat lain.

## Memasang di internet, gratis

Memakai [Vercel](https://vercel.com) untuk website dan [Turso](https://turso.tech) untuk database. Paket gratis Vercel hanya untuk pemakaian pribadi, bukan komersial.

1. Unggah folder ini ke repositori GitHub, boleh privat.
2. Masuk ke Vercel dengan akun GitHub, pilih **Add New**, **Project**, lalu impor repositorinya.
3. Isi nama proyek `shakaars`. Alamatnya jadi `shakaars.vercel.app` kalau belum dipakai orang lain.
4. Di **Environment Variables**, isi `ADMIN_NAMA` dan `ADMIN_SANDI` (minimal 10 karakter), lalu **Deploy**.
5. Buka tab **Storage**, sambungkan **Turso** dengan paket gratis, dan pilih wilayah Tokyo.
6. Buka tab **Deployments**, lalu **Redeploy**. Tabel, isi awal, dan akun admin terpasang otomatis.

Setelah bisa masuk ke `/admin`, hapus `ADMIN_SANDI` dari Vercel. Kata sandinya sudah tersimpan teracak di database.

Setiap perubahan kode yang masuk ke GitHub otomatis terpasang. Perubahan dari admin tidak perlu pemasangan ulang. Kalau wilayah databasenya bukan Tokyo, sesuaikan `regions` di `vercel.json`.

**Lupa kata sandi di internet.** Isi `DATABASE_URL` dan `DATABASE_AUTH_TOKEN` di `.env` laptop dengan alamat dan token Turso, lalu jalankan `npm run admin:sandi`.

**VPS.** Salin folder ini, jalankan `npm ci`, `npm run siapkan`, `npm run build`, lalu `npm start`. Letakkan di belakang Nginx atau Caddy dengan HTTPS, dan teruskan header `X-Forwarded-Proto`.

## Keamanan

- Kata sandi disimpan dalam bentuk teracak, dan tebakan dibatasi 5 kali per 15 menit.
- Jangan membagikan `.env` dan folder `data`.
- Pakai HTTPS saat website dibuka untuk umum.
