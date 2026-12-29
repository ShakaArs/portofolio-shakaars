/* Isi halaman depan. Semua tabel dibaca sekaligus, lalu disimpan sebentar di memori
   supaya pengunjung berikutnya tidak perlu menunggu database. */
import { asc, eq } from 'drizzle-orm';
import { db } from './db/klien.ts';
import { foto, keahlian, pengaturan, proyek, stasiun } from './db/skema.ts';
import type { NamaBarang } from './barang.ts';
import type { Gerbong, Pengaturan, Profil, Ucapan } from './pengaturan.ts';
import { tahunAwal } from './teks.ts';

type BarisStasiun = typeof stasiun.$inferSelect;
type BarisProyek = typeof proyek.$inferSelect;

export type Foto = { besar: string; kecil: string; ket: string; video: string };
export type Stasiun = Omit<BarisStasiun, 'urutan' | 'tampil'> & {
  th: string;
  foto: Foto[];
  kenangan: Foto[];
};
export type Proyek = Omit<BarisProyek, 'urutan' | 'tampil'>;
export type Keahlian = { nama: string; dipakai: string; barang: NamaBarang; guna: string };
export type Isi = {
  profil: Profil;
  ucapan: Ucapan;
  stasiun: Stasiun[];
  proyek: Proyek[];
  gerbong: (Gerbong & { isi: Keahlian[] })[];
};

/** Label halaman depan di jaringan Vercel, dipakai untuk membuangnya saat admin menyimpan */
export const LABEL_ISI = 'isi';

/* Di Vercel server bisa lebih dari satu dan tidak saling tahu, jadi di sana memorinya tidak dipakai.
   Yang menyimpan halaman adalah jaringan Vercel, lihat simpanan-vercel.ts. */
const LAMA_SIMPAN = process.env.VERCEL ? 0 : 30_000;
let simpanan: { isi: Isi; saat: number } | null = null;
let giliran = 0;

/** Dipanggil setiap kali admin menyimpan sesuatu, supaya halaman depan langsung ikut berubah. */
export function isiBerubah() {
  simpanan = null;
  giliran++;
}

export async function ambilPengaturan(): Promise<Pengaturan> {
  const baris = await db.select().from(pengaturan);
  return Object.fromEntries(baris.map((b) => [b.kunci, b.nilai])) as Pengaturan;
}

async function baca(): Promise<Isi> {
  const [barisStasiun, barisFoto, barisProyek, barisKeahlian, barisPengaturan] = await db.batch([
    db.select().from(stasiun).where(eq(stasiun.tampil, true)).orderBy(asc(stasiun.urutan)),
    db.select().from(foto).orderBy(asc(foto.urutan)),
    db.select().from(proyek).where(eq(proyek.tampil, true)).orderBy(asc(proyek.urutan)),
    db.select().from(keahlian).orderBy(asc(keahlian.urutan)),
    db.select().from(pengaturan),
  ]);
  const teks = Object.fromEntries(barisPengaturan.map((b) => [b.kunci, b.nilai])) as Pengaturan;
  const fotoDi = (id: string, kelompok: string): Foto[] =>
    barisFoto
      .filter((f) => f.stasiunId === id && f.kelompok === kelompok)
      .map(({ besar, kecil, ket, video }) => ({ besar, kecil, ket, video }));

  const daftarStasiun = barisStasiun.map(({ urutan: _, tampil: __, ...s }) => ({
    ...s,
    th: s.mulai.slice(0, 4) || tahunAwal(s.tahun),
    foto: fotoDi(s.id, 'produk'),
    kenangan: fotoDi(s.id, 'kenangan'),
  }));
  const ada = new Set(daftarStasiun.map((s) => s.id));

  return {
    profil: teks.profil,
    ucapan: teks.ucapan,
    stasiun: daftarStasiun,
    // Proyek di stasiun yang disembunyikan ikut disembunyikan
    proyek: barisProyek.filter((p) => ada.has(p.stasiunId)).map(({ urutan: _, tampil: __, ...p }) => p),
    gerbong: teks.gerbong.map((g, i) => ({
      ...g,
      isi: barisKeahlian
        .filter((k) => k.gerbong === i)
        .map(({ nama, dipakai, barang, guna }) => ({ nama, dipakai, barang, guna })),
    })),
  };
}

export async function ambilIsi(): Promise<Isi> {
  if (simpanan && Date.now() - simpanan.saat < LAMA_SIMPAN) return simpanan.isi;
  const mulai = giliran;
  const isi = await baca();
  // Kalau admin menyimpan perubahan saat database sedang dibaca, hasil yang ini jangan disimpan
  if (mulai === giliran) simpanan = { isi, saat: Date.now() };
  return isi;
}
