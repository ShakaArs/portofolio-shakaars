/* Halaman daftar: mengurutkan dan menyembunyikan. Perubahannya langsung tersimpan. */
import { jalankan } from './formulir.ts';

export function siapkanDaftar(daftar: HTMLElement) {
  const tabel = daftar.dataset.daftar!,
    kabar = document.querySelector<HTMLElement>('[data-kabar-daftar]')!;
  const baris = () => [...daftar.querySelectorAll<HTMLElement>(':scope > [data-id]')];
  const katakan = (galat: string, jadi: string) => {
    kabar.textContent = galat || jadi;
    kabar.classList.toggle('salah', !!galat);
  };
  const rapikan = () =>
    baris().forEach((b, i, semua) => {
      b.querySelector<HTMLButtonElement>('[data-naik]')!.disabled = i === 0;
      b.querySelector<HTMLButtonElement>('[data-turun]')!.disabled = i === semua.length - 1;
    });
  rapikan();

  let antre = Promise.resolve(); // kiriman dijalankan satu per satu, supaya urutan terakhir yang menang
  daftar.addEventListener('click', (e) => {
    const tombol = (e.target as Element).closest<HTMLButtonElement>('[data-naik], [data-turun]'),
      ini = tombol?.closest<HTMLElement>('[data-id]');
    if (!tombol || !ini) return;
    const naik = tombol.matches('[data-naik]'),
      semua = baris(),
      i = semua.indexOf(ini),
      lain = semua[i + (naik ? -1 : 1)];
    if (!lain) return;
    if (naik) lain.before(ini);
    else lain.after(ini);
    rapikan();
    (tombol.disabled ? ini.querySelector<HTMLElement>('.alat button:not(:disabled)') : tombol)?.focus();
    const id = baris().map((b) => b.dataset.id);
    antre = antre.then(async () =>
      katakan(await jalankan('urutkan', { tabel, id }), 'Urutan baru tersimpan.'),
    );
  });

  daftar.addEventListener('change', async (e) => {
    const saklar = e.target as HTMLInputElement,
      ini = saklar.closest<HTMLElement>('[data-id]')!;
    const galat = await jalankan('tampilkan', { tabel, id: ini.dataset.id, tampil: saklar.checked });
    if (galat) saklar.checked = !saklar.checked;
    ini.classList.toggle('sembunyi', !saklar.checked);
    katakan(galat, saklar.checked ? 'Sekarang tampil di website.' : 'Disembunyikan dari website.');
  });
}
