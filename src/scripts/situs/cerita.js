/* Halaman cerita proyek, dibuka lewat alamat #cerita-<id proyek> */
import { $ } from './alat.js';
import { PROFIL, PROYEK, kini, nomorStasiun } from './isi.js';
import { gulir, tandai } from './menu.js';
import { sapa } from './pemandu.js';
import { pilihStasiun } from './stasiun.js';

const beranda = $('beranda'),
  CERITA = PROYEK.filter((p) => p.cerita);
let posisi = 0,
  terbuka = null;

function rute() {
  const h = location.hash.slice(1),
    p = CERITA.find((x) => 'cerita-' + x.id === h) || null;
  if (p === terbuka) return;
  if (p && !terbuka) posisi = scrollY;
  terbuka = p;
  CERITA.forEach((x) => {
    $('cerita-' + x.id).hidden = x !== p;
  });
  beranda.hidden = !!p;
  document.querySelector('.gulir').style.visibility = p ? 'hidden' : '';
  document.title = p ? p.pendek + ', cerita proyek ' + PROFIL.nama : PROFIL.judul;
  kini.bagian = p ? 'cerita' : '';
  if (p) {
    tandai(2);
    setTimeout(() => {
      if (terbuka === p && !kini.diPeron) sapa('cerita', p.pendek);
    }, 700);
    scrollTo({ top: 0, behavior: 'instant' });
    $('cerita-' + p.id)
      .querySelector('h1')
      .focus({ preventScroll: true });
    return;
  }
  const ke = h && $(h);
  if (h === 'atas') scrollTo({ top: 0, behavior: 'instant' });
  else if (h === 'proyek' || !ke) scrollTo({ top: posisi, behavior: 'instant' });
  else ke.scrollIntoView({ behavior: 'instant' });
  gulir();
}
addEventListener('hashchange', rute);
document
  .querySelectorAll('.lanjut')
  .forEach((a) => a.addEventListener('click', () => pilihStasiun(nomorStasiun(a.dataset.stasiun))));
rute();
