/* Orang-orang di peron: siapa saja yang berdiri di tiap stasiun, dan apa yang mereka kerjakan.
   Gambarnya (orang-gambar.js) dijadikan satu tekstur, lalu tiap bagian badan digambar oleh mesin yang sama dengan
   keretanya. Dengan begitu mereka ikut cahaya, kamera, dan pergantian stasiun, dan tetap ringan.
   Letaknya memakai satuan gambar latar: x = tengah badan, j = jarak dari kamera dalam meter (makin jauh makin kecil). */
import { BENDA, LENGAN, WAJAH_DI, badan, kedip, lengan, sorak, tangan } from './orang-gambar.js';

const RAD = Math.PI / 180,
  { sin, max, min, PI } = Math;
const jepit = (a, b, x) => max(a, min(b, x)),
  halus = (t) => t * t * (3 - 2 * t),
  sisa = (x, n) => ((x % n) + n) % n;
/* 0 di luar a..b, naik ke 1 dalam `lunak` detik */
const antara = (t, a, b, lunak = 0.25) => halus(jepit(0, 1, min((t - a) / lunak, (b - t) / lunak)));

/* Lantai peron terlihat 780,8 + 4607 / j dari atas gambar (kamera 2,09 meter di atas lantai) */
const lantai = (j) => 780.8 + (2.09 * 2204.4) / j,
  besar = (j) => 11.55 / j;

/* ---- Gerakan dasar ----
   a = lengan di sebelah kiri layar, b = sebelah kanan. Angka 1 untuk lengan atas, 2 untuk lengan bawah:
   0 lurus ke bawah, 90 ke samping luar, 180 ke atas, dan negatif ke arah dada. */
const DIAM = { a1: 11, a2: 5, b1: 11, b2: 5, y: 0, miring: 0 };
const lambai = (s, t, f = 0) => ({ [s + 1]: 74, [s + 2]: 166 + 20 * sin(t * 8.5 + f) });
const kepalan = (s, t, f = 0) => {
  const g = max(0, sin(t * 6 + f));
  return { [s + 1]: 108 + 28 * g, [s + 2]: 168 + 8 * g };
};
const lompat = (t, tinggi, f = 0) => -tinggi * Math.abs(sin(t * 5.2 + f));
const tunjuk = (s, t, naik = 0) => ({ [s + 1]: 78 + naik, [s + 2]: 96 + naik + 7 * sin(t * 2.4) });
const pegang = (s) => ({ [s + 1]: 17, [s + 2]: -118 });
const tepuk = (t, f = 0) => {
  const g = 11 * sin(t * 13 + f);
  return { a1: 24, a2: -118 + g, b1: 24, b2: -118 + g };
};
const ketik = (t, f = 0) => ({
  a1: 16,
  a2: -52 + 7 * sin(t * 17 + f),
  b1: 16,
  b2: -52 + 7 * sin(t * 15 + f + 2),
});
const sambut = (t, i) => ({ ...lambai(i % 2 ? 'b' : 'a', t, i * 1.3), y: 0 });
const girang = (t, i) => ({
  ...kepalan('a', t, i * 0.8),
  ...kepalan('b', t, i * 0.8 + 0.5),
  y: lompat(t, 26, i * 0.9),
  sorak: 1,
});

/* Baris kode dan batang grafik yang tampil di layar */
const KODE = [
  [0, 62, '#f29ac0'],
  [18, 96, '#8fd0ff'],
  [18, 74, '#ffd479'],
  [36, 110, '#9be8b0'],
  [36, 58, '#8fd0ff'],
  [18, 40, '#ffd479'],
  [0, 30, '#f29ac0'],
];
const BATANG = [0.32, 0.48, 0.42, 0.66, 0.78, 1];
const CATATAN = [
  [-92, -214, '#ffd84d'],
  [-46, -220, '#7fd0ff'],
  [2, -212, '#ff9fb8'],
  [-88, -166, '#9be8a8'],
  [-40, -170, '#ffd84d'],
  [6, -164, '#c3b0ff'],
];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
[KODE, CATATAN].forEach((d) => d.forEach((x) => (x[2] = rgb(x[2]))));
const KERTAS = ['#f06b24', '#f6c22d', '#4d58e6', '#ffffff', '#37b56b'].map(rgb);

/* Kain bendera dipotong tipis-tipis supaya berkibar. Ujung tiangnya di atas telapak orang ke-i. */
function kibar(g, i, sisi, kain, lebar, t) {
  const [x, y] = g.telapak(i, sisi),
    s = g.skala(i),
    N = 34;
  for (let n = 0; n < N; n++) {
    const q = (n + 1) / N,
      ombak = t * 5 - q * 7.5;
    g.iris(
      kain,
      1 - q,
      1 / N,
      x - q * lebar * s,
      y - 238 * s + sin(ombak) * q * 12 * s,
      s,
      0.93 + 0.07 * sin(ombak + 1),
    );
  }
}

const NAVY = '#26346b',
  BIRU = '#2f55c8',
  JINGGA = '#f06b24';

/* ---- Rombongan tiap stasiun ----
   `orang`: rupanya, letaknya, dan gerak(t, tiba, i) setelah kereta berhenti. `t` waktu berjalan, `tiba` detik sejak berhenti.
   `benda` digambar menurut jaraknya, bersama orang-orangnya. */
