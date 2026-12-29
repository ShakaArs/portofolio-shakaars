/* Gambar unggahan: /media/<id> untuk ukuran besar, /media/<id>-k untuk yang kecil.
   Id-nya dihitung dari isi gambar, jadi browser boleh menyimpannya selamanya. */
import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../lib/db/klien.ts';
import { media } from '../../lib/db/skema.ts';

export const GET: APIRoute = async ({ params }) => {
  const [, id, kecil] = params.nama?.match(/^([0-9a-f]{24})(-k)?$/) ?? [];
  const [ada] = id
    ? await db
        .select({ tipe: media.tipe, isi: kecil ? media.kecil : media.besar })
        .from(media)
        .where(eq(media.id, id))
    : [];
  if (!ada) return new Response('Gambarnya tidak ada.', { status: 404 });
  return new Response(new Uint8Array(ada.isi), {
    headers: {
      'Content-Type': ada.tipe,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'CDN-Cache-Control': 'public, max-age=31536000',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
