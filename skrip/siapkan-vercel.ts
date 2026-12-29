/* Dijalankan Vercel setiap kali membangun website (lihat vercel.json): memasang tabel baru, dan saat pertama
   kali juga isi awal dan akun admin. Isi yang sudah diubah lewat admin tidak disentuh. */
import { ALAMAT_DATABASE } from '../src/lib/db/klien.ts';
import { adaPengelola, pasangIsiAwal } from './isi-awal.ts';
import { pasangMigrasi } from './pasang.ts';
import { buatPengelola } from './tanya.ts';

if (!ALAMAT_DATABASE) {
  console.log('Database belum disambungkan. Buka tab Storage di Vercel, sambungkan Turso, lalu Redeploy.');
} else {
  await pasangMigrasi();
  await pasangIsiAwal();
  if (await adaPengelola()) console.log('Akun admin sudah ada.');
  else if (process.env.ADMIN_NAMA && process.env.ADMIN_SANDI) await buatPengelola();
  else console.log('Akun admin belum ada. Isi ADMIN_NAMA dan ADMIN_SANDI di Vercel, lalu Redeploy.');
}