const TEMAN = {
  orang: [
    { x: 640, j: 12.9, kulit: 1, rambut: 'pendek', pakai: 'kaos', baju: '#f08a4b', pendek: 1 },
    { x: 800, j: 11.9, kulit: 0, hijab: '#dfe3ff', pakai: 'jas', baju: '#5a62c9', rok: '#2b2f45' },
    { x: 965, j: 12.9, kulit: 2, rambut: 'ikal', pakai: 'kemeja', baju: '#dfe6fb' },
    { x: 1115, j: 11.9, kulit: 1, rambut: 'panjang', pakai: 'kaos', baju: '#4fae9b', pendek: 1 },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n + i * 1.7, 6.8);
      return u < 3 ? lambai(i % 2 ? 'b' : 'a', t, i) : u < 4.4 ? { ...kepalan('b', t, i), sorak: 1 } : {};
    },
  })),
};

/* Melempar topi toga bersama-sama, lalu berfoto */
const LEMPAR = 1.1,
  TERBANG = 1.75,
  SIKLUS_WISUDA = 11;
const JEPRET = [6.6, 8.3];
const wisudawan = (o, i) => ({
  pakai: 'toga',
  tanganA: 'oke',
  tanganB: 'buka',
  ...o,
  gerak: (t, n) => {
    const u = sisa(n, SIKLUS_WISUDA);
    if (u < 0.55) return { a1: 128, a2: 196, b1: 128, b2: 196, y: 8 };
    if (u < LEMPAR + TERBANG)
      return { a1: 104, a2: 164, b1: 104, b2: 164, y: u > 0.8 ? lompat(t, 20, i) : 0, sorak: 1 };
    if (u < 4.6) return { ...kepalan('b', t, i), ...(o.ijazah ? { a1: 100, a2: 160 } : {}), sorak: 1 };
    if (u < 9.4)
      return o.swafoto
        ? { b1: 96, b2: 128, a1: 74, a2: 160 }
        : i % 2
          ? { a1: 72, a2: 162, miring: o.x < 900 ? 2 : -2 }
          : { b1: 70, b2: 166, miring: o.x < 900 ? 2 : -2 };
    return lambai('b', t, i);
  },
});
const WISUDA = {
  orang: [
    { x: 762, j: 12.8, kulit: 0, hijab: '#8c2f45', pita: 1, naik: 38 },
    { x: 1004, j: 12.8, kulit: 2, rambut: 'cepak', kacamata: 1, pita: 1, naik: 38 },
    { x: 640, j: 11.9, kulit: 1, rambut: 'belah', ijazah: 1 },
    { x: 884, j: 11.9, kulit: 1, hijab: '#5a4a9c', pita: 1 },
    { x: 1128, j: 11.9, kulit: 0, rambut: 'jambul', kacamata: 1, swafoto: 1 },
  ].map(wisudawan),
  benda: [['undak', 883, 12.85]],
  setiap(g, n) {
    const u = sisa(n, SIKLUS_WISUDA),
      lap = Math.floor(n / SIKLUS_WISUDA);
    for (const [i, o] of WISUDA.orang.entries()) {
      const q = jepit(0, 1, (u - LEMPAR - (i % 3) * 0.07) / TERBANG),
        naik = n < 0 ? 0 : 4 * q * (1 - q) * (250 + ((i * 53) % 90));
      g.diKepala(
        i,
        'topiToga',
        0,
        -66 - naik,
        naik ? sin(q * PI) * (i % 2 ? 1 : -1) * 24 + q * 360 * (i % 2 ? 1 : -1) : 0,
      );
    }
    if (n > 0 && u > LEMPAR && u < 6)
      for (let i = 0; i < 34; i++) {
        const a = sisa(sin(i * 91.7 + lap) * 43758.5, 1),
          b = sisa(sin(i * 47.3 + lap) * 24634.6, 1),
          q = u - LEMPAR - b * 0.4;
        if (q < 0) continue;
        g.bebas('polos', 560 + a * 640 + sin(q * 3 + i) * 26, 900 - 520 * q + 210 * q * q + b * 120, {
          skala: 0.32,
          putar: q * 260 + i * 40,
          gepeng: sin(q * 9 + i),
          celup: KERTAS[i % 5],
          pudar: min(1, (6 - u) * 1.4),
        });
      }
    const s = WISUDA.orang.findIndex((o) => o.swafoto);
    for (const c of JEPRET) if (n > 0 && u > c && u < c + 0.4) g.kilat(s, 'b', 1 - (u - c) / 0.4);
  },
  dipegang: [
    [2, 'a', 'ijazah', 0, 20, 0],
    [4, 'b', 'hape', 2, 24, 0],
  ],
};

