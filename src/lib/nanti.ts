/* Pekerjaan yang diselesaikan setelah jawaban terkirim, supaya pengunjung tidak ikut menunggu.
   Vercel menghentikan server begitu jawabannya selesai, jadi di sana pekerjaannya harus dititipkan dulu.
   Caranya sama dengan waitUntil dari @vercel/functions. */
type Konteks = { get?: () => { waitUntil?: (kerja: Promise<unknown>) => void } | undefined };

export function nanti(kerja: Promise<unknown>) {
  const aman = kerja.catch((e) => console.error(e instanceof Error ? e.message : 'Pekerjaan gagal'));
  const vercel = (globalThis as Record<symbol, unknown>)[Symbol.for('@vercel/request-context')] as
    Konteks | undefined;
  vercel?.get?.()?.waitUntil?.(aman);
}
