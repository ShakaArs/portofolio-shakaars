import { lama as lamanya, panjang, untukKalimat, untukPapan } from '../../lib/jadwal.ts';
import { $, aman, getar, ikon, jepit, lebar, teks, caraGulir } from './alat.js';
import { PROYEK, STASIUN, UCAPAN, kini } from './isi.js';
import { kenangan } from './kenangan.js';
import { AdeganStasiun } from './mesin/adegan-stasiun.js';
import { Mesin } from './mesin/mesin.js';
import { main, topi } from './pemandu.js';
import { tebal } from './tebal.js';
import { pilih, saring } from './tiket.js';
import { tumpukan } from './tumpukan.js';

/* Papan nama stasiun: digambar dari data, lalu dipasang di papan yang berdiri di peron */
const huruf = document.fonts
  ? Promise.all(['700', '600'].map((b) => document.fonts.load(b + ' 60px "Zalando Sans"'))).catch(() => {})
  : Promise.resolve();
const muatkan = (c, teks, berat, u, lebar, F) => {
  c.font = `${berat} ${u}${F}`;
  const u2 = Math.min(u, Math.floor((u * lebar) / c.measureText(teks).width));
  c.font = `${berat} ${u2}${F}`;
  return u2;
};
/* Nama panjang dipecah jadi dua baris yang paling seimbang */
const duaBaris = (judul) => {
  const kata = judul.split(' ');
  return kata
    .slice(1)
    .map((_, n) => [kata.slice(0, n + 1).join(' '), kata.slice(n + 1).join(' ')])
    .sort((a, b) => Math.max(...a.map((x) => x.length)) - Math.max(...b.map((x) => x.length)))[0];
};
async function papanNama(i) {
  const s = STASIUN[i],
    [logo] = await Promise.all([s.logo && Mesin.muat(s.logo).catch(() => null), huruf]),
    k = document.createElement('canvas'),
    c = k.getContext('2d'),
    W = (k.width = 1536),
    H = (k.height = 444),
    F = 'px "Zalando Sans", system-ui, sans-serif',
    judul = s.pendek.toUpperCase(),
    tahun = untukPapan(s);
  c.fillStyle = '#252272';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#f06b24';
  c.fillRect(0, H - 34, W, 34);
  c.fillStyle = '#fff';
  c.fillRect(0, H - 42, W, 8);

  /* Logo di kotak putih. Kotaknya melebar kalau logonya melebar. */
  let kiri = 72;
  if (logo) {
    const T = 306,
      rasio = logo.naturalWidth / logo.naturalHeight,
      lb = Math.min(254 * Math.max(rasio, 0.6), 400),
      tb = lb / rasio,
      kotak = Math.max(T, lb + 48);
    c.strokeStyle = '#fff';
    c.lineWidth = 48;
    c.lineJoin = 'round'; // sudutnya membulat tanpa roundRect, yang belum ada di Safari lama
    c.strokeRect(72, 72, kotak - 48, T - 48);
    c.fillRect(72, 72, kotak - 48, T - 48);
    c.imageSmoothingQuality = 'high';
    c.drawImage(logo, 48 + (kotak - lb) / 2, 48 + (T - tb) / 2, lb, tb);
    kiri = 48 + kotak + 48;
  }
  const lebar = W - 72 - kiri;
  c.textBaseline = 'alphabetic';
  c.textAlign = 'right';
  c.font = '600 62' + F;
  c.fillText(tahun, W - 72, 108);
  const sisa = lebar - c.measureText(tahun).width - 48;
  c.textAlign = 'left';
  c.fillStyle = '#ffb27f';
  muatkan(c, s.label, 600, 62, sisa, F);
  c.fillText(s.label, kiri, 108);
  c.fillStyle = '#fff';
  const u = muatkan(c, judul, 700, logo ? 210 : 230, lebar, F),
    dua = duaBaris(judul);
  if (dua) {
    const u2 = Math.min(...dua.map((b) => muatkan(c, b, 700, 124, lebar, F)));
    if (u2 > u * 1.08) {
      c.font = `700 ${u2}${F}`;
      dua.forEach((b, n) => c.fillText(b, kiri - u2 * 0.05, 240 + n * u2 * 1.02));
      return k;
    }
    c.font = `700 ${u}${F}`;
  }
  c.fillText(judul, kiri - u * 0.05, 252 + u * 0.36);
  return k;
}

/* Perjalanan: kereta datang ke stasiun yang dipilih, ceritanya dan tumpukan fotonya ikut berganti */
const JEDA = 4200;
let putar = false,
  jamPutar = 0;
$('peta').style.setProperty('--n', STASIUN.length);
$('titik').innerHTML = STASIUN.map(
  (s) =>
    `<button type="button" aria-label="${aman(s.pendek)}, ${aman(untukKalimat(s))}"><i>${ikon(s.kuliah ? 'toga' : 'koper')}</i><span class="panjang">${aman(s.pendek)}</span><span class="singkat">${aman(s.kode)}</span><small>${aman(s.th)}</small></button>`,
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
  teks('st-lokasi', s.lokasi);
  $('st-lokasi').parentElement.hidden = !s.lokasi;
  teks('st-mulai', panjang(s.mulai));
  teks('st-selesai', s.selesai ? panjang(s.selesai) : 'Masih berjalan');
  teks('st-lama', lamanya(s));
  $('st-lama').parentElement.hidden = !lamanya(s);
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
  // Siapa saja yang ikut di perjalanan ini
  $('narasi').hidden = !s.penumpang;
  $('narasi').innerHTML = tebal(s.penumpang);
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
