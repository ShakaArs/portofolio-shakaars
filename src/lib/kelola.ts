/* Semua perubahan isi website dari admin. Tiap perubahan masuk semua atau tidak sama sekali,
   lalu halaman depan diberi tahu supaya membaca ulang isinya. */
import { and, asc, count, eq, max, sql } from 'drizzle-orm';
import { db, type Transaksi } from './db/klien.ts';
import { foto, keahlian, pengaturan, proyek, stasiun } from './db/skema.ts';
import { isiBerubah } from './isi.ts';
import { buangSisa } from './media.ts';
import { untukKalimat } from './jadwal.ts';
import type { IsianGerbong, IsianProfil, IsianProyek, IsianStasiun } from './sah.ts';
import { siput } from './teks.ts';

/** Kesalahan yang pesannya boleh dibaca pengelola. */
export class Ditolak extends Error {}

type Tabel = typeof stasiun | typeof proyek;

async function ubah<T>(kerja: (tx: Transaksi) => Promise<T>) {
  const hasil = await db.transaction(async (tx) => {
    const h = await kerja(tx);
    // Halaman depan butuh minimal satu stasiun dan satu proyek yang tampil
    const [ada] = await tx
      .select({ n: count() })
      .from(proyek)
      .innerJoin(stasiun, eq(stasiun.id, proyek.stasiunId))
      .where(and(eq(proyek.tampil, true), eq(stasiun.tampil, true)));
    if (!ada.n) throw new Ditolak('Harus ada minimal satu proyek yang tampil, di stasiun yang juga tampil.');
    return h;
  });
  isiBerubah();
  await buangSisa();
  return hasil;
}

async function idBaru(tx: Transaksi, tabel: Tabel, nama: string) {
  const dasar = siput(nama),
    dipakai = new Set((await tx.select({ id: tabel.id }).from(tabel)).map((b) => b.id));
  let id = dasar;
  for (let n = 2; dipakai.has(id); n++) id = `${dasar}-${n}`;
  return id;
}

const urutanAkhir = async (tx: Transaksi, tabel: Tabel) =>
  ((await tx.select({ n: max(tabel.urutan) }).from(tabel))[0].n ?? -1) + 1;

/* ---- Stasiun ---- */

export const daftarStasiun = () =>
  db
    .select({
      id: stasiun.id,
      kode: stasiun.kode,
      pendek: stasiun.pendek,
      label: stasiun.label,
      mulai: stasiun.mulai,
      selesai: stasiun.selesai,
      tampil: stasiun.tampil,
      foto: sql<number>`(SELECT count(*) FROM foto WHERE stasiun_id = stasiun.id AND kelompok = 'produk')`,
      kenangan: sql<number>`(SELECT count(*) FROM foto WHERE stasiun_id = stasiun.id AND kelompok = 'kenangan')`,
      proyek: sql<number>`(SELECT count(*) FROM proyek WHERE stasiun_id = stasiun.id)`,
    })
    .from(stasiun)
    .orderBy(asc(stasiun.urutan));

export async function satuStasiun(id: string) {
  const [s] = await db.select().from(stasiun).where(eq(stasiun.id, id));
  if (!s) return null;
  const semua = await db.select().from(foto).where(eq(foto.stasiunId, id)).orderBy(asc(foto.urutan));
  return {
    ...s,
    foto: semua.filter((f) => f.kelompok === 'produk'),
    kenangan: semua.filter((f) => f.kelompok === 'kenangan'),
  };
}

export const simpanStasiun = ({ id: idLama, foto: produk, kenangan, ...isian }: IsianStasiun) =>
  ubah(async (tx) => {
    const isi = { ...isian, tahun: untukKalimat(isian) };
    const id = idLama ?? (await idBaru(tx, stasiun, isi.pendek));
    if (idLama) {
      const { rowsAffected } = await tx.update(stasiun).set(isi).where(eq(stasiun.id, id));
      if (!rowsAffected) throw new Ditolak('Stasiun ini sudah dihapus.');
    } else await tx.insert(stasiun).values({ ...isi, id, urutan: await urutanAkhir(tx, stasiun) });

    await tx.delete(foto).where(eq(foto.stasiunId, id));
    const baris = [
      ...produk.map((f, urutan) => ({ ...f, video: '', stasiunId: id, kelompok: 'produk' as const, urutan })),
      ...kenangan.map((f, urutan) => ({ ...f, stasiunId: id, kelompok: 'kenangan' as const, urutan })),
    ];
    if (baris.length) await tx.insert(foto).values(baris);
    return id;
  });

