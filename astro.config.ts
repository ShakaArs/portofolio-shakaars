import { existsSync } from 'node:fs';
import { defineConfig, passthroughImageService } from 'astro/config';
import node from '@astrojs/node';

// Isi .env dibaca di sini supaya `npm run dev` memakai database yang sama dengan skrip lain.
if (existsSync('.env')) process.loadEnvFile('.env');

// Di Vercel dipakai adapternya sendiri, yang dipasang oleh vercel.json. Di tempat lain, server Node biasa.
const diVercel = !!process.env.VERCEL;
const paketVercel = '@astrojs/vercel';
const adapter = diVercel
  ? (await import(/* @vite-ignore */ paketVercel)).default()
  : node({ mode: 'standalone', bodySizeLimit: 8 * 1024 * 1024 });

export default defineConfig({
  output: 'server',
  adapter,
  ...(diVercel && {
    cache: {
      provider: { name: 'vercel', entrypoint: new URL('./src/lib/simpanan-vercel.ts', import.meta.url) },
    },
  }),
  devToolbar: { enabled: false },
  // Gambarnya sudah dikecilkan sebelum diunggah, jadi pengolah gambar bawaan tidak perlu ikut dipasang
  image: { service: passthroughImageService() },
  // Asal permintaan diperiksa di src/middleware.ts, supaya tetap benar di balik nginx atau Cloudflare.
  security: { checkOrigin: false },
  vite: { ssr: { external: ['@libsql/client', 'libsql'] } },
});
