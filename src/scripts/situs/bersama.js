/* Enam orang naik relnya masing-masing, singgah bersama di satu stasiun, lalu berpisah.
   Letaknya dihitung dari garis rel di Bersama.astro, jadi mengubah relnya cukup di sana. */
import { $, dekat, diam, hp, jepit } from './alat.js';
import { muka, mulut } from './mesin/orang-gambar.js';
import { mukaShaka } from './mesin/tokoh.js';

const ORANG = [
  null, // Shaka, memakai wajah tokohnya sendiri
  { kulit: 0, hijab: '#8c2f45' },
  { kulit: 2, rambut: 'ikal' },
  { kulit: 1, rambut: 'belah', kacamata: 1 },
  { kulit: 1, hijab: '#5a4a9c' },
  { kulit: 1, rambut: 'jambul' },
];
/* Tempat singgah tiap orang di dalam stasiun. Yang terdepan datang dan berangkat lebih dulu, Shaka terakhir. */
const JARAK = { datar: 68, tegak: 52 },
  SINGGAH = { datar: 390, tegak: 151 },
  TENGAH = { datar: 165, tegak: 47 };
const TIBA = 3.9,
  BERANGKAT = 6.9,
  SELISIH = 0.17,
  SELESAI = 10.4,
  ULANG = 13;
const LAJU = 350,
  TARIK = 250;

const el = $('bersama');
if (el) {
  const wadah = [...$('bs-orang').children];
  let rel = null,
    skala = 1,
    jam = 0,
    lalu = 0,
    raf = 0,
    babak = -1,
    terlihat = false;

  /* Jarak yang ditempuh sejak mulai bergerak: menambah laju dulu, lalu tetap */
  const tempuh = (t) => {
    if (t <= 0) return 0;
    const u = LAJU / TARIK;
    return t < u ? (TARIK * t * t) / 2 : LAJU * (t - u / 2);
  };

  function ukur() {
    const nama = hp.matches ? 'tegak' : 'datar',
      svg = el.querySelector('.bs-' + nama);
    skala = svg.clientWidth / svg.viewBox.baseVal.width || 1;
    el.style.setProperty('--u', skala + 'px');
    if (rel?.nama === nama) return;
    rel = {
      nama,
      jalur: wadah.map((_, o) => {
        const p = svg.querySelector(`[data-o='${o}']`),
          panjang = p.getTotalLength(),
          n = Math.ceil(panjang / 7),
          titik = Array.from({ length: n + 1 }, (__, i) => p.getPointAtLength((panjang * i) / n)),
          tuju = SINGGAH[nama] + o * JARAK[nama],
          sumbu = nama === 'datar' ? 'x' : 'y';
        // Di HP relnya datang mendatar dulu, jadi yang dicari titik sesudah belokannya
        const i = titik.findIndex((q) => q[sumbu] >= tuju);
        const langkah = panjang / n,
          sisa = i > 0 ? (tuju - titik[i - 1][sumbu]) / (titik[i][sumbu] - titik[i - 1][sumbu]) : 0;
        return { titik, langkah, singgah: (Math.max(0, i - 1) + sisa) * langkah };
      }),
    };
  }

  function letak(o) {
    const j = rel.jalur[o],
      giliran = (5 - o) * SELISIH,
      s =
        jam < BERANGKAT + giliran
          ? j.singgah - tempuh(TIBA + giliran - jam)
          : j.singgah + tempuh(jam - BERANGKAT - giliran),
      i = jepit(0, j.titik.length - 1.001, s / j.langkah),
      a = j.titik[i | 0],
      b = j.titik[(i | 0) + 1],
      q = i % 1;
    // Sesudah semua berkumpul, mereka melompat kecil bergantian
    const riang = jepit(0, 1, (jam - TIBA - 0.9) * 3) * jepit(0, 1, (BERANGKAT - jam) * 3),
      lompat = Math.abs(Math.sin(jam * 4.6 + o * 0.8)) * 9 * riang,
      p = [a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q],
      // Di dalam stasiun mereka bergeser ke tengah peron
      dalam = jepit(0, 1, 1.25 - Math.abs(s - j.singgah) / 90),
      lintang = rel.nama === 'datar' ? 1 : 0;
    p[lintang] += (TENGAH[rel.nama] - p[lintang]) * dalam * dalam * (3 - 2 * dalam);
    const x = p[0] * skala,
      y = (p[1] - lompat) * skala;
    wadah[o].style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    wadah[o].style.opacity = s <= 0 ? 0 : 1;
  }

  function gambar() {
    for (let o = 0; o < 6; o++) letak(o);
    const b = jam < TIBA + 0.6 ? 0 : jam < BERANGKAT + 0.3 ? 1 : jam < SELESAI - 0.6 ? 2 : 3;
    if (b !== babak) el.dataset.babak = babak = b;
  }
  function langkah(t) {
    raf = 0;
    if (!terlihat) return;
    jam += lalu ? jepit(0, 0.05, (t - lalu) / 1000) : 1 / 60;
    lalu = t;
    if (jam > ULANG) jam = 0;
    gambar();
    raf = requestAnimationFrame(langkah);
  }
  const nyala = () => {
    if (raf || !terlihat || !rel) return;
    lalu = 0;
    raf = requestAnimationFrame(langkah);
  };

  if (!diam) el.classList.add('siap');
  dekat(el, '600px', () => {
    wadah.forEach((w, o) => {
      const p = ORANG[o];
      w.innerHTML = p
        ? `<svg viewBox="-82 -92 164 168">${muka(p)}<g class="bs-sorak">${mulut()}</g></svg>`
        : `<svg class="tk" viewBox="-150 -238 300 366">${mukaShaka()}</svg>`;
    });
    ukur();
    if (diam) jam = TIBA + 5 * SELISIH; // tanpa gerak: semuanya sedang singgah
    gambar();
    new ResizeObserver(() => {
      ukur();
      gambar();
    }).observe(el);
    if (diam) return;
    new IntersectionObserver(
      (e) => {
        terlihat = e[e.length - 1].isIntersecting;
        if (terlihat) el.classList.add('tampak');
        nyala();
      },
      { threshold: 0.2 },
    ).observe(el.querySelector('.bs-rel'));
  });
}
