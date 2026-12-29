/* Persiapan pertama: berkas .env, tabel, isi awal, dan akun admin. Aman dijalankan berulang kali. */
import { copyFileSync, existsSync } from 'node:fs';
import { adaPengelola, pasangIsiAwal } from './isi-awal.ts';
import { pasangMigrasi } from './pasang.ts';
import { buatPengelola } from './tanya.ts';

if (!existsSync('.env')) {
  copyFileSync('.env.example', '.env');
  console.log('Berkas .env dibuat.');
}
await pasangMigrasi();
await pasangIsiAwal();
if (!(await adaPengelola())) await buatPengelola();
console.log(
  '\nSelesai. Jalankan `npm run dev`, lalu buka http://localhost:4321 dan http://localhost:4321/admin',
);
