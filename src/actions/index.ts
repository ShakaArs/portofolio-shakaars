/* Yang bisa dilakukan lewat website. `kirimPesan` untuk pengunjung dan `masuk` untuk pengelola.
   Sisanya hanya untuk pengelola yang sudah masuk. */
import { ActionError, defineAction, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import { LABEL_ISI } from '../lib/isi.ts';
import * as kelola from '../lib/kelola.ts';
import * as akun from '../lib/masuk.ts';
import { nanti } from '../lib/nanti.ts';
import { cobaNotifikasi, kabarkan, simpanNotifikasi } from '../lib/notifikasi.ts';
import { hapusPesan, simpanPesan } from '../lib/pesan.ts';
import {
  sahGerbong,
  sahNotifikasi,
  sahPesan,
  sahProfil,
  sahProyek,
  sahSandi,
  sahStasiun,
} from '../lib/sah.ts';

/** Menjalankan satu pekerjaan, dan mengubah kesalahannya jadi pesan yang bisa dibaca pengelola. */
async function kerjakan<H>(kerja: () => Promise<H>) {
  try {
    return await kerja();
  } catch (e) {
    if (e instanceof ActionError) throw e;
    if (e instanceof kelola.Ditolak) throw new ActionError({ code: 'CONFLICT', message: e.message });
    console.error(e);
    throw new ActionError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Belum berhasil karena databasenya bermasalah. Coba sekali lagi.',
    });
  }
}

function untukPengelola<S extends z.ZodType, H>(
  input: S,
  kerja: (isi: z.output<S>, ctx: ActionAPIContext) => Promise<H>,
) {
  const handler = async (isi: z.output<S>, ctx: ActionAPIContext) => {
    if (!ctx.locals.pengelola)
      throw new ActionError({ code: 'UNAUTHORIZED', message: 'Sesi Anda sudah habis. Masuk lagi, ya.' });
    return kerjakan(() => kerja(isi, ctx));
  };
  // TypeScript belum bisa menyamakan S yang umum dengan tipe milik Astro, jadi dibantu di sini
  return defineAction<H, undefined, S>({
    input,
    handler: handler as Parameters<typeof defineAction<H, undefined, S>>[0]['handler'],
  });
}

/** Untuk aksi yang mengubah isi website: halaman depan yang tersimpan di jaringan ikut dibuang. */
function ubahIsi<S extends z.ZodType, H>(input: S, kerja: (isi: z.output<S>) => Promise<H>) {
  return untukPengelola(input, async (isi, ctx) => {
    const hasil = await kerja(isi);
    // Isinya sudah tersimpan. Kalau membuangnya gagal, halaman depan tetap berganti sendiri dalam satu menit.
    if (ctx.cache.enabled) await ctx.cache.invalidate({ tags: LABEL_ISI }).catch(console.error);
    return hasil;
  });
}

/** Alamat website untuk ditulis di notifikasi. Di Vercel diambil dari Vercel, bukan dari permintaan pengunjung. */
const alamatWebsite = (ctx: ActionAPIContext) => {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : ctx.url.origin;
};
const tolakKalau = (galat: string) => {
  if (galat) throw new ActionError({ code: 'CONFLICT', message: galat });
};

const satuId = z.object({ id: z.string().min(1).max(60) });
const tabel = z.enum(['stasiun', 'proyek']);

export const server = {
  kirimPesan: defineAction({
    input: sahPesan,
    handler: ({ jebakan, ...isi }, ctx) =>
      kerjakan(async () => {
        if (jebakan) throw new ActionError({ code: 'BAD_REQUEST', message: 'Pesannya belum terkirim.' });
        const { galat, kembar } = await simpanPesan(isi, ctx.clientAddress);
        if (galat) throw new ActionError({ code: 'TOO_MANY_REQUESTS', message: galat });
        if (!kembar) nanti(kabarkan(isi, alamatWebsite(ctx)));
      }),
  }),
  masuk: defineAction({
    input: z.object({
      nama: z.string().trim().min(1, 'Belum diisi.').max(60),
      sandi: z.string().min(1, 'Belum diisi.').max(200),
    }),
    handler: async ({ nama, sandi }, ctx) => {
      const hasil = await kerjakan(() => akun.masuk(nama, sandi, ctx.clientAddress));
      if ('galat' in hasil) throw new ActionError({ code: 'UNAUTHORIZED', message: hasil.galat });
      const aman = ctx.url.protocol === 'https:' || ctx.request.headers.get('x-forwarded-proto') === 'https';
      ctx.cookies.set(akun.KUKI, hasil.kunci!, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: aman,
        maxAge: akun.LAMA_SESI,
      });
    },
  }),
  keluar: untukPengelola(z.object({}), async (_, ctx) => {
    await akun.keluar(ctx.cookies.get(akun.KUKI)!.value);
    ctx.cookies.delete(akun.KUKI, { path: '/' });
  }),
  gantiSandi: untukPengelola(sahSandi, async ({ lama, baru }, ctx) => {
    const ya = await akun.gantiSandi(ctx.locals.pengelola!.id, lama, baru, ctx.cookies.get(akun.KUKI)!.value);
    if (!ya) throw new ActionError({ code: 'CONFLICT', message: 'Kata sandi yang sekarang salah.' });
  }),

  hapusPesan: untukPengelola(satuId, async ({ id }) => void (await hapusPesan(id))),
  simpanNotifikasi: untukPengelola(sahNotifikasi, async (isi) => tolakKalau(await simpanNotifikasi(isi))),
  cobaNotifikasi: untukPengelola(z.object({}), async () => tolakKalau(await cobaNotifikasi())),

  simpanStasiun: ubahIsi(sahStasiun, async (isi) => ({ id: await kelola.simpanStasiun(isi) })),
  hapusStasiun: ubahIsi(satuId, ({ id }) => kelola.hapusStasiun(id)),
  simpanProyek: ubahIsi(sahProyek, async (isi) => ({ id: await kelola.simpanProyek(isi) })),
  hapusProyek: ubahIsi(satuId, ({ id }) => kelola.hapusProyek(id)),
  urutkan: ubahIsi(z.object({ tabel, id: z.array(z.string()).max(500) }), (i) =>
    kelola.urutkan(i.tabel, i.id),
  ),
  tampilkan: ubahIsi(satuId.extend({ tabel, tampil: z.boolean() }), (i) =>
    kelola.tampilkan(i.tabel, i.id, i.tampil),
  ),
  simpanGerbong: ubahIsi(sahGerbong, (isi) => kelola.simpanGerbong(isi)),
  simpanProfil: ubahIsi(sahProfil, (isi) => kelola.simpanProfil(isi)),
};
