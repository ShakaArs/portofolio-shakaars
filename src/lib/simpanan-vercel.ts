/* Hanya dipakai di Vercel (dipasang dari astro.config.ts). Halaman depan disimpan di jaringan Vercel, jadi
   pengunjung tidak menunggu database. Bawaannya, pengunjung pertama setelah admin menyimpan masih melihat
   isi lama. Di sini simpanannya langsung dibuang, jadi yang tampil selalu isi terbaru. */
// @ts-ignore: paketnya baru dipasang saat membangun di Vercel, lihat vercel.json
import bawaan from '@astrojs/vercel/cache/provider';
// @ts-ignore
import { dangerouslyDeleteByTag } from '@vercel/functions';

export default () => ({
  ...bawaan(),
  invalidate: ({ tags = [] }: { tags?: string | string[] }) => dangerouslyDeleteByTag(tags),
});
