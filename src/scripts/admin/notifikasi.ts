/* Halaman notifikasi WhatsApp: petunjuk mengikuti layanan yang dipilih, dan tombol pesan coba. */
import { jalankan } from './formulir.ts';

const pilihan = document.querySelectorAll<HTMLInputElement>('[name=layanan]');
pilihan.forEach((p) =>
  p.addEventListener('change', () =>
    document
      .querySelectorAll<HTMLElement>('[data-layanan]')
      .forEach((el) => (el.hidden = el.dataset.layanan !== p.value)),
  ),
);

const tombol = document.querySelector<HTMLButtonElement>('[data-coba]')!,
  kabar = document.querySelector<HTMLElement>('[data-kabar-coba]')!;
tombol.onclick = async () => {
  tombol.disabled = true;
  kabar.className = 'kabar';
  kabar.textContent = 'Mengirim';
  const galat = await jalankan('cobaNotifikasi', {});
  tombol.disabled = false;
  kabar.classList.toggle('salah', !!galat);
  kabar.textContent = galat || 'Sudah dikirim. Periksa WhatsApp Anda.';
};
