/* Lengan dan tangan orang di peron.
   Lengan menggantung ke bawah dari porosnya, menirus ke pergelangan. Garis tepinya digambar terpisah supaya sikunya menyatu.
   Tangan mengarah ke bawah dari pergelangan; ibu jarinya di kiri, yaitu sisi atas saat tangan mengarah ke dada.
   Benda yang digenggam (tiang, gagang) melintang di telapaknya, mengikuti arah kiri-kanan pada gambar ini. */
import { KULIT } from './orang-gambar.js';

const G = '#26140f';
const r1 = (x) => Math.round(x * 100) / 100;

/* Ruas jari atau lengan: melengkung dari A ke B lewat C, lebarnya berubah dari w0 ke w1, ujungnya membulat */
function ruas([ax, ay], [cx, cy], [bx, by], w0, w1, gembung = 0) {
  const N = 9,
    kiri = [],
    kanan = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      u = 1 - t,
      x = u * u * ax + 2 * u * t * cx + t * t * bx,
      y = u * u * ay + 2 * u * t * cy + t * t * by;
    let dx = u * (cx - ax) + t * (bx - cx),
      dy = u * (cy - ay) + t * (by - cy);
    const l = Math.hypot(dx, dy) || 1,
      w = (w0 + (w1 - w0) * t + gembung * Math.sin(Math.PI * Math.min(1, t * 1.6))) / 2;
    dx /= l;
    dy /= l;
    kiri.push([x - dy * w, y + dx * w]);
    kanan.unshift([x + dy * w, y - dx * w]);
  }
  const garis = (p) => p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L'),
    a = r1(w1 / 2),
    b = r1(w0 / 2);
  return `M${garis(kiri)}A${a} ${a} 0 0 0 ${r1(kanan[0][0])} ${r1(kanan[0][1])}L${garis(kanan)}A${b} ${b} 0 0 0 ${r1(kiri[0][0])} ${r1(kiri[0][1])}Z`;
}

/* ---- Lengan ---- */
export const LENGAN = { bahu: [53, -215], atas: 48, bawah: 44 };
const isi = (d, w) => `<path d="${d}" fill="${w}"/>`,
  tepi = (d, t = 8.2) =>
    `<path d="${d}" fill="${G}" stroke="${G}" stroke-width="${t}" stroke-linejoin="round"/>`,
  lipatan = (d, o = 0.42) =>
    `<path d="${d}" fill="none" stroke="${G}" stroke-width="2.600" stroke-linecap="round" opacity="${o}"/>`,
  teduh = (d) =>
    `<path d="${d}" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round" opacity=".13"/>`;
