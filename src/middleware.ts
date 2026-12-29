/* Dilewati setiap permintaan. Tugasnya: menolak kiriman dari situs lain, dan menjaga /admin. */
import { defineMiddleware } from 'astro:middleware';
import { KUKI, pengelolaDari } from './lib/masuk.ts';

const MASUK = '/admin/masuk';

/** Kiriman (POST dan sejenisnya) hanya diterima dari halaman website ini sendiri. */
function dariSendiri(r: Request) {
  const situs = r.headers.get('sec-fetch-site');
  if (situs) return situs === 'same-origin';
  const asal = r.headers.get('origin'),
    tuan = r.headers.get('x-forwarded-host') ?? r.headers.get('host');
  try {
    return !!asal && new URL(asal).host === tuan;
  } catch {
    return false;
  }
}

export const onRequest = defineMiddleware(async (ctx, lanjut) => {
  const { request, url, cookies, locals } = ctx;
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method) && !dariSendiri(request)) {
    return new Response('Permintaan dari situs lain ditolak.', { status: 403 });
  }

  const admin = /^\/admin(\/|$)/.test(url.pathname);
  locals.pengelola = null;
  if (!admin && !url.pathname.startsWith('/_actions/')) return lanjut();

  locals.pengelola = await pengelolaDari(cookies.get(KUKI)?.value);
  if (admin && !locals.pengelola && url.pathname !== MASUK) {
    return request.method === 'GET' ? ctx.redirect(MASUK) : new Response('Masuk dulu.', { status: 401 });
  }
  if (locals.pengelola && url.pathname === MASUK) return ctx.redirect('/admin');

  const jawab = await lanjut();
  jawab.headers.set('Cache-Control', 'no-store');
  jawab.headers.set('X-Robots-Tag', 'noindex');
  jawab.headers.set('X-Frame-Options', 'DENY');
  jawab.headers.set('X-Content-Type-Options', 'nosniff');
  jawab.headers.set('Referrer-Policy', 'same-origin');
  return jawab;
});