export const hapusStasiun = (id: string) =>
  ubah(async (tx) => {
    const [{ n }] = await tx.select({ n: count() }).from(proyek).where(eq(proyek.stasiunId, id));
    if (n) throw new Ditolak(`Masih ada ${n} proyek di stasiun ini. Pindahkan dulu ke stasiun lain.`);
    await tx.delete(stasiun).where(eq(stasiun.id, id));
  });

/* ---- Proyek ---- */

export const daftarProyek = () =>
  db
    .select({
      id: proyek.id,
      nama: proyek.nama,
      jenis: proyek.jenis,
      tahun: proyek.tahun,
      gambar: proyek.gambar,
      tampil: proyek.tampil,
      cerita: proyek.cerita,
      stasiun: stasiun.pendek,
      stasiunTampil: stasiun.tampil,
    })
    .from(proyek)
    .innerJoin(stasiun, eq(stasiun.id, proyek.stasiunId))
    .orderBy(asc(proyek.urutan));

export const satuProyek = async (id: string) =>
  (await db.select().from(proyek).where(eq(proyek.id, id)))[0] ?? null;

export const simpanProyek = ({ id: idLama, ...isi }: IsianProyek) =>
  ubah(async (tx) => {
    const [ada] = await tx.select({ id: stasiun.id }).from(stasiun).where(eq(stasiun.id, isi.stasiunId));
    if (!ada) throw new Ditolak('Stasiunnya sudah dihapus. Pilih stasiun lain.');
    const id = idLama ?? (await idBaru(tx, proyek, isi.pendek));
    if (idLama) {
      const { rowsAffected } = await tx.update(proyek).set(isi).where(eq(proyek.id, id));
      if (!rowsAffected) throw new Ditolak('Proyek ini sudah dihapus.');
    } else await tx.insert(proyek).values({ ...isi, id, urutan: await urutanAkhir(tx, proyek) });
    return id;
  });

export const hapusProyek = (id: string) =>
  ubah(async (tx) => {
    await tx.delete(proyek).where(eq(proyek.id, id));
  });

/* ---- Urutan dan tampil, dipakai di halaman daftar ---- */

const TABEL = { stasiun, proyek };
export type NamaTabel = keyof typeof TABEL;

export const urutkan = (nama: NamaTabel, id: string[]) =>
  ubah(async (tx) => {
    for (const [urutan, satu] of id.entries()) {
      await tx.update(TABEL[nama]).set({ urutan }).where(eq(TABEL[nama].id, satu));
    }
  });

export const tampilkan = (nama: NamaTabel, id: string, tampil: boolean) =>
  ubah(async (tx) => {
    await tx.update(TABEL[nama]).set({ tampil }).where(eq(TABEL[nama].id, id));
  });

/* ---- Keahlian dan profil ---- */

export const daftarKeahlian = () =>
  db.select().from(keahlian).orderBy(asc(keahlian.gerbong), asc(keahlian.urutan));

async function atur(tx: Transaksi, kunci: string, nilai: unknown) {
  await tx
    .insert(pengaturan)
    .values({ kunci, nilai })
    .onConflictDoUpdate({ target: pengaturan.kunci, set: { nilai } });
}

export const simpanGerbong = ({ gerbong }: IsianGerbong) =>
  ubah(async (tx) => {
    await atur(
      tx,
      'gerbong',
      gerbong.map(({ isi: _, ...g }) => g),
    );
    await tx.delete(keahlian);
    await tx
      .insert(keahlian)
      .values(gerbong.flatMap((g, i) => g.isi.map((k, urutan) => ({ ...k, gerbong: i, urutan }))));
  });

export const simpanProfil = ({ ucapan, ...profil }: IsianProfil) =>
  ubah(async (tx) => {
    await atur(tx, 'profil', profil);
    await atur(tx, 'ucapan', ucapan);
  });