/* Yel-yel: ketua memimpin dengan toa, yang lain menjawab dengan kepalan tangan */
const BEM = {
  orang: [
    { x: 682, j: 12.7, kulit: 1, rambut: 'cepak', kalung: JINGGA, tanganA: 'kepal', tanganB: 'kepal' },
    { x: 832, j: 11.9, kulit: 0, hijab: '#e9e4da', rok: '#23232c', tanganA: 'kepal', tanganB: 'kepal' },
    { x: 985, j: 12.7, kulit: 2, rambut: 'ikal', kalung: JINGGA, tanganA: 'kepal', tanganB: 'kepal' },
    { x: 1128, j: 11.9, kulit: 1, rambut: 'belah', kacamata: 1, tanganA: 'kepal', tanganB: 'kepal' },
  ].map((o, i) => ({
    pakai: 'jaket',
    baju: NAVY,
    ...o,
    gerak: (t, n) => {
      const pimpin = sisa(n, 5) < 2.4;
      if (i === 3) return { b1: 62, b2: 196, ...(pimpin ? pegang('a') : kepalan('a', t)), sorak: pimpin };
      if (i === 0)
        return { a1: 84, a2: 158 + 3 * sin(t * 2.2), ...(pimpin ? {} : kepalan('b', t)), sorak: !pimpin };
      const papan = i === 1 ? pegang('b') : {};
      return pimpin ? papan : { ...papan, ...kepalan('a', t, i * 0.4), y: lompat(t, 14, i * 0.4), sorak: 1 };
    },
  })),
  dipegang: [
    [0, 'a', 'tiang', 0, 14, 0, { tegak: 1 }],
    [1, 'b', 'berkas', 0, 8, 0, { tegak: 1 }],
    [3, 'b', 'toa', 8, 14, 58, { tegak: 1 }],
  ],
  setiap(g, n, t) {
    kibar(g, 0, 'a', 'bendera', 170, t);
    if (n > 0 && sisa(n, 5) < 2.4) {
      const q = sisa(n, 0.8) / 0.8,
        p = g.telapak(3, 'b');
      g.bebas('bunyi', p[0] + (74 + q * 26) * g.skala(3), p[1] - (50 + q * 14) * g.skala(3), {
        skala: (0.5 + q * 0.5) * g.skala(3),
        putar: 58,
        pudar: sin(q * PI),
      });
    }
  },
};

/* Bank sampah: botol dilempar ke tong daur ulang, warga membawa karung dan bibit */
const SIKLUS_BOTOL = 2.3,
  LEPAS = 0.62;
const ABDI = {
  orang: [
    {
      x: 612,
      j: 12.6,
      kulit: 2,
      rambut: 'cepak',
      kepala: 'peci',
      pakai: 'batik',
      baju: '#8a4b2c',
      motif: '#f0c98b',
    },
    { x: 775, j: 11.9, kulit: 1, hijab: '#4f8f86', pakai: 'gamis', baju: '#7fb8a8' },
    { x: 1040, j: 12, kulit: 1, rambut: 'pendek', pakai: 'jaket', baju: BIRU, kalung: '#ffffff' },
    { x: 1182, j: 12.7, kulit: 0, hijab: '#2b2f45', pakai: 'jaket', baju: BIRU, rok: '#23232c' },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      if (i === 0) return { ...pegang('a'), ...pegang('b'), a2: -100, b2: -100, y: 0 };
      if (i === 1) return { a1: 16, a2: 14 + 3 * sin(t * 2.6), ...(sisa(n, 6) < 2.4 ? lambai('b', t) : {}) };
      if (i === 3) return sisa(n, 7) < 3 ? { ...pegang('a'), ...lambai('b', t) } : pegang('a');
      const u = sisa(n, SIKLUS_BOTOL);
      return u < 0.42
        ? { a1: 60, a2: 172, b1: 14, b2: 10 }
        : u < 1
          ? { a1: 104, a2: 116, b1: 20, b2: 14 }
          : { a1: 20, a2: 24, b1: 12, b2: 6 };
    },
  })),
  benda: [['tong', 908, 12.3]],
  dipegang: [
    [0, 'a', 'bibit', 30, 6, 0, { tegak: 1, sela: 1 }],
    [1, 'a', 'karung', 0, 64, 0, { tegak: 1 }],
    [3, 'a', 'hapeNyala', 0, 14, 0, { tegak: 1 }],
  ],
  setiap(g, n) {
    if (n <= 0) return;
    const u = sisa(n, SIKLUS_BOTOL),
      s = g.skala(2);
    if (u < LEPAS || u > SIKLUS_BOTOL - 0.5) {
      const p = g.telapak(2, 'a');
      g.bebas('botol', p[0], p[1], {
        skala: s,
        putar: -30,
        pudar: u < LEPAS ? 1 : (u - SIKLUS_BOTOL + 0.5) * 2,
      });
      return;
    }
    const q = (u - LEPAS) / 0.72;
    if (q < 1)
      g.bebas('botol', 952 + (908 - 952) * q, 916 + (1010 - 916) * q - 4 * q * (1 - q) * 150, {
        skala: s * (1 - 0.15 * q),
        putar: -30 - 330 * q,
        pudar: min(1, (1 - q) * 7),
      });
  },
};

