/* Tombol menghentikan atau menjalankan lagi semua animasi, untuk perangkat yang meminta sedikit gerakan */
import { $, diam, ikon } from './alat.js';
import { ganti, tenang } from './mesin/tenang.js';

const b = $('jeda');
if (tenang) {
  b.innerHTML = ikon(diam ? 'putar' : 'henti');
  b.title = diam ? 'Jalankan animasi' : 'Hentikan animasi';
  b.setAttribute('aria-label', b.title);
  b.onclick = ganti;
  b.hidden = false;
}
