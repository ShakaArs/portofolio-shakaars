/* Tombol menghentikan atau menjalankan lagi semua animasi, untuk perangkat yang meminta sedikit gerakan */
import { $, diam, ikon } from './alat.js';
import { ganti, tenang } from './mesin/tenang.js';

const b = $('jeda');
if (tenang) {
  // Saat dihentikan, tombolnya bertulisan, supaya jelas kenapa halamannya diam dan cara menjalankannya lagi
  b.innerHTML = diam ? ikon('putar') + '<span>Jalankan animasi</span>' : ikon('henti');
  b.classList.toggle('teks', diam);
  if (!diam) {
    b.title = 'Hentikan animasi';
    b.setAttribute('aria-label', b.title);
  }
  b.onclick = ganti;
  b.hidden = false;
}
