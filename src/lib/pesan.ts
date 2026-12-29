/* Pesan dari formulir kontak. Dikirim siapa saja, dibaca hanya oleh pengelola. */
import { createHash } from 'node:crypto';
import { and, count, desc, eq, gt, inArray, lt } from 'drizzle-orm';
import { catatPercobaan } from './batas.ts';
import { db } from './db/klien.ts';
import { percobaan, pesan } from './db/skema.ts';

const MENIT = 60_000,
  MAKS_BERUNTUN = 4, // dari satu alamat, dalam sepuluh menit
  MAKS_SEHARI = 100; // dari semua pengunjung
export const SEHALAMAN = 30;

type Baru = { nama: string; kontak: string; isi: string };

/** `galat` terisi kalau pesannya ditolak. `kembar` berarti pesan yang sama baru saja masuk. */
export async function simpanPesan(baru: Baru, alamat: string) {
  const saat = Date.now();
  const [ada] = await db
    .select({ id: pesan.id })
    .from(pesan)
    .where(
      and(
        eq(pesan.kontak, baru.kontak),
        eq(pesan.isi, baru.isi),
        eq(pesan.nama, baru.nama),
        gt(pesan.saat, saat - 10 * MENIT),
      ),
    );
  if (ada) return { kembar: true };

  // Alamat pengunjungnya tidak disimpan, hanya sidik jarinya, dan ikut terhapus setelah lewat waktunya
  await db.delete(percobaan).where(lt(percobaan.sampai, saat));
  const sidik = createHash('sha256').update(alamat).digest('base64url');
  const tunggu = await catatPercobaan(`pesan|${sidik}`, MAKS_BERUNTUN, 10 * MENIT);
  if (tunggu) return { galat: `Pesannya terlalu beruntun. Coba lagi ${tunggu} menit lagi.` };
  const [{ n }] = await db
    .select({ n: count() })
    .from(pesan)
    .where(gt(pesan.saat, saat - 24 * 60 * MENIT));
  if (n >= MAKS_SEHARI) return { galat: 'Kotak pesannya sedang penuh. Kirim lewat email dulu, ya.' };

  await db.insert(pesan).values({ ...baru, saat });
  return {};
}

export const jumlahBaru = async () =>
  (await db.select({ n: count() }).from(pesan).where(eq(pesan.dibaca, false)))[0].n;

/** Satu halaman daftar pesan, terbaru di atas. Yang tampil langsung ditandai sudah dibaca. */
export async function bukaPesan(sebelum?: number) {
  const baris = await db
    .select()
    .from(pesan)
    .where(sebelum ? lt(pesan.id, sebelum) : undefined)
    .orderBy(desc(pesan.id))
    .limit(SEHALAMAN + 1);
  const daftar = baris.slice(0, SEHALAMAN),
    baru = daftar.filter((p) => !p.dibaca).map((p) => p.id);
  if (baru.length) await db.update(pesan).set({ dibaca: true }).where(inArray(pesan.id, baru));
  return { daftar, masihAda: baris.length > SEHALAMAN };
}

export const hapusPesan = (id: string) => db.delete(pesan).where(eq(pesan.id, Number(id)));
