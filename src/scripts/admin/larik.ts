/* Baris yang bisa ditambah, dihapus, dan diurutkan di dalam formulir. */
export const barisDi = (larik: HTMLElement) => [
  ...larik.querySelectorAll<HTMLElement>(':scope > [data-baris]'),
];
export const beriTahu = (el: HTMLElement) => el.dispatchEvent(new Event('input', { bubbles: true }));

export function rapikanLarik(larik: HTMLElement) {
  const baris = barisDi(larik),
    maks = Number(larik.dataset.maks);
  baris.forEach((b, i) => {
    b.querySelector<HTMLButtonElement>('[data-naik]')!.disabled = i === 0;
    b.querySelector<HTMLButtonElement>('[data-turun]')!.disabled = i === baris.length - 1;
  });
  larik
    .querySelectorAll<HTMLButtonElement | HTMLInputElement>(
      '[data-tambah], [data-berkas], [data-ambil-video]',
    )
    .forEach((t) => (t.disabled = baris.length >= maks));
}

export function tambahBaris(larik: HTMLElement, isi: Record<string, string> = {}) {
  const baris = larik
    .querySelector('template')!
    .content.querySelector('[data-baris]')!
    .cloneNode(true) as HTMLElement;
  for (const [nama, nilai] of Object.entries(isi))
    baris.querySelector<HTMLInputElement>(`[data-isi="${nama}"]`)!.value = nilai;
  const terakhir = barisDi(larik).at(-1);
  if (terakhir) terakhir.after(baris);
  else larik.querySelector('template')!.after(baris);
  rapikanLarik(larik);
  beriTahu(larik);
  return baris;
}

export function siapkanLarik(larik: HTMLElement) {
  larik.addEventListener('click', (e) => {
    const tombol = (e.target as Element).closest('button'),
      baris = tombol?.closest<HTMLElement>('[data-baris]');
    if (tombol?.matches('[data-tambah]'))
      return tambahBaris(larik).querySelector<HTMLElement>('input, textarea')?.focus();
    if (!tombol || !baris) return;
    const semua = barisDi(larik),
      i = semua.indexOf(baris);
    if (tombol.matches('[data-naik]')) semua[i - 1]?.before(baris);
    else if (tombol.matches('[data-turun]')) semua[i + 1]?.after(baris);
    else if (tombol.matches('[data-buang]')) baris.remove();
    else return;
    rapikanLarik(larik);
    beriTahu(larik);
    if (baris.isConnected)
      (tombol.disabled ? baris.querySelector<HTMLElement>('.alat button:not(:disabled)') : tombol)?.focus();
  });
  rapikanLarik(larik);
}
