/* Pembantu kecil untuk teks. Tidak menyentuh database, jadi aman dipakai di mana saja. */

const ANGKA = [
  'nol',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];

/** 10 menjadi "Sepuluh", 12 menjadi "Dua belas". Di atas 19 tetap angka. */
export function terbilang(n: number) {
  const kata = n < 12 ? ANGKA[n] : n < 20 ? ANGKA[n - 10] + ' belas' : String(n);
  return kata[0].toUpperCase() + kata.slice(1);
}

/** Tahun pertama yang tertulis: "2021 sampai 2025" menjadi "2021". */
export const tahunAwal = (tahun: string) => tahun.match(/\d{4}/)?.[0] ?? tahun;

/** "KLIK 7, versi baru" menjadi "klik-7-versi-baru". Dipakai sebagai id di alamat. */
export function siput(teks: string) {
  return (
    teks
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'baru'
  );
}

/** "0812-3456-789" menjadi "+628123456789". Kosong kalau bukan nomor telepon. */
export function nomorLengkap(teks: string) {
  let n = teks.replace(/[\s().-]/g, '');
  if (!/^\+?\d+$/.test(n)) return '';
  if (n.startsWith('+')) n = n.slice(1);
  else if (n.startsWith('00')) n = n.slice(2);
  else if (/^[08]/.test(n)) n = '62' + n.replace(/^0/, '');
  n = n.replace(/^620/, '62');
  return /^[1-9]\d{8,14}$/.test(n) ? '+' + n : '';
}

/** Data untuk ditaruh di dalam <script>. Tanda < diganti supaya isinya tidak bisa menutup tag-nya. */
export const jsonAman = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