/* Kelas koding: mentor menjelaskan kode di layar, muridnya mengetik dan bertanya */
const tulisKode = (g, i, n) => {
  g.diBenda(i, 'tajuk', 0, -247);
  const u = sisa(max(0, n), 9);
  KODE.forEach(([x, l, w], b) => {
    const q = jepit(0, 1, (u - b * 0.75) / 0.6);
    if (q > 0)
      g.diBenda(i, 'baris', -116 + x, -222 + b * 20, {
        lebar: (l * q) / 100,
        celup: w,
        pudar: min(1, (9 - u) * 3),
      });
  });
  const b = min(6, Math.floor(u / 0.75)),
    q = jepit(0, 1, (u - b * 0.75) / 0.6);
  if (sisa(n, 0.8) < 0.5)
    g.diBenda(i, 'polos', -108 + KODE[b][0] + KODE[b][1] * q, -222 + b * 20, { lebar: 0.12, tinggi: 0.36 });
};
const KODING = {
  orang: [
    {
      x: 1130,
      j: 12.3,
      kulit: 1,
      rambut: 'belah',
      kacamata: 1,
      pakai: 'jas',
      baju: '#23232c',
      dalam: '#f4f5fa',
      kalung: BIRU,
    },
    { x: 736, j: 12.35, kulit: 0, rambut: 'jambul', pakai: 'kaos', baju: '#f4f5fa', pendek: 1, kalung: BIRU },
    { x: 612, j: 13.1, kulit: 2, rambut: 'ikal', pakai: 'kaos', baju: '#f4f5fa', pendek: 1, kalung: BIRU },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n, 9);
      if (i === 0)
        return u < 5.4
          ? { ...tunjuk('a', t, 14), b1: 28, b2: -84 }
          : { ...pegang('a'), b1: 60, b2: 128 + 8 * sin(t * 4) };
      if (i === 1) return u > 7.2 ? { ...kepalan('a', t), ...kepalan('b', t, 0.5), sorak: 1 } : ketik(t);
      return u > 3 && u < 6 ? { a1: 132, a2: 176 + 6 * sin(t * 7), sorak: 1 } : { b1: 24, b2: -100 };
    },
  })),
  benda: [
    ['layar', 945, 13.1],
    ['meja', 736, 12],
  ],
  setiap(g, n) {
    tulisKode(g, 0, n);
    g.diBenda(1, 'laptop', 0, -112);
  },
};

/* Belajar merancang aplikasi: menempel catatan ide, lalu tos saat idenya ketemu */
const BELAJAR = {
  orang: [
    {
      x: 1022,
      j: 12.2,
      kulit: 0,
      hijab: '#c9b6e8',
      pakai: 'jas',
      baju: '#5b4a8f',
      dalam: '#f4f5fa',
      kalung: '#17171d',
      rok: '#2b2f45',
    },
    {
      x: 772,
      j: 11.9,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'kaos',
      baju: '#23232c',
      pendek: 1,
      kalung: '#ffffff',
    },
    {
      x: 580,
      j: 12.6,
      kulit: 2,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#9fc3ea',
      kalung: '#17171d',
    },
    { x: 1172, j: 12.7, kulit: 1, rambut: 'panjang', pakai: 'kaos', baju: '#f0b7a6', kalung: '#17171d' },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n, 10);
      if (i === 0)
        return u < 5.6
          ? { a1: 104 + 10 * sin(t * 2), a2: 150 + 12 * sin(t * 4), b1: 14, b2: 8 }
          : { ...tunjuk('a', t, 22) };
      const tos = u > 6.4 && u < 8.4;
      if (i === 1)
        return tos
          ? { a1: 146, a2: 168 - 10 * Math.abs(sin(t * 5)), b1: 14, b2: 8, sorak: 1 }
          : { ...pegang('b'), a1: 14, a2: 8 };
      if (i === 2)
        return tos
          ? { b1: 146, b2: 168 - 10 * Math.abs(sin(t * 5)), a1: 14, a2: 8, sorak: 1 }
          : { ...pegang('a') };
      return u > 5.4 && u < 8.4 ? { ...tepuk(t), sorak: 1 } : { ...pegang('a'), b1: 14, b2: 8 };
    },
  })),
  benda: [['papanTulis', 910, 13.2]],
  dipegang: [
    [1, 'b', 'hapeNyala', 0, 14, 0, { tegak: 1 }],
    [2, 'a', 'berkas', 0, 10, 0, { tegak: 1 }],
  ],
  setiap(g, n) {
    const u = n > 0 ? sisa(n, 10) : 0;
    CATATAN.forEach(([x, y, w], i) => {
      const q = jepit(0, 1, (u - i * 0.85) / 0.3),
        s = q * (1 + 0.35 * sin(q * PI));
      if (q > 0)
        g.diBenda(0, 'kertas', x, y, {
          lebar: s,
          tinggi: s,
          putar: ((i * 5) % 9) - 4,
          celup: w,
          pudar: min(1, (10 - u) * 3),
        });
    });
    const q = antara(u, 5.6, 9.2, 0.35);
    if (q > 0) {
      const s = g.skala(1);
      g.bebas('lampu', 676, 778 - 8 * sin(n * 3), { skala: s * 1.15 * q, putar: 6 * sin(n * 5) });
    }
  },
};

/* Kantor layanan: berjabat tangan, dan anak magang membawa tumpukan berkas */
const KANTOR = {
  orang: [
    {
      x: 742,
      j: 12.2,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'batik',
      baju: '#274b86',
      motif: '#e7c36a',
      kalung: '#c9cddd',
    },
    {
      x: 958,
      j: 12.2,
      kulit: 0,
      hijab: '#d8b98a',
      pakai: 'batik',
      baju: '#7a3344',
      motif: '#f0c98b',
      rok: '#2b2f45',
    },
    {
      x: 1128,
      j: 11.9,
      kulit: 2,
      rambut: 'belah',
      pakai: 'kemeja',
      baju: '#f4f5fa',
      celana: '#17171d',
      kalung: BIRU,
    },
    {
      x: 592,
      j: 12.8,
      kulit: 1,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#c9b184',
      celana: '#8a7448',
    },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n, 8),
        jabat = u < 3.8;
      const naik = jabat ? -5 * Math.abs(sin(t * 5)) * antara(u, 0.5, 3.8) : 0;
      if (i === 0) return jabat ? { b1: 13, b2: 54 + naik } : lambai('a', t);
      if (i === 1)
        return jabat ? { a1: 13, a2: 54 + naik, b1: 11, b2: 5 } : { ...pegang('b'), ...tunjuk('a', t, -18) };
      if (i === 2)
        return { a1: 16, a2: -64 + 2 * sin(t * 3), b1: 16, b2: -64 + 2 * sin(t * 3), y: 2 * sin(t * 3) };
      return u > 4 && u < 7.4 ? { ...pegang('a'), ...lambai('b', t) } : pegang('a');
    },
  })),
  dipegang: [
    [1, 'b', 'map', 0, 10, 0, { tegak: 1 }],
    [2, 'a', 'tumpukan', 35, 6, 0, { tegak: 1, sela: 1 }],
    [3, 'a', 'berkas', 0, 10, 0, { tegak: 1 }],
  ],
};