const LURUS = (p, w0, w1, gembung) => ruas([0, 0], [0, p / 2], [0, p], w0, w1, gembung);
/* Lengan toga: longgar dan melebar ke bawah */
const LONGGAR = 'M-13-8C-17 10-22 28-25 43C-10 47 10 47 25 43C22 28 17 10 13-8Z';
export function lengan(o) {
  const { atas, bawah } = LENGAN,
    [kulit, gelap] = KULIT[o.kulit],
    kain = o.pakai === 'toga' ? '#23232c' : o.lengan || o.baju,
    kA = [-24, -22, 48, atas + 44],
    kB = [-32, -20, 64, bawah + 32];
  const A = LURUS(atas, 29, 26);
  if (o.pakai === 'toga') {
    const pita = 'M-23.500 34C-9 38 9 38 23.500 34L26 45C10 50-10 50-26 45Z';
    return {
      a0: { kotak: kA, svg: tepi(A) },
      a1: { kotak: kA, svg: isi(A, kain) + lipatan('M-9 40C-3 45 5 45 10 41', 0.6) },
      b0: { kotak: kB, svg: tepi(LONGGAR) },
      b1: {
        kotak: kB,
        svg: isi(LONGGAR, kain) + lipatan('M-8 8C-11 18-13 26-14 32M7 12C9 20 10 26 11 32', 0.6),
      },
      b2: {
        kotak: kB,
        svg: `<path d="${pita}" fill="#f7b91a" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/>`,
      },
    };
  }
  if (o.pendek) {
    /* Lengan kaos sampai di atas siku, selebihnya kulit */
    const LA = LURUS(atas, 24, 21.5),
      LB = LURUS(bawah - 6, 21.5, 16.4, 2.5),
      KAIN = 'M-15-2C-16 8-17 18-17.500 27C-8 31 8 31 17.500 27C17 18 16 8 15-2C13-19-13-19-15-2Z';
    return {
      a0: { kotak: kA, svg: tepi(LA) + tepi(KAIN) },
      a1: {
        kotak: kA,
        svg:
          isi(LA, kulit) +
          `<path d="M-7 26V${atas}" stroke="${gelap}" stroke-width="6" stroke-linecap="round" opacity=".45"/>` +
          `<path d="M-17.500 27C-8 31 8 31 17.500 27" fill="none" stroke="${G}" stroke-width="7"/>` +
          isi(KAIN, kain) +
          teduh('M-9 0V20') +
          lipatan('M-13 21C-4 25 6 25 14 21', 0.3),
      },
      b0: { kotak: kB, svg: tepi(LB) },
      b1: {
        kotak: kB,
        svg:
          isi(LB, kulit) +
          `<path d="M-6.500 4C-7 16-5.500 28-3.500 ${bawah - 4}" fill="none" stroke="${gelap}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`,
      },
    };
  }
  const B = LURUS(bawah - 8, 26, 19.5, 1.5),
    manset = 'M-11.500 30C-4 32.500 4 32.500 11.500 30L12 40C4 43-4 43-12 40Z';
  return {
    a0: { kotak: kA, svg: tepi(A) },
    a1: { kotak: kA, svg: isi(A, kain) + teduh(`M-8 2V${atas - 2}`) + lipatan('M-10 41C-4 46 3 46 8 42') },
    b0: { kotak: kB, svg: tepi(B) },
    b1: { kotak: kB, svg: isi(B, kain) + teduh(`M-7 4L-5.500 ${bawah - 14}`) + lipatan('M9 3C4 7-2 8-7 6') },
    /* Manset digambar sesudah tangannya, jadi tangan tampak keluar dari lengan baju */
    b2: {
      kotak: kB,
      svg: `<path d="${manset}" fill="${kain}" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/><path d="M-9.500 31.500L-10 39.500" stroke="${G}" stroke-width="4" opacity=".13"/>`,
    },
  };
}

/* ---- Tangan ---- */
const TEPI = 5.4;
const TELAPAK =
    'M-8.200-4.500C-9 1-14 7-14 16C-14 24-6 26.500 1 26.500C9 26.500 15 24 15.500 16.500C16 8 9 1 8.200-4.500',
  RAMPING =
    'M-8.200-4.500C-9 0-13 6-12.500 16C-12 24-5 26 1 26C8 26 13.500 23 13.500 15.500C13.500 8 9 1 8.200-4.500';
