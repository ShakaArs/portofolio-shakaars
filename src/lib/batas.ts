/* Menahan yang mencoba berulang-ulang: tebakan kata sandi dan pesan beruntun. */
import { sql } from 'drizzle-orm';
import { db } from './db/klien.ts';
import { percobaan } from './db/skema.ts';

/** Mencatat satu percobaan. Hasilnya berapa menit lagi harus menunggu, atau 0 kalau masih boleh. */
export async function catatPercobaan(kunci: string, maks: number, lama: number) {
  const saat = Date.now();
  // Dihitung dulu sebelum diperiksa, jadi permintaan yang datang bersamaan tetap terhitung semua
  const [coba] = await db
    .insert(percobaan)
    .values({ kunci, jumlah: 1, sampai: saat + lama })
    .onConflictDoUpdate({
      target: percobaan.kunci,
      set: {
        jumlah: sql`CASE WHEN ${percobaan.sampai} < ${saat} THEN 1 ELSE ${percobaan.jumlah} + 1 END`,
        sampai: sql`CASE WHEN ${percobaan.sampai} < ${saat} OR ${percobaan.jumlah} < ${maks} THEN ${saat + lama} ELSE ${percobaan.sampai} END`,
      },
    })
    .returning();
  return coba.jumlah > maks ? Math.max(1, Math.ceil((coba.sampai - saat) / 60_000)) : 0;
}