/* Tim kantor: hasil kerja ditampilkan di layar, grafiknya naik, lalu semua bertepuk tangan */
const TIM = {
  orang: [
    {
      x: 1090,
      j: 12.2,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'jas',
      baju: '#23232c',
      dalam: '#ffd84d',
      kalung: '#f6c22d',
    },
    {
      x: 740,
      j: 11.9,
      kulit: 0,
      rambut: 'panjang',
      pakai: 'jas',
      baju: '#e8b23a',
      dalam: '#ffffff',
      rok: '#2b2f45',
      kalung: '#d9262c',
    },
    {
      x: 600,
      j: 12.7,
      kulit: 2,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#f4f5fa',
      kalung: '#f6c22d',
    },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n, 9);
      if (i === 0)
        return u < 5
          ? { ...tunjuk('a', t, 16), ...pegang('b') }
          : u < 8
            ? { ...kepalan('a', t), ...pegang('b'), sorak: 1 }
            : pegang('b');
      if (u > 4.8 && u < 8) return { ...tepuk(t, i), y: i === 1 ? lompat(t, 10) : 0, sorak: 1 };
      return i === 1 ? { ...pegang('a'), b1: 14, b2: 8 } : { b1: 22, b2: -98 };
    },
  })),
  benda: [['layar', 915, 13.1]],
  dipegang: [[0, 'b', 'hapeNyala', 0, 14, 0, { tegak: 1 }]],
  setiap(g, n) {
    const u = n > 0 ? sisa(n, 9) : 0,
      padam = min(1, (9 - u) * 3);
    BATANG.forEach((b, i) => {
      const q = halus(jepit(0, 1, (u - 0.3 - i * 0.38) / 0.9)),
        t = max(0.02, b * q) * 118;
      g.diBenda(0, 'polos', -98 + i * 39, -96 - t / 2, {
        lebar: 0.62,
        tinggi: t / 40,
        celup: i === 5 ? [0.965, 0.76, 0.18] : [0.94, 0.42, 0.14],
        pudar: padam,
      });
    });
    const q = antara(u, 3.2, 8.8, 0.4);
    if (q > 0) g.diBenda(0, 'panah', -10, -204, { lebar: 0.9, tinggi: 0.9, pudar: q });
  },
};

/* Rekan kerja: mengibarkan merah putih, menyapa kereta, lalu berfoto bersama dengan gaya bebas */
const SIKLUS_REKAN = 11,
  CEKREK = [7.4, 8.9];
const REKAN = {
  orang: [
    { x: 664, j: 12.7, kulit: 2, rambut: 'ikal', pakai: 'kaos', baju: '#c4262e', pendek: 1 },
    {
      x: 822,
      j: 12.1,
      kulit: 0,
      hijab: '#e3d3b8',
      pakai: 'jas',
      baju: '#f4f5fa',
      dalam: '#e8eaf3',
      rok: '#23232c',
    },
    { x: 978, j: 12.5, kulit: 1, rambut: 'cepak', kacamata: 1, pakai: 'kaos', baju: '#c4262e', pendek: 1 },
    { x: 1134, j: 12, kulit: 1, rambut: 'jambul', pakai: 'kaos', baju: '#f4f5fa', pendek: 1, swafoto: 1 },
  ].map((o, i) => ({
    tanganA: 'dua',
    tanganB: o.swafoto ? 'buka' : 'dua',
    ...o,
    // Bersorak dengan tangan di samping kepala, karena berdirinya rapat
    riang: (t) => {
      const g = 134 + 14 * sin(t * 6 + i);
      return { a1: g, a2: 186, b1: g, b2: 186, y: lompat(t, 26, i * 0.9), sorak: 1 };
    },
    sapa: i && i < 3 ? (t) => ({ b1: 28, b2: 156 + 17 * sin(t * 8.5 + i) }) : undefined,
    gerak: (t, n) => {
      const u = sisa(n, SIKLUS_REKAN),
        sorak = u < 3.4,
        foto = u > 6.6 && u < 10;
      if (i === 0)
        return { a1: 84, a2: 158 + 5 * sin(t * 2.6), ...(sorak ? kepalan('b', t) : lambai('b', t)), sorak };
      const rapat = i < 3; // yang di tengah mengangkat tangan dekat badan supaya tidak menutupi temannya
      if (sorak)
        return {
          ...(rapat ? { b1: 134 + 14 * sin(t * 6 + i), b2: 186 } : kepalan('b', t)),
          y: lompat(t, 18, i * 0.5),
          sorak: 1,
        };
      if (!foto) return rapat ? { b1: 28, b2: 156 + 17 * sin(t * 8.5 + i) } : lambai('b', t);
      if (o.swafoto) return { b1: 96, b2: 128, a1: 24, a2: 152, sorak: 1 };
      return i === 1
        ? { a1: 24, a2: 152, miring: 2 }
        : { a1: 24, a2: 152, b1: 24, b2: 152, miring: -2, sorak: 1 };
    },
  })),
  dipegang: [
    [0, 'a', 'tiang', 0, 14, 0, { tegak: 1 }],
    [3, 'b', 'hape', 2, 24, 0],
  ],
  setiap(g, n, t) {
    kibar(g, 0, 'a', 'merahPutih', 190, t);
    const u = sisa(n, SIKLUS_REKAN);
    for (const c of CEKREK) if (n > 0 && u > c && u < c + 0.4) g.kilat(3, 'b', 1 - (u - c) / 0.4);
  },
};

