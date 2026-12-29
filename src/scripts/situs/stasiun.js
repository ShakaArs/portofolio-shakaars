import { $, aman, getar, ikon, jepit, lebar, teks, caraGulir } from './alat.js';
import { PROYEK, STASIUN, UCAPAN, kini } from './isi.js';
import { kenangan } from './kenangan.js';
import { AdeganStasiun } from './mesin/adegan-stasiun.js';
import { main, topi } from './pemandu.js';
import { pilih, saring } from './tiket.js';
import { tumpukan } from './tumpukan.js';

/* Papan nama stasiun: digambar dari data, lalu dipasang di papan yang berdiri di peron */
const huruf = document.fonts
  ? Promise.all(['700', '600'].map((b) => document.fonts.load(b + ' 60px "Zalando Sans"'))).catch(() => {})
  : Promise.resolve();
async function papanNama(i) {
  await huruf;
  const s = STASIUN[i],
    k = document.createElement('canvas'),
    c = k.getContext('2d'),
    W = (k.width = 1536),
    H = (k.height = 444),
    F = 'px "Zalando Sans", system-ui, sans-serif',
    judul = s.pendek.toUpperCase();
  c.fillStyle = '#252272';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#f06b24';
  c.fillRect(0, H - 34, W, 34);
  c.fillStyle = '#fff';
  c.fillRect(0, H - 42, W, 8);
  c.textBaseline = 'alphabetic';
  c.fillStyle = '#ffb27f';
  c.font = '600 62' + F;
  c.fillText(s.label, 72, 108);
  c.textAlign = 'right';
  c.fillStyle = '#fff';
  c.fillText(s.tahun.replace(' sampai ', '–'), W - 72, 108);
  c.textAlign = 'left';
  let u = 230;
  c.font = '700 ' + u + F;
  u = Math.min(u, Math.floor((u * (W - 144)) / c.measureText(judul).width));
  c.font = '700 ' + u + F;
  c.fillText(judul, 72 - u * 0.05, 252 + u * 0.36);
  return k;
}

/* Perjalanan: kereta datang ke stasiun yang dipilih, ceritanya dan tumpukan fotonya ikut berganti */
const JEDA = 4200;
let putar = false,
  jamPutar = 0;
$('peta').style.setProperty('--n', STASIUN.length);
$('titik').innerHTML = STASIUN.map(
  (s) =>
    `<button type="button" aria-label="${aman(s.pendek)}, ${aman(s.tahun)}"><i>${ikon(s.kuliah ? 'toga' : 'koper')}</i><span class="panjang">${aman(s.pendek)}</span><span class="singkat">${aman(s.kode)}</span><small>${aman(s.th)}</small></button>`,
).join('');
const titik = [...$('titik').children];
export const rel = AdeganStasiun($('adegan'), $('kanvas-rute'), STASIUN, papanNama, {
  pindah: (i) => {
    getar(8);
    henti();
    stasiun(i);
  },
  tiba: (i) => {
    if (i !== kini.st) return;
    if (!kini.diPeron && kini.bagian === 'rute')
      main(
        STASIUN[i].wisuda
          ? [...topi(STASIUN[i].ucapan, 1500), ['sapa', 1800]]
          : [['sapa', 2500, STASIUN[i].ucapan]],
      );
    if (putar) {
      if (i === STASIUN.length - 1) henti();
      else jamPutar = setTimeout(() => stasiun(i + 1), JEDA);
    }
  },
});
export function stasiun(i, awal) {
  const lama = kini.st;
  kini.st = jepit(0, STASIUN.length - 1, i);
  const s = STASIUN[kini.st];
  $('peta').style.setProperty('--i', kini.st);
  titik.forEach((b, n) => {
    b.setAttribute('aria-pressed', n === kini.st);
    b.classList.toggle('lewat', n <= kini.st);
  });
  $('st-mundur').disabled = !kini.st;
  $('st-maju').disabled = kini.st === STASIUN.length - 1;
  teks('st-label', s.label);
  teks('st-tahun', s.tahun);
  teks('st-nama', s.nama);
  teks('st-peran', s.peran);
  teks('st-isi', s.isi);
  $('st-proyek').innerHTML = PROYEK.filter((p) => p.stasiunId === s.id)
    .map(
      (p) => `<button type="button" data-id="${p.id}"><span>${aman(p.nama)}</span>${ikon('kanan')}</button>`,
    )
    .join('');
  // Tautannya biasanya ada di dinding kenangan. Kalau stasiunnya belum punya kenangan, tampil di sini.
  const taut = s.kenangan.length ? [] : s.tautan;
  $('st-taut').hidden = !taut.length;
  $('st-taut').innerHTML = taut
    .map(
      (t) =>
        `<a class="pil garis" href="${aman(t.url)}" target="_blank" rel="noopener">${aman(t.teks)}${ikon('luar')}</a>`,
    )
    .join('');
  $('adegan').setAttribute('aria-label', 'Kereta datang dari tikungan lalu berhenti di stasiun ' + s.pendek);
  tumpukan(s);
  kenangan(s);
  rel.ke(kini.st);
  if (!awal && lama !== kini.st && !kini.diPeron && kini.bagian === 'rute' && lebar.matches)
    main(
      s.wisuda
        ? [['arah', 3600, UCAPAN.menuju + ' ' + s.pendek]]
        : [
            ['peluit', 1200, UCAPAN.peluit],
            ['arah', 2800, UCAPAN.menuju + ' ' + s.pendek],
          ],
    );
}
function henti() {
  putar = false;
  clearTimeout(jamPutar);
  $('st-putar').setAttribute('aria-pressed', false);
  $('st-putar').innerHTML = ikon('putar', 1) + '<span>Putar perjalanan</span>';
}
$('st-putar').onclick = () => {
  if (putar) {
    henti();
    return;
  }
  putar = true;
  $('st-putar').setAttribute('aria-pressed', true);
  $('st-putar').innerHTML = ikon('henti', 1) + '<span>Berhenti</span>';
  $('peta').scrollIntoView({ block: 'start', behavior: caraGulir });
  if (kini.st === STASIUN.length - 1) stasiun(0);
  else if (rel.keadaan.tahap === 'diam') stasiun(kini.st + 1);
};
export const pilihStasiun = (i) => {
  henti();
  stasiun(i);
};
/* Kalau adegannya belum kelihatan utuh, layarnya digeser secukupnya supaya keretanya terlihat datang.
   Tombol yang barusan ditekan tidak boleh ikut hilang ke balik menu atas. */
function perlihatkan(tombol) {
  const kurang = $('adegan').getBoundingClientRect().bottom + 16 - innerHeight,
    boleh = tombol.getBoundingClientRect().top - 96,
    d = Math.min(kurang, boleh);
  if (d > 4) scrollBy({ top: d, behavior: caraGulir });
}
const dariTombol = (b, ke) => {
  b.onclick = () => {
    pilihStasiun(ke());
    perlihatkan(b);
  };
};
titik.forEach((b, i) => dariTombol(b, () => i));
dariTombol($('st-mundur'), () => kini.st - 1);
dariTombol($('st-maju'), () => kini.st + 1);
$('st-proyek').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  henti();
  saring('Semua');
  pilih(b.dataset.id);
  $('proyek').scrollIntoView();
};
