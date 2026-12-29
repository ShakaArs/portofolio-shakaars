/* Jadwal tiap perjalanan. Waktunya ditulis "2025-01", atau "2025" saja kalau bulannya belum diisi.
   Yang masih berjalan tidak punya waktu selesai. Dipakai di server dan di browser. */

export const BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export type Jadwal = { mulai: string; selesai: string };

const pecah = (waktu: string) => {
  const [tahun, bulan] = waktu.split('-').map(Number);
  return { tahun, bulan };
};
const tulis = (waktu: string, huruf?: number) => {
  const { tahun, bulan } = pecah(waktu);
  return bulan ? `${BULAN[bulan - 1].slice(0, huruf)} ${tahun}` : String(tahun);
};
/** "2025-01" menjadi "Januari 2025". */
export const panjang = (waktu: string) => tulis(waktu);
/** "2025-01" menjadi "Jan 2025". */
export const pendek = (waktu: string) => tulis(waktu, 3);

/** Bulan ini di Indonesia, misalnya "2026-12". */
export function bulanIni(saat = new Date()) {
  const b = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(saat);
  const ambil = (jenis: string) => b.find((x) => x.type === jenis)!.value;
  return `${ambil('year')}-${ambil('month')}`;
}

function rentang({ mulai, selesai }: Jadwal, tulisan: (waktu: string) => string, sambung: string) {
  if (!selesai) return tulisan(mulai) + sambung + 'sekarang';
  if (mulai === selesai) return tulisan(mulai);
  const a = pecah(mulai),
    z = pecah(selesai);
  // Tahunnya cukup sekali kalau sama: "Januari sampai Juni 2025"
  const awal = a.bulan && z.bulan && a.tahun === z.tahun ? tulisan(mulai).split(' ')[0] : tulisan(mulai);
  return awal + sambung + tulisan(selesai);
}
/** Untuk papan nama: "Jan–Jun 2025". */
export const untukPapan = (j: Jadwal) => rentang(j, pendek, '–');
/** Untuk kalimat: "Januari sampai Juni 2025". */
export const untukKalimat = (j: Jadwal) => rentang(j, panjang, ' sampai ');

/** Lama perjalanan. Bulan pertama dan terakhir ikut dihitung, sama seperti di LinkedIn.
    Kosong kalau bulannya belum cukup lengkap untuk dihitung. */
export function lama({ mulai, selesai }: Jadwal, sekarang = bulanIni()) {
  const a = pecah(mulai),
    z = pecah(selesai || sekarang);
  const jarak = (dari: number, ke: number) => (z.tahun - a.tahun) * 12 + ke - dari + 1;
  const palingLama = jarak(a.bulan || 1, z.bulan || 12),
    palingSingkat = Math.max(0, jarak(a.bulan || 12, z.bulan || 1));
  if (palingLama === palingSingkat) {
    const tahun = Math.floor(palingLama / 12),
      bulan = palingLama % 12;
    return [tahun && `${tahun} tahun`, bulan && `${bulan} bulan`].filter(Boolean).join(' ');
  }
  if (palingSingkat < 12) return '';
  return selesai
    ? `Sekitar ${Math.round((palingLama + palingSingkat) / 24)} tahun`
    : `Lebih dari ${Math.floor(palingSingkat / 12)} tahun`;
}