function gambarTangan(k) {
  const [kulit, gelap] = KULIT[k],
    kuku = `<ellipse cx="0" cy="0" rx="2.500" ry="3.100" fill="#fff" opacity=".5"/>`;
  /* Satu jari lengkap dengan garis tepinya. Digambar berurutan supaya batas antarjarinya terlihat. */
  const jari = (a, c, b, w0 = 9, w1 = 7.4) => {
    const d = ruas(a, c, b, w0, w1);
    return `<path d="${d}" fill="${kulit}" stroke="${G}" stroke-width="${TEPI}" stroke-linejoin="round" paint-order="stroke"/>`;
  };
  /* Jari yang menekuk ke telapak: yang tampak ruas tengahnya */
  const lipat = (x, y0, y1, w = 7.6) => jari([x, y1], [x + 0.6, (y0 + y1) / 2], [x, y0], w, w * 0.94);
  /* Telapak dengan jari-jarinya: garis tepi telapak, lalu jari, lalu isi telapak yang menyambung semuanya */
  const telapak = (jari2 = '', d = TELAPAK) =>
    `<path d="${d}" fill="none" stroke="${G}" stroke-width="${TEPI}" stroke-linejoin="round"/>${jari2}<path d="${d}V-9H-8.200Z" fill="${kulit}"/>`;
  /* Menghapus garis di pangkal ibu jari supaya menyatu dengan telapaknya */
  const pangkal = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${kulit}"/>`;
  const guratan = (d, w = 1.9, o = 0.9) =>
    `<path d="${d}" fill="none" stroke="${gelap}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const kukuDi = (x, y, putar = 0) => `<g transform="translate(${x} ${y}) rotate(${putar})">${kuku}</g>`;

  return {
    /* Menggantung santai: jari sedikit menekuk ke dalam, ibu jari di depan */
    lemas:
      telapak(
        jari([8.5, 16], [13, 29], [6.5, 38.5], 9.6, 8) +
          jari([3.5, 17], [8, 32], [0.5, 43], 10, 8) +
          jari([-4, 18], [0, 32], [-7, 41.5], 10, 8),
        RAMPING,
      ) +
      guratan('M9.500 5C11.500 10 11.500 15 10.500 20', 3.4, 0.35) +
      jari([-6.5, 7], [-14.5, 16], [-11.5, 28.5], 11, 8.4) +
      pangkal(-5.5, 6.5, 4.8) +
      kukuDi(-11.8, 26.6, 10),
    /* Telapak terbuka menghadap ke kita: melambai, tos */
    buka:
      telapak(
        jari([-6, 9], [-19, 12.5], [-27, 24], 12.4, 8.8) +
          jari([10.5, 15], [15.5, 26], [20.5, 36.5], 9.4, 7.6) +
          jari([5, 17], [8.5, 33], [11.5, 46.5], 10.2, 8.2) +
          jari([-1.5, 17], [-1.5, 35], [-2, 50.5], 10.4, 8.4) +
          jari([-8, 16], [-11.5, 32], [-15.5, 45.5], 10.2, 8.2),
      ) +
      `<path d="M-8 5C-15 9-15 18-10 22.500C-3.500 21-2 11-8 5Z" fill="${gelap}" opacity=".26"/>` +
      guratan('M-5.500 3C-0.500 9-1.500 17-6 23') +
      guratan('M-8.500 16.500C-2 14 6 15 12.500 19', 1.7, 0.7) +
      guratan('M-13.800 33L-9 34M-4.500 36.500H1M6 34.500L11.500 33.500M14 27L18.500 25', 1.6, 0.55),
    /* Kepalan dari sisi jari, ibu jari menyilang di depannya. Dipakai juga untuk menggenggam gagang dan tiang. */
    kepal:
      telapak() +
      lipat(11.4, 13, 22.5, 8.2) +
      lipat(4.4, 12.5, 24.5, 8.6) +
      lipat(-3, 12.5, 25, 8.6) +
      lipat(-10.2, 13, 24, 8.2) +
      jari([-8.5, 3], [-14, 13.5], [3.5, 14], 11, 8.8) +
      pangkal(-7, 2, 4.4) +
      kukuDi(2.2, 13.8, 90),
    /* Dua jari, gaya andalan saat difoto */
    dua:
      telapak(
        jari([2, 17], [5, 34], [10, 49], 10.4, 8.4) + jari([-7, 17], [-10.5, 32], [-16.5, 46.5], 10.4, 8.4),
      ) +
      lipat(11.4, 13, 22.5, 8.2) +
      lipat(4.6, 13, 24.5, 8.4) +
      jari([-8.5, 3], [-11, 14.5], [7, 16.5], 11, 8.8) +
      pangkal(-7, 2, 4.4) +
      guratan('M-14.200 33.500L-9 35M4 36L9.500 34.500', 1.6, 0.55) +
      kukuDi(5.4, 16.4, 95),
    /* Menunjuk: telunjuk lurus, jari lain menekuk */
    tunjuk:
      telapak(jari([-7, 15], [-7.5, 33], [-6.5, 50], 10.6, 8.2)) +
      lipat(11.4, 13, 22.5, 8.2) +
      lipat(4.8, 12.5, 24.5, 8.6) +
      lipat(-2, 12.5, 25, 8.4) +
      jari([-8.5, 3], [-12, 14.5], [2, 17.5], 11, 8.6) +
      pangkal(-7, 2, 4.4) +
      guratan('M-10 32H-4.500M-9.500 39H-4', 1.6, 0.55) +
      kukuDi(0.6, 17.2, 100),
    /* Jempol: ibu jari tegak, empat jari lain menekuk */
    jempol:
      telapak(jari([-5, 8], [-19, 9.5], [-31, 3.5], 13, 9.8)) +
      lipat(11.6, 10.5, 22.5, 8.2) +
      lipat(4.6, 9.5, 24.5, 8.6) +
      lipat(-2.8, 9.5, 25, 8.6) +
      lipat(-10, 10.5, 24, 8.4) +
      guratan('M-19.500 3.500C-18.500 6-18.500 8-19 10.500', 1.7, 0.6),
    /* Jari rapat dilihat dari punggung tangan: menepuk, menempel, bersalaman */
    rapat:
      telapak(
        jari([10, 14], [12.5, 27], [11, 37], 8.6, 7.2) +
          jari([5, 16], [7, 32], [6, 44], 9.2, 7.6) +
          jari([-1.2, 17], [-0.5, 34], [-0.5, 47.5], 9.4, 7.8) +
          jari([-7.4, 16], [-7.8, 32], [-7, 44], 9.2, 7.6),
        RAMPING,
      ) +
      guratan('M-5.500 24L-5 17M0.800 25V17.500M6.500 23.500L6 16.500', 1.7, 0.5) +
      jari([-7, 5], [-18.5, 13], [-16, 27.5], 11, 8.2) +
      pangkal(-5.5, 4.5, 4.6) +
      kukuDi(-16, 25.6, 6),
    /* Tangan kedua saat berjabat: jarinya melingkari tangan temannya */
    jabat:
      telapak(
        jari([10.5, 13], [15, 23], [11, 30.5], 9, 7.8) +
          jari([5, 15], [9, 27], [5, 35], 9.4, 8) +
          jari([-1, 16], [2.5, 29], [-1.5, 37], 9.4, 8) +
          jari([-7, 15], [-4.5, 28], [-8, 36], 9.2, 7.8),
        RAMPING,
      ) +
      guratan('M-4.500 23L-4.500 16.500M1 24V17M6.500 22.500L6 16', 1.7, 0.5) +
      jari([-7, 4], [-18.5, 11], [-17.5, 24.5], 11, 8.4) +
      pangkal(-5.5, 3.5, 4.6) +
      kukuDi(-17.5, 22.6, 4),
    /* Di pinggang: punggung tangan terlihat, jari menekuk mengikuti badan */
    pinggul:
      telapak(
        jari([9.5, 14], [14, 24], [10, 32], 9, 7.6) +
          jari([4, 16], [8, 29], [3.5, 38], 9.6, 7.8) +
          jari([-2.5, 17], [1, 31], [-4, 40], 9.6, 7.8) +
          jari([-8, 15], [-7, 28], [-11.5, 36], 9.4, 7.6),
        RAMPING,
      ) + guratan('M-5.500 23L-5 16.500M1 24V17.500M6.500 22.500L6 16', 1.7, 0.5),
    /* Menulis: pena dijepit telunjuk dan ibu jari */
    tulis:
      `<path d="M-23-15L-17-17L-6.500 43L-8.500 53L-13.500 44Z" fill="#26346b" stroke="${G}" stroke-width="3" stroke-linejoin="round"/><path d="M-6.500 43L-8.500 53L-13.500 44Z" fill="#f4f5fa" stroke="${G}" stroke-width="2.600" stroke-linejoin="round"/>` +
      telapak() +
      lipat(11.4, 15, 24.5, 8.2) +
      lipat(4.8, 16, 29, 8.8) +
      jari([-3, 15], [-1, 31], [-7.5, 38.5], 9.8, 8) +
      pangkal(-3, 13, 4.4) +
      jari([-7.5, 5], [-19, 19], [-13, 33], 11, 8.2) +
      pangkal(-6, 4, 4.6) +
      kukuDi(-13.8, 31.2, -14),
    /* Memegang benda pipih: bagian ini di belakang bendanya, ibu jarinya (jepitDepan) di depan */
    jepit: telapak(
      jari([9.5, 15], [11, 25], [9, 35], 9, 7.8) +
        jari([1.5, 17], [2, 29], [1, 41], 9.4, 8) +
        jari([-6, 16], [-6, 29], [-6, 40], 9.4, 8),
    ),
    jepitDepan: jari([-7, 3], [-17, 15], [-7, 28.5], 11.6, 9) + pangkal(-5, 1, 4.6) + kukuDi(-8.2, 26.6, -32),
    /* Menggenggam ponsel dari bawah: ibu jari di satu sisi, ujung jari lain di sisi seberangnya */
    hapeDepan:
      jari([20, 14], [17, 14], [11.5, 14.5], 8.2, 7.6) +
      jari([20.5, 22.5], [17, 22.5], [10.5, 23], 8.4, 7.8) +
      jari([20, 31], [17, 31], [11, 31.5], 8.2, 7.6) +
      jari([-8, 3], [-21, 12], [-14.5, 30.5], 11.4, 8.6) +
      pangkal(-6, 1, 4.6) +
      kukuDi(-15.2, 28.6, -14),
  };
}
const GAMBAR = KULIT.map((_, k) => gambarTangan(k));
export const TANGAN = GAMBAR[0];
export const tangan = (jenis, kulit) => ({ kotak: [-37, -20, 74, 82], svg: GAMBAR[kulit][jenis] });
