/* Menerima gambar dari halaman admin. Pengunjung yang belum masuk sudah ditolak di middleware. */
import type { APIRoute } from 'astro';
import { MAKS_BYTE, simpanMedia } from '../../lib/media.ts';

const tolak = (pesan: string, status: number) => Response.json({ pesan }, { status });

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.pengelola) return tolak('Sesi Anda sudah habis. Masuk lagi, ya.', 401);
  if (Number(request.headers.get('content-length')) > MAKS_BYTE * 2)
    return tolak('Gambarnya terlalu besar.', 413);
  const isi = await request.formData(),
    besar = isi.get('besar'),
    kecil = isi.get('kecil');
  if (!(besar instanceof Blob) || !(kecil instanceof Blob)) return tolak('Gambarnya tidak lengkap.', 400);
  const hasil = await simpanMedia(
    Buffer.from(await besar.arrayBuffer()),
    Buffer.from(await kecil.arrayBuffer()),
  );
  return hasil ? Response.json(hasil) : tolak('Berkas itu bukan gambar yang bisa dipakai.', 415);
};
