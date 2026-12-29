/* Memasukkan isi dari db/isi-awal.ts ke database yang masih kosong. */
import { count } from 'drizzle-orm';
import { GERBONG, PROFIL, PROYEK, STASIUN, UCAPAN } from '../db/isi-awal.ts';
import { db } from '../src/lib/db/klien.ts';
import { untukKalimat } from '../src/lib/jadwal.ts';
import { foto, keahlian, pengaturan, pengelola, proyek, stasiun } from '../src/lib/db/skema.ts';

const jumlah = async (tabel: typeof pengaturan | typeof pengelola) =>
  (await db.select({ n: count() }).from(tabel))[0].n;

export const adaPengelola = async () => (await jumlah(pengelola)) > 0;

export async function pasangIsiAwal() {
  if (await jumlah(pengaturan)) return;
  const barisStasiun = STASIUN.map(({ foto: _, kenangan: __, ...s }, urutan) => ({
    ...s,
    tahun: untukKalimat(s),
    urutan,
  }));
  const barisFoto = STASIUN.flatMap((s) => [
    ...s.foto.map((f, urutan) => ({ ...f, stasiunId: s.id, kelompok: 'produk' as const, urutan })),
    ...s.kenangan.map((f, urutan) => ({ ...f, stasiunId: s.id, kelompok: 'kenangan' as const, urutan })),
  ]);
  const barisProyek = PROYEK.map((p, urutan) => ({ ceritaBab: [], ...p, urutan }));
  const barisKeahlian = GERBONG.flatMap((g, gerbong) =>
    g.isi.map((k, urutan) => ({ ...k, gerbong, urutan })),
  );
  await db.batch([
    db.insert(stasiun).values(barisStasiun as (typeof stasiun.$inferInsert)[]),
    db.insert(foto).values(barisFoto),
    db.insert(proyek).values(barisProyek as (typeof proyek.$inferInsert)[]),
    db.insert(keahlian).values(barisKeahlian as (typeof keahlian.$inferInsert)[]),
    db.insert(pengaturan).values([
      { kunci: 'profil', nilai: PROFIL },
      { kunci: 'gerbong', nilai: GERBONG.map(({ isi: _, ...g }) => g) },
      { kunci: 'ucapan', nilai: UCAPAN },
    ]),
  ]);
  console.log(
    `Isi awal masuk: ${barisStasiun.length} stasiun, ${barisProyek.length} proyek, ${barisFoto.length} foto.`,
  );
}
