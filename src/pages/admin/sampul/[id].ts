/* Mengambilkan sampul video YouTube untuk halaman admin. Hanya ke server gambar YouTube, tidak ke alamat lain. */
import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ params }) => {
  if (!/^[\w-]{11}$/.test(params.id ?? '')) return new Response(null, { status: 400 });
  for (const ukuran of ['maxresdefault', 'sddefault', 'hqdefault']) {
    const r = await fetch(`https://i.ytimg.com/vi/${params.id}/${ukuran}.jpg`, {
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    if (r?.ok) return new Response(r.body, { headers: { 'Content-Type': 'image/jpeg' } });
  }
  return new Response(null, { status: 404 });
};