/* Klien proyek lepas: kontraktor dengan denah bangunannya, dan websitenya yang sudah jadi di tablet */
const SIKLUS_KLIEN = 9.5;
const KLIEN = {
  orang: [
    { x: 700, j: 12.6, kulit: 2, rambut: 'cepak', helm: '#f6c22d', pakai: 'rompi', baju: '#26346b' },
    {
      x: 1112,
      j: 12.2,
      kulit: 1,
      hijab: '#26346b',
      helm: '#f4f5fa',
      pakai: 'rompi',
      baju: '#dfe6fb',
      rok: '#2b2f45',
    },
    {
      x: 912,
      j: 12.1,
      kulit: 1,
      rambut: 'belah',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#dfe6fb',
      celana: '#23232c',
    },
  ].map((o, i) => ({
    ...o,
    gerak: (t, n) => {
      const u = sisa(n, SIKLUS_KLIEN),
        sapa = u < 3.2,
        senang = u > 7;
      if (i === 0)
        return {
          ...pegang('a'),
          ...(sapa ? lambai('b', t) : senang ? kepalan('b', t) : { b1: 26, b2: -92 + 9 * sin(t * 3.2) }),
          sorak: senang,
        };
      if (i === 1)
        return {
          b1: 18,
          b2: 28,
          ...lambai('a', t, 1.4),
          ...(sapa || senang ? {} : pegang('a')),
          sorak: senang,
        };
      return {
        ...pegang('b'),
        ...(sapa
          ? lambai('a', t, 0.7)
          : senang
            ? kepalan('a', t, 0.6)
            : { a1: 26, a2: -90 + 8 * sin(t * 3.6) }),
        y: senang ? lompat(t, 10) : 0,
        sorak: senang,
      };
    },
  })),
  dipegang: [
    [0, 'a', 'denah', 0, 0, 0, { tegak: 1 }],
    [1, 'b', 'gulungan', 0, 8, 0, { tegak: 1 }],
    [2, 'b', 'tablet', 0, -6, 0, { tegak: 1 }],
  ],
};

export const ROMBONGAN = {
  teman: TEMAN,
  wisuda: WISUDA,
  organisasi: BEM,
  pengabdian: ABDI,
  koding: KODING,
  belajar: BELAJAR,
  kantor: KANTOR,
  tim: TIM,
  rekan: REKAN,
  klien: KLIEN,
};

/* ---- Tekstur ---- */
/* Semua bagian ditata berjajar di satu gambar. Ukurannya mengikuti layar, jadi tetap tajam di 4K. */
const SELA = 5,
  LEBAR = 1500;
