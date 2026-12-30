/* Animasi keretanya adalah inti website ini, jadi menyala untuk semua orang. Pengunjung yang perangkatnya meminta
   sedikit gerakan mendapat tombol untuk menghentikannya. Pilihannya hanya berlaku selama tabnya terbuka, supaya website
   ini tidak terus diam gara-gara tombolnya pernah tertekan. */
const KUNCI = 'animasi';
let pilihan = null;
try {
  pilihan = sessionStorage.getItem(KUNCI);
} catch (e) {
  // penyimpanannya ditutup oleh browser, animasinya tetap menyala
}
/** Benar kalau pengunjungnya menghentikan animasi lewat tombol. */
export const diam = pilihan === 'mati';
/** Benar kalau perangkatnya meminta sedikit gerakan. Halamannya tidak digulir pelan-pelan untuk mereka. */
export const tenang = diam || matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('diam', diam);

export function ganti() {
  try {
    sessionStorage.setItem(KUNCI, diam ? 'nyala' : 'mati');
  } catch (e) {
    return;
  }
  location.reload();
}
