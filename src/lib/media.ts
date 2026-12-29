/* Gambar yang diunggah lewat admin. Ukurannya sudah dikecilkan di browser, di sini diperiksa lalu disimpan. */
import { createHash } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { db } from './db/klien.ts';
import { media } from './db/skema.ts';

export const MAKS_BYTE = 4 * 1024 * 1024;

/** Jenis gambar dibaca dari isinya, bukan dari nama berkasnya. */
export function jenisGambar(b: Buffer) {
  if (b.length > 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP')
    return 'image/webp';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  return null;
}

export async function simpanMedia(besar: Buffer, kecil: Buffer) {
  const tipe = jenisGambar(besar);
  if (!tipe || tipe !== jenisGambar(kecil) || besar.length > MAKS_BYTE || kecil.length > MAKS_BYTE)
    return null;
  const id = createHash('sha256').update(besar).digest('hex').slice(0, 24),
    dibuat = Date.now();
  await db
    .insert(media)
    .values({ id, tipe, besar, kecil, dibuat })
    .onConflictDoUpdate({ target: media.id, set: { dibuat } });
  return { besar: `/media/${id}`, kecil: `/media/${id}-k` };
}

/** Gambar yang tidak dipakai di mana pun dibuang, kecuali yang baru diunggah hari ini dan mungkin belum disimpan. */
export const buangSisa = () =>
  db.run(sql`DELETE FROM media WHERE dibuat < ${Date.now() - 24 * 3600_000}
    AND NOT EXISTS (SELECT 1 FROM foto WHERE besar = '/media/' || media.id)
    AND NOT EXISTS (SELECT 1 FROM stasiun WHERE logo = '/media/' || media.id)
    AND NOT EXISTS (SELECT 1 FROM proyek WHERE gambar = '/media/' || media.id OR cerita_gambar = '/media/' || media.id)`);