function tata(r) {
  const isi = {};
  const tambah = (n, b) => (isi[n] ??= { ...b });
  r.orang.forEach((o, i) => {
    const l = lengan(o);
    tambah('badan' + i, badan(o));
    tambah('kedip' + i, kedip(o));
    tambah('sorak' + i, sorak(o));
    for (const n in l) tambah(n + i, l[n]);
    for (const s of ['A', 'B'])
      for (const j of new Set([o['tangan' + s] || 'buka', 'lemas'])) tambah(j + o.kulit, tangan(j, o.kulit));
  });
  for (const n in BENDA) tambah(n, BENDA[n]);
  let x = 0,
    y = 0,
    t = 0;
  for (const b of Object.values(isi).sort((p, q) => q.kotak[3] - p.kotak[3])) {
    const [, , w, h] = b.kotak;
    if (x + w + SELA > LEBAR) {
      x = 0;
      y += t + SELA;
      t = 0;
    }
    b.di = [x, y];
    x += w + SELA;
    t = max(t, h);
  }
  return { isi, tinggi: y + t };
}
export async function gambarRombongan(nama, skala, maks) {
  const r = ROMBONGAN[nama],
    { isi, tinggi } = tata(r),
    s = min(skala, maks / LEBAR, maks / tinggi),
    w = Math.ceil(LEBAR * s),
    h = Math.ceil(tinggi * s);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w / s} ${h / s}">${Object.values(
    isi,
  )
    .map((b) => `<g transform="translate(${b.di[0] - b.kotak[0]} ${b.di[1] - b.kotak[1]})">${b.svg}</g>`)
    .join('')}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })),
    img = new Image(w, h);
  try {
    await new Promise((ya, tidak) => {
      img.onload = ya;
      img.onerror = tidak;
      img.src = url;
    });
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    k.getContext('2d').drawImage(img, 0, 0, w, h);
    const petak = {};
    for (const [n, b] of Object.entries(isi)) {
      const [px, py, lb, tb] = b.kotak;
      petak[n] = {
        uv: [(b.di[0] * s) / w, (b.di[1] * s) / h, (lb * s) / w, (tb * s) / h],
        px,
        py,
        w: lb,
        h: tb,
      };
    }
    return { kanvas: k, petak };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---- Rombongan yang sedang berdiri di satu stasiun ---- */
const PEGAS = 120,
  REDAM = 15;
export function Rombongan(nama, tekstur, petak) {
  const r = ROMBONGAN[nama],
    orang = r.orang.map((o, i) => ({
      o,
      i,
      kini: { ...DIAM },
      laju: Object.fromEntries(Object.keys(DIAM).map((n) => [n, 0])),
      tuju: DIAM,
      kedip: 1 + i * 0.9,
      s: besar(o.j),
      y: lantai(o.j),
    }));
  const urut = [
    ...orang.map((p) => ({ j: p.o.j, p })),
    ...(r.benda || []).map((b, n) => ({ j: b[2], n })),
  ].sort((a, b) => b.j - a.j);
  let t = 0,
    tiba = -1,
    m,
    kam,
    dasar;

  /* Satu bagian: poros di (x, y) dalam satuan latar, diputar, dan bila perlu dicerminkan */
  function taruh(n, x, y, s, sudut = 0, balik = 1, o = {}) {
    const p = petak[n];
    if (!p) return;
    const c = Math.cos(sudut),
      d = sin(sudut),
      sx = s * (o.lebar ?? 1),
      sy = s * (o.tinggi ?? 1),
      dx = (p.px + p.w / 2) * sx * balik,
      dy = (p.py + p.h / 2) * sy,
      [u, v, uw, vh] = p.uv,
      lebar = p.w * sx * kam.k,
      tinggi = p.h * sy * kam.k;
    m.bagian(
      tekstur,
      balik < 0 ? [u + uw, v, -uw, vh] : [u, v, uw, vh],
      (x + dx * c - dy * d - kam.X0) * kam.k + kam.geser,
      (y + dx * d + dy * c - kam.Y0) * kam.k,
      lebar,
      tinggi,
      c,
      d,
      o.celup ? dasar.celup.map((q, i) => q * o.celup[i]) : dasar.celup,
      dasar.pudar * (o.pudar ?? 1),
    );
  }
  const alas = (p) => p.y + (p.kini.y - (p.o.naik || 0)) * p.s;
  /* Letak pergelangan, siku, dan telapak. arah: -1 lengan kiri layar, 1 lengan kanan */
  function sendi(p, sisi) {
    const d = sisi === 'a' ? -1 : 1,
      q = p.kini,
      miring = q.miring * RAD,
      [bx, by] = LENGAN.bahu,
      X = (x, y) => [
        p.o.x + (x * Math.cos(miring) - y * sin(miring)) * p.s,
        alas(p) + (x * sin(miring) + y * Math.cos(miring)) * p.s,
      ];
    const r1 = q[sisi + 1] * RAD,
      r2 = q[sisi + 2] * RAD,
      S = [bx * d, by],
      E = [S[0] + sin(r1) * LENGAN.atas * d, S[1] + Math.cos(r1) * LENGAN.atas],
      W = [E[0] + sin(r2) * LENGAN.bawah * d, E[1] + Math.cos(r2) * LENGAN.bawah],
      T = [W[0] + sin(r2) * 16 * d, W[1] + Math.cos(r2) * 16];
    return { d, r1: -r1 * d + miring, r2: -r2 * d + miring, S: X(...S), E: X(...E), W: X(...W), T: X(...T) };
  }
  const g = {
    skala: (i) => orang[i].s,
    telapak: (i, sisi) => sendi(orang[i], sisi).T,
    bebas: (n, x, y, o = {}) =>
      taruh(n, x, y, o.skala ?? 1, (o.putar || 0) * RAD, 1, {
        ...o,
        lebar: o.gepeng === undefined ? 1 : max(0.08, Math.abs(o.gepeng)),
      }),
    diKepala(i, n, x, y, putar = 0) {
      const p = orang[i],
        q = p.kini.miring * RAD,
        Y = WAJAH_DI + y;
      taruh(n, p.o.x + (x - Y * q) * p.s, alas(p) + Y * p.s, p.s, putar * RAD + q);
    },
    diBenda(i, n, x, y, o = {}) {
      const [, bx, j] = r.benda[i],
        s = besar(j);
      taruh(n, bx + x * s, lantai(j) + y * s, s, (o.putar || 0) * RAD, 1, o);
    },
    /* Potongan tegak dari satu benda, untuk kain yang berkibar */
    iris(n, u0, lb, x, y, s, terang) {
      const p = petak[n],
        w = p.w * lb * s;
      m.bagian(
        tekstur,
        [p.uv[0] + p.uv[2] * u0, p.uv[1], p.uv[2] * lb, p.uv[3]],
        (x + w / 2 - kam.X0) * kam.k + kam.geser,
        (y - kam.Y0) * kam.k,
        w * kam.k + 0.6,
        p.h * s * kam.k,
        1,
        0,
        dasar.celup.map((c) => c * terang),
        dasar.pudar,
      );
    },
    kilat(i, sisi, q) {
      const [x, y] = this.telapak(i, sisi),
        X = (x - kam.X0) * kam.k + kam.geser,
        Y = (y - 14 - kam.Y0) * kam.k;
      m.bola(X, Y, (120 + 420 * q) * kam.k, [1, 1, 1], 0.95 * q * dasar.pudar, 0);
      m.bola(X, Y, 70 * kam.k, [1, 1, 1], q * dasar.pudar, 0);
    },
  };

  function gambarOrang(p) {
    const { i, s, kini, o } = p,
      X = (o.x - kam.X0) * kam.k + kam.geser,
      Y = (p.y - (o.naik || 0) * s - kam.Y0) * kam.k,
      jauh = 1 + kini.y / 160;
    m.bola(
      X + 6 * s * kam.k,
      Y - 2 * s * kam.k,
      96 * s * kam.k * jauh,
      dasar.teduh,
      0.62 * dasar.pudar * jauh,
      1,
      17 * s * kam.k * jauh,
    );
    const y = alas(p),
      miring = kini.miring * RAD,
      napas = 1 + 0.006 * sin(t * 2.1 + i * 1.7);
    taruh('badan' + i, o.x, y, s, miring, 1, { tinggi: napas });
    const wajah = (n) => {
      const h = WAJAH_DI * napas * s;
      taruh(n + i, o.x - h * sin(miring), y + h * Math.cos(miring), s, miring);
    };
    if (p.kedip < 0.13) wajah('kedip');
    if (p.tuju.sorak) wajah('sorak');
    /* Lengan yang memegang benda besar digambar terakhir */
    const alat = (r.dipegang || []).filter((d) => d[0] === i);
    const L = { a: sendi(p, 'a'), b: sendi(p, 'b') };
    const gambarAlat = ([, sisi, n, dx, dy, sudut, a = {}]) => {
      const l = L[sisi],
        q = a.tegak ? sudut * RAD : l.r2 + sudut * RAD,
        c = Math.cos(l.r2),
        d = sin(l.r2),
        ox = a.tegak ? dx * s : (dx * c - (dy - 16) * d) * s,
        oy = a.tegak ? (dy - 16) * s : (dx * d + (dy - 16) * c) * s;
      taruh(n, l.T[0] + ox, l.T[1] + oy, s, q);
    };
    alat.filter((d) => d[6]?.sela).forEach(gambarAlat);
    for (const sisi of ['a', 'b']) {
      const l = L[sisi],
        q = kini[sisi + 2];
      taruh('a0' + i, ...l.S, s, l.r1, l.d);
      taruh('b0' + i, ...l.E, s, l.r2, l.d);
      taruh('a1' + i, ...l.S, s, l.r1, l.d);
      taruh('b1' + i, ...l.E, s, l.r2, l.d);
      alat.filter((d) => d[1] === sisi && !d[6]?.sela).forEach(gambarAlat);
      const jenis = o['tangan' + sisi.toUpperCase()] || 'buka',
        pakai =
          q > 55 && !alat.some((d) => d[1] === sisi)
            ? jenis
            : jenis === 'kepal' && q > 55
              ? 'kepal'
              : 'lemas';
      taruh(pakai + o.kulit, ...l.W, s, l.r2, l.d);
    }
  }

  return {
    nama,
    /* fase: 'menunggu' (kereta datang), 'bertemu' (kereta berhenti), 'berpisah' (kereta berangkat) */
    langkah(dt, fase) {
      t += dt;
      tiba = fase === 'bertemu' ? (tiba < 0 ? 0 : tiba) + dt : -1;
      for (const p of orang) {
        p.kedip -= dt;
        if (p.kedip < 0) p.kedip = 1.8 + Math.random() * 3.4;
        const n = tiba - 1.5;
        const mau =
          fase !== 'bertemu'
            ? (p.o.sapa || sambut)(t, p.i)
            : n < 0 && nama !== 'wisuda'
              ? (p.o.riang || girang)(t, p.i)
              : p.o.gerak(t, max(0, n), p.i);
        p.tuju = { ...DIAM, ...mau };
        for (let sisa = dt; sisa > 0; sisa -= 1 / 90) {
          const d = min(sisa, 1 / 90);
          for (const q in p.kini) {
            p.laju[q] += ((p.tuju[q] - p.kini[q]) * PEGAS - p.laju[q] * REDAM) * d;
            p.kini[q] += p.laju[q] * d;
          }
        }
      }
    },
    /* Tanpa gerakan: langsung ke pose akhirnya */
    diamkan() {
      t = 1;
      tiba = 4;
      for (const p of orang) {
        p.tuju = { ...DIAM, ...p.o.gerak(1, 2.2, p.i) };
        for (const q in p.kini) p.kini[q] = p.tuju[q];
      }
    },
    gambar(mesin, kamera, cahaya) {
      m = mesin;
      kam = kamera;
      dasar = cahaya;
      for (const u of urut) {
        if (u.p) gambarOrang(u.p);
        else {
          const [n, x, j] = r.benda[u.n],
            s = besar(j);
          m.bola(
            (x - kam.X0) * kam.k + kam.geser,
            (lantai(j) - kam.Y0) * kam.k,
            130 * s * kam.k,
            dasar.teduh,
            0.5 * dasar.pudar,
            1,
            18 * s * kam.k,
          );
          taruh(n, x, lantai(j), s);
        }
      }
      if (r.setiap) r.setiap(g, tiba < 0 ? -1 : tiba - (nama === 'wisuda' ? 0 : 1.5), t);
    },
  };
}
