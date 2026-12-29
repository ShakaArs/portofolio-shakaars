/* Masuk, keluar, dan sesi pengelola. Kunci sesi hanya ada di cookie; yang disimpan di database sidik jarinya. */
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt, ne, sql } from 'drizzle-orm';
import { db } from './db/klien.ts';
import { pengelola, percobaan, sesi } from './db/skema.ts';
import { acakSandi, cocokSandi } from './sandi.ts';

export const KUKI = 'sesi';
export const LAMA_SESI = 30 * 24 * 3600; // detik
const MAKS_COBA = 5,
  LAMA_KUNCI = 15 * 60_000;

export type Pengelola = { id: number; nama: string };
const sidik = (kunci: string) => createHash('sha256').update(kunci).digest('base64url');

/* Kalau nama penggunanya tidak ada, tetap dihitung satu kali supaya lamanya sama dan tidak bisa ditebak */
let umpan: Promise<string> | undefined;

export async function masuk(nama: string, sandi: string, alamat: string) {
  const saat = Date.now(),
    kunciCoba = `${alamat}|${nama.toLowerCase()}`;
  // Dihitung dulu sebelum diperiksa, jadi permintaan yang datang bersamaan tetap terhitung semua
  const [coba] = await db
    .insert(percobaan)
    .values({ kunci: kunciCoba, jumlah: 1, sampai: saat + LAMA_KUNCI })
    .onConflictDoUpdate({
      target: percobaan.kunci,
      set: {
        jumlah: sql`CASE WHEN ${percobaan.sampai} < ${saat} THEN 1 ELSE ${percobaan.jumlah} + 1 END`,
        sampai: sql`CASE WHEN ${percobaan.sampai} < ${saat} OR ${percobaan.jumlah} < ${MAKS_COBA} THEN ${saat + LAMA_KUNCI} ELSE ${percobaan.sampai} END`,
      },
    })
    .returning();
  if (coba.jumlah > MAKS_COBA) {
    const menit = Math.max(1, Math.ceil((coba.sampai - saat) / 60_000));
    return { galat: `Terlalu banyak percobaan. Coba lagi ${menit} menit lagi.` };
  }

  const [orang] = await db.select().from(pengelola).where(eq(pengelola.nama, nama.toLowerCase()));
  const benar = await cocokSandi(
    sandi,
    orang?.sandi ?? (await (umpan ??= acakSandi(randomBytes(12).toString('hex')))),
  );
  if (!orang || !benar) return { galat: 'Nama pengguna atau kata sandinya salah.' };

  const kunci = randomBytes(32).toString('base64url');
  await db.batch([
    db.delete(percobaan).where(eq(percobaan.kunci, kunciCoba)),
    db.delete(percobaan).where(lt(percobaan.sampai, saat)),
    db.delete(sesi).where(lt(sesi.habis, saat)),
    db.insert(sesi).values({ kunci: sidik(kunci), pengelolaId: orang.id, habis: saat + LAMA_SESI * 1000 }),
  ]);
  return { kunci };
}

export async function pengelolaDari(kunci: string | undefined): Promise<Pengelola | null> {
  if (!kunci) return null;
  const [orang] = await db
    .select({ id: pengelola.id, nama: pengelola.nama })
    .from(sesi)
    .innerJoin(pengelola, eq(pengelola.id, sesi.pengelolaId))
    .where(and(eq(sesi.kunci, sidik(kunci)), gt(sesi.habis, Date.now())));
  return orang ?? null;
}

export const keluar = (kunci: string) => db.delete(sesi).where(eq(sesi.kunci, sidik(kunci)));

/** Kata sandi diganti, lalu semua perangkat lain dikeluarkan. */
export async function gantiSandi(id: number, lama: string, baru: string, kunciIni: string) {
  const [orang] = await db.select().from(pengelola).where(eq(pengelola.id, id));
  if (!orang || !(await cocokSandi(lama, orang.sandi))) return false;
  await db.batch([
    db
      .update(pengelola)
      .set({ sandi: await acakSandi(baru) })
      .where(eq(pengelola.id, id)),
    db.delete(sesi).where(and(eq(sesi.pengelolaId, id), ne(sesi.kunci, sidik(kunciIni)))),
  ]);
  return true;
}

/** Dipakai skrip di terminal: membuat pengelola, atau mengganti sandinya kalau lupa. */
export async function aturPengelola(nama: string, sandi: string) {
  const acak = await acakSandi(sandi),
    kecil = nama.toLowerCase();
  const [orang] = await db
    .insert(pengelola)
    .values({ nama: kecil, sandi: acak })
    .onConflictDoUpdate({ target: pengelola.nama, set: { sandi: acak } })
    .returning();
  await db.delete(sesi).where(eq(sesi.pengelolaId, orang.id));
}
