/* Titik mulai halaman depan. Urutannya sama dengan urutan bagian di halaman. */
import { $, dekat, muat } from './alat.js';
import { STASIUN, kini } from './isi.js';
import { tokoh } from './pemandu.js';
import { adegan } from './masinis.js';
import './menu.js';
import './jam.js';
import './bersama.js';
import { kenangan } from './kenangan.js';
import { rel, stasiun } from './stasiun.js';
import './jadwal.js';
import { zum } from './tumpukan.js';
import { muatGambar } from './tiket.js';
import './gerbong.js';
import './pesan.js';
import './cerita.js';
import './jeda.js';

/* Gambar diunduh sebelum bagiannya terlihat, sisanya menyusul satu per satu */
stasiun(kini.st, true);
dekat($('rute'), '900px', async () => {
  rel.siap(kini.st);
  kini.fotoBoleh = true;
  kenangan(STASIUN[kini.st]);
  $('tumpuk')
    .querySelectorAll('img[data-src]')
    .forEach((i) => {
      i.src = i.dataset.src;
    });
  for (const s of STASIUN) for (const f of [...s.kenangan, ...s.foto]) await muat(f.kecil);
});
dekat($('proyek'), '900px', muatGambar);

window.situs = { adegan, tokoh, rel, zum }; // untuk pemeriksaan
