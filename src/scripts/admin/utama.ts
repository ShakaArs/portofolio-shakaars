/* Titik mulai halaman admin. Tiap bagian hanya jalan kalau ada di halaman. */
import { siapkanDaftar } from './daftar.ts';
import { jalankan, lupakanPerubahan, siapkanFormulir } from './formulir.ts';
import { siapkanLarik } from './larik.ts';
import { siapkanGambar, siapkanLarikFoto } from './unggah.ts';

const semua = <T extends HTMLElement>(pilih: string, fn: (el: T) => void) =>
  document.querySelectorAll<T>(pilih).forEach(fn);

semua<HTMLElement>('[data-larik]', siapkanLarik);
semua<HTMLElement>('[data-unggah]', siapkanLarikFoto);
semua<HTMLElement>('[data-gambar]', siapkanGambar);
semua<HTMLElement>('[data-daftar]', siapkanDaftar);
semua<HTMLFormElement>('form[data-aksi]', siapkanFormulir);

/* Papan nama stasiun ikut berubah selama diketik */
semua<HTMLElement>('[data-cermin]', (el) => {
  const asal = document.querySelector<HTMLInputElement>(`[name="${el.dataset.cermin}"]`)!,
    awal = el.textContent;
  const tiru = () => (el.textContent = asal.value.trim() || awal);
  asal.addEventListener('input', tiru);
  if (asal.value) tiru();
});

/* Bagian yang hanya terlihat kalau saklarnya nyala */
semua<HTMLElement>('[data-kalau]', (el) => {
  const saklar = document.querySelector<HTMLInputElement>(`[name="${el.dataset.kalau}"]`)!;
  const atur = () => (el.hidden = !saklar.checked);
  saklar.addEventListener('change', atur);
  atur();
});

semua<HTMLElement>('[data-hapus]', (kotak) => {
  const dialog = kotak.querySelector('dialog')!,
    kabar = kotak.querySelector('[data-kabar]')!,
    ya = kotak.querySelector<HTMLButtonElement>('[data-ya]')!;
  kotak.querySelector<HTMLElement>('[data-buka]')!.onclick = () => {
    kabar.textContent = '';
    dialog.showModal();
  };
  kotak.querySelector<HTMLElement>('[data-tutup]')!.onclick = () => dialog.close();
  ya.onclick = async () => {
    ya.disabled = true;
    const galat = await jalankan(kotak.dataset.hapus!, { id: kotak.dataset.id });
    ya.disabled = false;
    kabar.textContent = galat;
    if (galat) return;
    lupakanPerubahan();
    location.href = kotak.dataset.lanjut!;
  };
});

semua<HTMLButtonElement>('[data-keluar]', (tombol) => {
  tombol.onclick = async () => {
    await jalankan('keluar', {});
    location.href = '/admin/masuk';
  };
});
