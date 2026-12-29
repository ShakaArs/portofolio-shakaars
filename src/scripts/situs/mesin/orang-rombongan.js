/* Siapa saja yang berdiri di tiap stasiun, dan apa yang mereka kerjakan.
   Setiap orang punya tiga keadaan: sapa(t, i) saat keretanya datang, riang(t, i) begitu kereta berhenti, lalu
   gerak(t, n, i), kegiatannya selama kereta berhenti. `t` waktu berjalan, `n` detik sejak kegiatannya dimulai.
   Yang dikembalikan: letak tangan a (kiri layar) dan b (kanan layar), condong badan, arah lihat, dan seterusnya.
   `maju` menggeser tempat berdirinya; kakinya melangkah sendiri ke sana. Selengkapnya
   lihat orang-tulang.js. Kalau tangannya tidak disebut, ia memegang bendanya, atau menggantung santai. */
import { Ayam, gambarAyam } from './ayam.js';
import { derau } from './derau.js';

const { sin, cos, max, min, abs, floor, PI } = Math;
const jepit = (a, b, x) => max(a, min(b, x)),
  halus = (t) => t * t * (3 - 2 * t),
  sisa = (x, n) => ((x % n) + n) % n;
/* 0 di luar a..b, naik ke 1 dalam `lunak` detik */
const antara = (t, a, b, lunak = 0.25) => halus(jepit(0, 1, min((t - a) / lunak, (b - t) / lunak)));

/* Lantai peron terlihat 780,8 + 4607 / j dari atas gambar (kamera 2,09 meter di atas lantai) */
export const lantai = (j) => 780.8 + (2.09 * 2204.4) / j,
  besar = (j) => 11.55 / j;

/* ---- Gerakan dasar. s = sisi tangan, 'a' atau 'b' ---- */
const lambai = (s, t, f = 0) => ({
  [s]: [95, -254, 'buka'],
  // Tempo dan lebar lambaiannya berubah-ubah, dan bahunya ikut bergerak
  goyang: { [s]: (11 + 5 * derau(t * 0.9 + f * 3)) * sin(t * (7 + sisa(f, 1.4)) + f) - 2 },
  geser: 1.6 * sin(t * (3.5 + sisa(f, 1.4) / 2) + f),
});
const kepal = (s, t, f = 0) => ({
  [s]: [99, -280, 'kepal', 172],
  ['g' + s]: [2 * sin(t * 9 + f), 8 - 26 * max(0, sin(t * 9 + f))],
});
const tepuk = (t, f = 0, y = -172) => {
  const q = abs(sin(t * 7.2 + f)),
    b = 9 + 24 * q;
  return {
    a: [7, y, 'rapat', -158 + 16 * q, 0],
    b: [7, y, 'rapat', -158 + 16 * q, 1],
    ga: [b, 0],
    gb: [b, 0],
  };
};
const pinggang = (s) => ({ [s]: [60, -146, 'pinggul', -48] });
const jempol = (s) => ({ [s]: [70, -164, 'jempol', -98, 1] });
const damai = (s, x = 96, y = -238) => ({ [s]: [x, y, 'dua', 172] });
const dada = (s) => ({ [s]: [14, -176, 'rapat', -98, 1] });
/* Mengobrol: tangannya ikut bicara, berganti isyarat setiap kira-kira satu detik */
const ISYARAT = [
  [64, -166, 'buka', -58, 1],
  [88, -178, 'buka', 74],
  [58, -150, 'buka', -36, 1],
  [80, -204, 'buka', 122],
  [48, -174, 'rapat', -84, 1],
];
const acak = (x) => sisa(sin(x * 91.7) * 43758.5, 1);
const ngobrol = (s, t, i = 0) => {
  const q = (t + i * 3.1) / 1.05 + 0.3 * derau(t * 0.5 + i),
    k = floor(q);
  return {
    [s]: ISYARAT[floor(acak(k + i * 17 + 3) * ISYARAT.length)],
    ['g' + s]: [5 * derau(t * 1.7 + i), 7 * derau(t * 2.2 + i * 2)],
    bicara: 1,
    putar: 0.3 * derau(t * 0.6 + i * 4),
  };
};
/* Menyimak: mengangguk dua tiga kali, diam sebentar, lalu mengangguk lagi */
const simak = (t, i = 0) => {
  const u = sisa(t + i * 1.37, 3.3 + (i % 3) * 0.5);
  return {
    angguk: u < 1.15 ? 1.15 * max(0, sin(u * 11)) * (1 - u / 1.5) : 0,
    mulut: 0.25 + 0.2 * derau(t * 0.4 + i),
    geleng: 2.5 * derau(t * 0.35 + i * 2),
  };
};
/* Menoleh ke kereta yang datang dari kanan */
const KERETA = { tengok: 0.95, miring: 1.6 };

/* Benda yang dibawa: letaknya di badan, dan titik pegangnya [x, y, arah tangan, cara memegang] */
const PAPAN_JEPIT = { n: 'berkas', di: [0, -158, 0], tangan: { a: [-44, 22, -112], b: [44, 22, -112] } },
  sebelah = (alat, s, di) => ({ ...alat, di, tangan: { [s]: alat.tangan[s] } });
const PONSEL = (s, di) => ({ n: 'hapeNyala', di, tangan: { [s]: [0, 37, 180, 'hape'] } });

const sapaan = (o) => (t, i) => {
  const s = o.salam,
    lama = 4 + (i % 3) * 0.6,
    u = sisa(t + i * 1.1, lama),
    giliran = floor((t + i * 1.1) / lama);
  if (s && u < 2.5) return { ...KERETA, mulut: 0.6, ...lambai(s, t, i * 1.3) };
  // Di sela lambaian: berbisik ke teman di sebelahnya, atau berjinjit melihat keretanya
  return acak(giliran + i * 5) < 0.45
    ? { tengok: i % 2 ? -0.8 : 0.8, bicara: 1, miring: i % 2 ? -2 : 2 }
    : { ...KERETA, miring: 3.4, geleng: 3, mulut: 0.35, alis: 0.8 };
};
const sorakan = (o) => (t, i) => {
  const s = o.salam;
  return {
    tengok: 0.6,
    ...(s ? kepal(s, t * (0.94 + (i % 3) * 0.06), i * 1.3) : {}),
    ...(o.bawa && !s ? { bawa: [o.bawa.di[0], o.bawa.di[1] - 16, o.bawa.di[2]] } : {}),
    loncat: 24,
    mulut: 1,
    tawa: 1,
  };
};
/* salam: tangan yang dipakai menyapa dan bersorak. Di tiap celah antara dua orang hanya ada satu tangan yang terangkat,
   supaya tidak ada muka yang tertutup. null = kedua tangannya sedang membawa sesuatu. */
const susun = (umum, daftar) =>
  daftar.map((o) => {
    const p = { salam: 'a', ...umum, ...o };
    p.sapa ??= sapaan(p);
    p.riang ??= sorakan(p);
    return p;
  });

const warna = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/* Kain bendera dipotong tipis-tipis supaya berkibar. Ujung tiangnya mengikuti goyangan tiangnya. */
const kibar = (kain, lebar) => (g, p, t) => {
  const [x, y] = p.bawaan(0, -238),
    s = p.s,
    N = 34;
  for (let n = 0; n < N; n++) {
    const q = (n + 1) / N,
      ombak = t * 5 - q * 7.5;
    g.iris(
      kain,
      1 - q,
      1 / N,
      x - q * lebar * s,
      y + (sin(ombak) * 12 + q * 5) * q * s,
      s,
      0.93 + 0.07 * sin(ombak + 1),
    );
  }
};
const TIANG = (kain, lebar) => ({
  n: 'tiang',
  di: [-98, -206, -2],
  tangan: { a: [0, 0, 98, 'kepal'] },
  hias: kibar(kain, lebar),
});

const NAVY = '#26346b',
  BIRU = '#2f55c8',
  JINGGA = '#f06b24';

/* ---- Teman seperjalanan: menyapa, mengobrol, lalu mengacungkan jempol ---- */
const TEMAN = {
  orang: susun({}, [
    { x: 628, j: 12.7, kulit: 1, rambut: 'pendek', pakai: 'kaos', baju: '#f08a4b', pendek: 1 },
    { x: 806, j: 12, kulit: 0, hijab: '#dfe3ff', pakai: 'jas', baju: '#5a62c9', rok: '#2b2f45' },
    { x: 984, j: 12.7, kulit: 2, rambut: 'ikal', pakai: 'kemeja', baju: '#dfe6fb' },
    { x: 1160, j: 12, kulit: 1, rambut: 'panjang', pakai: 'kaos', baju: '#4fae9b', pendek: 1 },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n + i * 1.9, 8),
        ke = i % 2 ? -0.8 : 0.8;
      // Berpasangan: 0 dengan 1, 2 dengan 3. Yang satu bercerita, yang lain menyimak, lalu bergantian.
      const w = sisa(n, 11),
        cerita = w < 7.4,
        giliran = w < 3.7 === (i % 2 === 0);
      if (cerita)
        return {
          tengok: ke,
          maju: ke * 13,
          miring: ke * 1.5,
          ...(giliran ? ngobrol(i < 2 ? 'a' : 'b', t, i) : simak(t, i)),
          ...(giliran ? {} : pinggang(i < 2 ? 'b' : 'a')),
        };
      return u < 3.4
        ? { ...lambai(i < 2 ? 'a' : 'b', t, i), mulut: 0.6, tengok: 0.3, maju: -ke * 7 }
        : { ...jempol(i < 2 ? 'a' : 'b'), mulut: 0.8, geleng: ke * 4, maju: -ke * 7 };
    },
  })),
};

/* ---- Wisuda: melempar topi toga bersama-sama, lalu berfoto ---- */
const LEMPAR = 1,
  TERBANG = 1.75,
  SIKLUS_WISUDA = 11,
  JEPRET = [6.6, 8.3];
const terbang = (u, i) => jepit(0, 1, (u - LEMPAR - (i % 3) * 0.07) / TERBANG);
const KERTAS = ['#f06b24', '#f6c22d', '#4d58e6', '#ffffff', '#37b56b'].map(warna);
const WISUDA = {
  orang: susun({ pakai: 'toga', topi: 'topiToga' }, [
    { x: 762, j: 12.8, kulit: 0, hijab: '#8c2f45', pita: 1, naik: 58 },
    { x: 1006, j: 12.8, kulit: 2, rambut: 'cepak', kacamata: 1, pita: 1, naik: 58 },
    {
      x: 632,
      j: 11.9,
      kulit: 1,
      rambut: 'belah',
      bawa: { n: 'ijazah', di: [0, -160, -4], tangan: { a: [-47, 8, -96], b: [47, 8, -96] } },
      salam: 'a',
    },
    { x: 884, j: 11.9, kulit: 1, hijab: '#5a4a9c', pita: 1 },
    {
      x: 1136,
      j: 11.9,
      kulit: 0,
      rambut: 'jambul',
      kacamata: 1,
      bawa: { n: 'hape', di: [30, -166, 0], tangan: { b: [0, 37, 180, 'hape'] } },
      salam: 'a',
    },
  ]).map((o) => ({
    ...o,
    riang: undefined,
    gerak: (t, n, i) => {
      const u = sisa(n, SIKLUS_WISUDA),
        q = terbang(u, i),
        topi = { topi: q > 0 && q < 1 ? 0 : 1 },
        satu = o.bawa ? { a: o.salam } : {},
        ke = o.x < 900 ? 1 : -1;
      const tangan = (l) => (satu.a ? { [satu.a]: l[satu.a] } : l);
      if (u < 0.55)
        return {
          ...topi,
          ...tangan({ a: [70, -276, 'rapat', 172], b: [70, -276, 'rapat', 172] }),
          jongkok: 1,
          mulut: 0.5,
        };
      if (u < LEMPAR + TERBANG)
        return {
          ...topi,
          ...tangan({ a: [72, -303, 'buka'], b: [72, -303, 'buka'] }),
          ga: [5 * sin(t * 7 + i), 0],
          gb: [5 * sin(t * 7 + i + 1), 0],
          ...(i === 2 ? { bawa: [16, -176, 6] } : {}),
          loncat: u > 0.7 && u < 2.4 ? 18 : 0,
          angguk: -1.2,
          mulut: 1,
          tengok: 0,
        };
      if (u < 4.6)
        return {
          ...topi,
          ...tangan({ ...kepal('b', t, i), ...(i === 2 ? kepal('a', t, i) : {}) }),
          mulut: 1,
          tawa: 1,
          tengok: ke * 0.5,
        };
      if (u < 9.4) {
        const foto = {
          ...topi,
          // Merapat ke tengah supaya semuanya masuk foto
          maju: [3, -4, 9, 0, -7][i],
          tengok: i === 4 ? 0.4 : 0.85,
          mulut: 0.6,
          tawa: JEPRET.some((c) => u > c - 0.7 && u < c + 0.5),
        };
        if (i === 0) return { ...foto, b: [16, -182, 'dua', 176, 1], miring: 3, geleng: 4 };
        if (i === 1) return { ...foto, a: [44, -186, 'jempol', -96, 1], miring: -2, geleng: -4 };
        if (i === 2) return { ...foto, bawa: [0, -164 + 3 * sin(t * 2), -5], geleng: 4 };
        if (i === 3) return { ...foto, ...damai('a', 74, -204), ...pinggang('b'), geleng: -3 };
        return { ...foto, bawa: [108, -262, 10], ...damai('a', 72, -206), miring: 2, geleng: -4 };
      }
      return {
        ...topi,
        mulut: 0.5,
        tengok: ke * 0.7,
        bicara: i < 2,
        ...(i === 2 ? lambai('a', t) : i === 3 ? jempol('b') : i === 4 ? lambai('a', t, 1) : {}),
      };
    },
  })),
  benda: [{ n: 'undak', x: 884, j: 12.85, tinggi: 1.32 }],
  setiap(g, n) {
    if (n < 0) return;
    const u = sisa(n, SIKLUS_WISUDA),
      lap = floor(n / SIKLUS_WISUDA);
    g.semua((p, i) => {
      const q = terbang(u, i);
      if (q <= 0 || q >= 1) return;
      const [X, Y] = p.keluar(0, -368),
        naik = 4 * q * (1 - q) * (250 + ((i * 53) % 90)),
        ke = i % 2 ? 1 : -1;
      g.taruh(
        'topiToga',
        X,
        Y - (naik + p.lompat * (1 - q)) * p.s,
        p.s,
        (sin(q * PI) * 24 + q * 360) * ke * (PI / 180),
      );
    });
    if (u > LEMPAR && u < 6)
      for (let i = 0; i < 34; i++) {
        const a = sisa(sin(i * 91.7 + lap) * 43758.5, 1),
          b = sisa(sin(i * 47.3 + lap) * 24634.6, 1),
          q = u - LEMPAR - b * 0.4;
        if (q < 0) continue;
        g.taruh(
          'polos',
          560 + a * 640 + sin(q * 3 + i) * 26,
          900 - 520 * q + 210 * q * q + b * 120,
          0.32,
          (q * 260 + i * 40) * (PI / 180),
          1,
          {
            lebar: max(0.08, abs(sin(q * 9 + i))),
            celup: KERTAS[i % 5],
            pudar: min(1, (6 - u) * 1.4),
          },
        );
      }
    for (const c of JEPRET) if (u > c && u < c + 0.4) g.kilat(4, 1 - (u - c) / 0.4);
  },
};

/* ---- BEM: ketua memimpin yel-yel dengan toa, yang lain menjawab dengan kepalan tangan ---- */
const pimpin = (n) => sisa(n, 5.2) < 2.5;
const BEM = {
  orang: susun({ pakai: 'jaket', baju: NAVY }, [
    { x: 652, j: 12.7, kulit: 1, rambut: 'cepak', kalung: JINGGA, bawa: TIANG('bendera', 170), salam: 'b' },
    { x: 824, j: 12, kulit: 0, hijab: '#e9e4da', rok: '#23232c', bawa: PAPAN_JEPIT, salam: null },
    { x: 994, j: 12.7, kulit: 2, rambut: 'ikal', kalung: JINGGA },
    {
      x: 1160,
      j: 12,
      kulit: 1,
      rambut: 'belah',
      kacamata: 1,
      bawa: { n: 'toa', di: [66, -232, -6], tangan: { b: [0, 6, -92, 'kepal'] } },
      salam: 'a',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const bicara = pimpin(n),
        lagi = sisa(n, 5.2) - 2.5;
      if (i === 3)
        return bicara
          ? {
              a: [84, -196, 'tunjuk', 108],
              ga: [5 * derau(t * 1.4), 9 * sin(t * 6)],
              bicara: 1,
              mulut: 0.4,
              tengok: sisa(t, 3.4) < 2 ? -0.7 : 0.5,
              miring: -3,
              maju: sisa(t, 3.4) < 2 ? -6 : 8,
            }
          : { ...kepal('a', t), bawa: [74, -196, 24], mulut: 0.9, tawa: 1, tengok: -0.6 };
      if (bicara)
        return {
          tengok: 0.85,
          ...simak(t, i),
          ...(i === 2 ? pinggang('a') : {}),
          ...(i === 0 ? { bawa: [-98, -206, -2 + 3 * sin(t * 2)] } : {}),
        };
      const isi = {
        ...(o.salam ? kepal(o.salam, t) : { bawa: [0, -172 - 5 * sin(t * 9), 0] }),
        mulut: 1,
        maju: [8, 3, 0][i],
        loncat: lagi < 2.2 ? 16 : 0,
        tengok: 0.2,
        tawa: 1,
      };
      if (i === 0) isi.bawa = [-100, -214 - 6 * sin(t * 9), 4 * sin(t * 4.5)];
      return isi;
    },
  })),
  setiap(g, n) {
    if (n <= 0 || !pimpin(n)) return;
    const q = sisa(n, 0.8) / 0.8,
      [X, Y, r] = g.orang(3).bawaan(104 + q * 26, -26),
      s = g.orang(3).s;
    g.taruh('bunyi', X, Y, (0.5 + q * 0.5) * s, (90 + r) * (PI / 180), 1, { pudar: sin(q * PI) });
  },
};

/* ---- PPK Ormawa: botol dilempar ke tong daur ulang, warga membawa bibit dan karung ---- */
const SIKLUS_BOTOL = 2.9,
  LEPAS = 1.28,
  JATUH = 0.7,
  TONG = [905, 12.3];
const ABDI = {
  orang: susun({}, [
    {
      x: 602,
      j: 12.6,
      kulit: 2,
      rambut: 'cepak',
      kepala: 'peci',
      pakai: 'batik',
      baju: '#8a4b2c',
      motif: '#f0c98b',
      bawa: { n: 'bibit', di: [0, -146, 0], tangan: { a: [-39, 12, -116], b: [39, 12, -116] } },
      salam: null,
    },
    {
      x: 762,
      j: 12,
      kulit: 1,
      hijab: '#4f8f86',
      pakai: 'gamis',
      baju: '#7fb8a8',
      bawa: { n: 'karung', di: [-72, -118, 0], tangan: { a: [0, 0, 4, 'kepal'] } },
      salam: 'b',
    },
    { x: 1040, j: 12, kulit: 1, rambut: 'pendek', pakai: 'jaket', baju: BIRU, kalung: '#ffffff', salam: 'a' },
    {
      x: 1194,
      j: 12.6,
      kulit: 0,
      hijab: '#2b2f45',
      pakai: 'jaket',
      baju: BIRU,
      rok: '#23232c',
      bawa: PONSEL('a', [-22, -188, -4]),
      salam: 'b',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      if (i === 0) {
        const u = sisa(n, 7);
        return u < 3
          ? { bawa: [16, -160 - 3 * sin(t * 3), 6], tengok: 0.8, bicara: 1, miring: -1, maju: 4 }
          : { ...simak(t, i), bawa: [0, -146, 0], tengok: 0.5 };
      }
      if (i === 1) {
        const u = sisa(n, 7);
        return u > 3 && u < 5.6
          ? { ...lambai('b', t), mulut: 0.6, tengok: 0.3 }
          : { ...simak(t, i), tengok: u < 3 ? -0.8 : 0.8, b: [6, -168, 'rapat', -104, 1] };
      }
      const u = sisa(n, SIKLUS_BOTOL);
      if (i === 3)
        return u > LEPAS + JATUH && u < SIKLUS_BOTOL - 0.1
          ? { ...jempol('b'), mulut: 0.9, tawa: 1, tengok: -0.8, maju: 10 }
          : { tengok: -0.7, angguk: 0.5, geleng: -3, maju: 12, alis: u > 1 && u < 1.9 ? 1 : 0 };
      // Mengambil botol dari belakang badan, mengayun, melempar, lalu senang saat masuk
      if (u < 0.42) return { a: [40, -134, 'kepal', -20, -1], tengok: -0.3, miring: 2, geleng: 3 };
      if (u < LEPAS - 0.16)
        return {
          a: [86, -262, 'kepal', 148],
          alat: { a: 'botol' },
          tengok: -0.9,
          miring: 5,
          geser: 3,
          ...pinggang('b'),
          jongkok: u > 0.85 ? 0.55 : 0,
          putar: 0.4,
        };
      if (u < LEPAS)
        return {
          a: [116, -226, 'kepal', 96],
          alat: { a: 'botol' },
          tengok: -0.9,
          miring: -7,
          geser: -8,
          putar: -0.6,
          sigap: 1.35,
        };
      if (u < LEPAS + JATUH)
        return { a: [118, -206, 'buka', 96], tengok: -0.9, miring: -7, geser: -8, angguk: 0.3, alis: 1 };
      return u < SIKLUS_BOTOL - 0.35 ? { ...kepal('a', t), mulut: 1, tawa: 1, tengok: -0.4, loncat: 12 } : {};
    },
  })),
  benda: [
    /* Digambar tepat sebelum tongnya, jadi botolnya masuk di balik bibir tong */
    {
      j: TONG[1] + 0.01,
      gambar(g, n) {
        const u = sisa(n, SIKLUS_BOTOL) - LEPAS,
          q = u / JATUH;
        if (n <= 0 || q < 0 || q > 1) return;
        const p = g.orang(2),
          [x, y] = p.keluar(-131, -228),
          Y = lantai(TONG[1]) - 96;
        g.taruh(
          'botol',
          x + (TONG[0] - x) * q,
          y + (Y - y) * q - 4 * q * (1 - q) * 120,
          p.s * (1 - 0.14 * q),
          (6 - 390 * q) * (PI / 180),
        );
      },
    },
    { n: 'tong', x: TONG[0], j: TONG[1] },
  ],
};

/* ---- Bengkel Koding: mentor menunjuk baris kode yang sedang ditulis, muridnya mengetik dan bertanya ---- */
const KODE = [
  [0, 62, '#f29ac0'],
  [18, 96, '#8fd0ff'],
  [18, 74, '#ffd479'],
  [36, 110, '#9be8b0'],
  [36, 58, '#8fd0ff'],
  [18, 40, '#ffd479'],
  [0, 30, '#f29ac0'],
].map(([x, l, w]) => [x, l, warna(w)]);
const LAYAR = [945, 13.1],
  diLayar = ([x, j], a, b) => [x + a * besar(j), lantai(j) + b * besar(j)];
const barisKode = (u) => min(6, floor(u / 0.75)),
  panjangBaris = (u, b) => jepit(0, 1, (u - b * 0.75) / 0.6);
const KODING = {
  orang: susun({ kalung: BIRU }, [
    {
      x: 1138,
      j: 12.3,
      kulit: 1,
      rambut: 'belah',
      kacamata: 1,
      pakai: 'jas',
      baju: '#23232c',
      dalam: '#f4f5fa',
    },
    { x: 768, j: 12.35, kulit: 0, rambut: 'jambul', pakai: 'kaos', baju: '#f4f5fa', pendek: 1 },
    { x: 598, j: 12.8, kulit: 2, rambut: 'ikal', pakai: 'kaos', baju: '#f4f5fa', pendek: 1, salam: 'a' },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, 9);
      if (i === 0) {
        if (u < 5.5) {
          const b = barisKode(u),
            [x, l] = KODE[b],
            [X, Y] = diLayar(LAYAR, max(-14, -116 + x + l * panjangBaris(u, b)) + 58, -222 + b * 20);
          return {
            a: { di: [X, Y], jenis: 'tunjuk', g: 92 },
            ...pinggang('b'),
            maju: jepit(-20, 8, (X - 1060) * 0.35),
            tengok: sisa(u, 2.3) < 1.6 ? -0.85 : -0.3,
            bicara: 1,
            miring: -2,
          };
        }
        return u < 8.4
          ? { ...jempol('b'), a: [70, -150, 'buka', 60], bicara: 1, mulut: 0.5, tengok: -0.6, geleng: -4 }
          : { tengok: -0.5 };
      }
      if (i === 1)
        return u > 7 && u < 8.8
          ? { ...kepal('a', t), ...kepal('b', t, 0.4), mulut: 1, tawa: 1, tengok: 0.3 }
          : {
              a: [26, -140, 'lemas', -14],
              b: [26, -140, 'lemas', -14],
              ga: [0, 5 * sin(t * 17)],
              gb: [0, 5 * sin(t * 15 + 2)],
              // Mengetik sambil menunduk, sesekali melihat ke layar
              angguk: sisa(t, 3.4) < 2.3 ? 1 : -0.2,
              tengok: sisa(t, 3.4) < 2.3 ? 0.1 : 0.9,
              miring: sisa(t, 3.4) < 2.3 ? 2 : 0,
              mulut: 0.2,
            };
      if (u > 2.6 && u < 5.4)
        return {
          a: [82, -304, 'buka', 176],
          ga: [5 * sin(t * 6), 0],
          bicara: u > 3.4,
          tengok: 0.9,
          miring: 2,
          alis: 0.9,
          maju: 10,
        };
      return u > 7
        ? { ...tepuk(t), mulut: 0.9, tengok: 0.6 }
        : { ...simak(t, i), ...pinggang('a'), tengok: 0.9, maju: 4 };
    },
  })),
  benda: [
    {
      n: 'layar',
      x: LAYAR[0],
      j: LAYAR[1],
      isi(g, n, di) {
        const u = sisa(max(0, n), 9),
          pudar = min(1, (9 - u) * 3);
        di('tajuk', 0, -247);
        KODE.forEach(([x, l, celup], b) => {
          const q = panjangBaris(u, b);
          if (q > 0) di('baris', -116 + x, -222 + b * 20, { lebar: (l * q) / 100, celup, pudar });
        });
        const b = barisKode(u);
        if (sisa(n, 0.8) < 0.5)
          di('polos', -108 + KODE[b][0] + KODE[b][1] * panjangBaris(u, b), -222 + b * 20, {
            lebar: 0.12,
            tinggi: 0.36,
          });
      },
    },
    { n: 'meja', x: 768, j: 12, isi: (g, n, di) => di('laptop', 0, -112) },
  ],
};

/* ---- Apple Foundation: menempel catatan ide satu per satu, lalu tos saat idenya ketemu ---- */
const CATATAN = [
  [4, -212, '#ffd84d'],
  [50, -218, '#7fd0ff'],
  [97, -210, '#ff9fb8'],
  [8, -164, '#9be8a8'],
  [54, -168, '#ffd84d'],
  [100, -162, '#c3b0ff'],
].map(([x, y, w]) => [x, y, warna(w)]);
const PAPAN = [905, 13.2],
  TEMPEL = 0.95;
const TOS = [684, 868],
  waktuTos = (u) => u > 6.5 && u < 8.6;
const BELAJAR = {
  orang: susun({ kalung: '#17171d' }, [
    {
      x: 1062,
      j: 12.2,
      kulit: 0,
      hijab: '#c9b6e8',
      pakai: 'jas',
      baju: '#5b4a8f',
      dalam: '#f4f5fa',
      rok: '#2b2f45',
      bawa: { n: 'bundel', di: [26, -166, 4], tangan: { b: [30, 6, -98] } },
      salam: 'a',
    },
    {
      x: 776,
      j: 12,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'kaos',
      baju: '#23232c',
      pendek: 1,
      kalung: '#ffffff',
      bawa: PONSEL('b', [34, -184, 4]),
      salam: null,
    },
    {
      x: 592,
      j: 12.4,
      kulit: 2,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#9fc3ea',
      bawa: sebelah(PAPAN_JEPIT, 'a', [-14, -158, 0]),
      salam: 'b',
    },
    { x: 1212, j: 12.7, kulit: 1, rambut: 'panjang', pakai: 'kaos', baju: '#f0b7a6', salam: 'b' },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, 10),
        tos = waktuTos(u);
      if (i === 0) {
        const k = floor(u / TEMPEL),
          q = u - k * TEMPEL;
        if (k < 6) {
          const [x, y] = CATATAN[k],
            [X, Y] = diLayar(PAPAN, x + 40, y + 6);
          // Mengambil selembar dari bundel, lalu menempelkannya
          // Ia melangkah mendekat untuk kolom yang jauh
          const maju = [-15, -4, 10][k % 3];
          return q < 0.36
            ? { a: [-12, -176, 'rapat', -80, 1], tengok: 0.1, angguk: 0.8, maju }
            : { a: { di: [X, Y], jenis: 'rapat', g: 104 }, tengok: -0.9, miring: -3, bicara: 1, maju };
        }
        return tos
          ? { ...kepal('a', t), mulut: 1, tawa: 1, tengok: -0.7 }
          : { tengok: -0.6, ...ngobrol('a', t, i) };
      }
      const tepi = { mulut: 1, tawa: 1, loncat: 10 },
        pukul = 9 * max(0, sin(t * 7.5));
      if (i === 1)
        return tos
          ? {
              ...tepi,
              a: { di: [TOS[0] + 12 + pukul, TOS[1]], jenis: 'buka', g: 172 },
              tengok: -0.9,
              maju: -9,
            }
          : {
              ...simak(t, i),
              tengok: u < 5.8 ? 0.9 : -0.6,
              ...(u > 3 && u < 5.6 ? ngobrol('a', t, i) : {}),
            };
      if (i === 2)
        return tos
          ? {
              ...tepi,
              b: { di: [TOS[0] - 12 - pukul, TOS[1]], jenis: 'buka', g: 172 },
              tengok: 0.9,
              maju: 9,
            }
          : u < 5.8
            ? {
                b: [16, -178, 'tulis', -70, 1],
                gb: [5 * sin(t * 2.1), 2.4 * sin(t * 11)],
                angguk: sisa(t, 3) < 2 ? 1 : 0,
                tengok: sisa(t, 3) < 2 ? -0.1 : 0.9,
              }
            : { tengok: 0.8 };
      return u > 5.6 && u < 8.8
        ? { ...tepuk(t), mulut: 0.9, tawa: 1, tengok: -0.7 }
        : {
            ...simak(t, i),
            a: [4, -222, 'kepal', -156, 1],
            b: [0, -166, 'rapat', -92],
            tengok: -0.85,
            geleng: -5,
          };
    },
  })),
  benda: [
    {
      n: 'papanTulis',
      x: PAPAN[0],
      j: PAPAN[1],
      isi(g, n, di) {
        const u = n > 0 ? sisa(n, 10) : 0;
        CATATAN.forEach(([x, y, celup], i) => {
          const q = jepit(0, 1, (u - i * TEMPEL - 0.72) / 0.22),
            s = q * (1 + 0.3 * sin(q * PI));
          if (q > 0)
            di('kertas', x, y, {
              lebar: s,
              tinggi: s,
              putar: ((i * 5) % 9) - 4,
              celup,
              pudar: min(1, (10 - u) * 3),
            });
        });
      },
    },
  ],
  setiap(g, n) {
    const u = n > 0 ? sisa(n, 10) : 0,
      q = antara(u, 5.9, 9.4, 0.35);
    if (q > 0) g.taruh('lampu', TOS[0], 762 - 8 * sin(n * 3), 1.1 * q, 6 * sin(n * 5) * (PI / 180));
  },
};

/* ---- LLDIKTI: berjabat tangan, dan anak magang membawa tumpukan berkas ---- */
const JABAT = [860, 1006];
const jabat = (n) => sisa(n, 8.5) < 4;
const KANTOR = {
  orang: susun({}, [
    {
      x: 752,
      j: 12.2,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'batik',
      baju: '#274b86',
      motif: '#e7c36a',
      kalung: '#c9cddd',
      salam: 'b',
    },
    {
      x: 968,
      j: 12.2,
      kulit: 0,
      hijab: '#d8b98a',
      pakai: 'batik',
      baju: '#7a3344',
      motif: '#f0c98b',
      rok: '#2b2f45',
      bawa: { n: 'map', di: [26, -160, -6], tangan: { b: [47, 10, -100] } },
      salam: 'a',
    },
    {
      x: 1148,
      j: 11.9,
      kulit: 2,
      rambut: 'belah',
      pakai: 'kemeja',
      baju: '#f4f5fa',
      celana: '#2b2d3a',
      kalung: BIRU,
      bawa: { n: 'tumpukan', di: [3, -132, 0], tangan: { a: [-56, 6, -128], b: [50, 6, -128] } },
      salam: null,
    },
    {
      x: 590,
      j: 12.7,
      kulit: 1,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#c9b184',
      celana: '#8a7448',
      bawa: sebelah(PAPAN_JEPIT, 'a', [-14, -158, 0]),
      salam: 'b',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, 8.5),
        goyang = 9 * sin(t * 8) * antara(u, 0.7, 3.3, 0.5);
      if (i === 0)
        return jabat(n)
          ? {
              b: { di: [JABAT[0] - 17, JABAT[1] + goyang], jenis: 'rapat', g: 92, pas: 1, lapis: 1 },
              tengok: 0.95,
              bicara: u > 1,
              miring: 4,
              maju: 11,
              ...(u < 3.3 ? {} : { angguk: 1.4, miring: 6 }),
            }
          : {
              ...(u < 6.4 ? dada('b') : lambai('b', t)),
              angguk: u < 5 ? 1.4 : 0,
              tengok: u < 6.4 ? 0.8 : 0,
              mulut: 0.5,
              maju: -4,
            };
      if (i === 1)
        return jabat(n)
          ? {
              a: { di: [JABAT[0] + 17, JABAT[1] + goyang], jenis: 'jabat', g: 92, pas: 1, lapis: 1 },
              tengok: -0.95,
              mulut: 0.5,
              miring: -4,
              maju: -9,
              angguk: u > 1.2 && u < 1.9 ? 1.2 : 0,
            }
          : { ...ngobrol('a', t, i), tengok: u < 6.4 ? -0.8 : 0.7, maju: 4 };
      if (i === 2) {
        // Berjalan mondar-mandir membawa tumpukan berkas, sesekali membetulkan pegangannya
        const w = sisa(n, 9),
          pergi = w < 4.5,
          jalan = sisa(w, 4.5) < 1.9,
          angkat = antara(sisa(w, 4.5), 2.6, 3.3, 0.2);
        return {
          bawa: [3, -132 - 12 * angkat - (jalan ? 3 * abs(sin(t * 8)) : 0), jalan ? 3 * sin(t * 8) : 0],
          maju: pergi ? 40 : 2,
          miring: jalan ? (pergi ? 3 : -3) : -1,
          tengok: jalan ? (pergi ? 0.9 : -0.9) : -0.5,
          mulut: 0.3,
          jongkok: 0.35 * antara(sisa(w, 4.5), 2.3, 2.8, 0.18),
          alis: angkat,
        };
      }
      return u > 4.2 && u < 7.2
        ? { ...jempol('b'), mulut: 0.7, tengok: 0.5 }
        : {
            b: [16, -178, 'tulis', -70, 1],
            gb: [5 * sin(t * 2.1), 2.4 * sin(t * 11)],
            angguk: 1,
            tengok: -0.1,
          };
    },
  })),
};

/* ---- Indosat: hasil kerja ditampilkan di layar, grafiknya naik, lalu semua bertepuk tangan ---- */
const BATANG = [0.32, 0.48, 0.42, 0.66, 0.78, 1],
  LAYAR_TIM = [905, 13.1];
const tinggiBatang = (u, i) => max(0.02, BATANG[i] * halus(jepit(0, 1, (u - 0.3 - i * 0.55) / 0.9))) * 118;
const TIM = {
  orang: susun({}, [
    {
      x: 1096,
      j: 12.2,
      kulit: 1,
      rambut: 'pendek',
      pakai: 'jas',
      baju: '#23232c',
      dalam: '#ffd84d',
      kalung: '#f6c22d',
      bawa: PONSEL('b', [38, -176, 6]),
      salam: 'a',
    },
    {
      x: 752,
      j: 12,
      kulit: 0,
      rambut: 'panjang',
      pakai: 'jas',
      baju: '#e8b23a',
      dalam: '#ffffff',
      rok: '#2b2f45',
      kalung: '#d9262c',
    },
    {
      x: 588,
      j: 12.6,
      kulit: 2,
      rambut: 'cepak',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#f4f5fa',
      kalung: '#f6c22d',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, 9.5),
        senang = u > 5 && u < 8.6;
      if (i === 0) {
        if (u < 5) {
          const b = min(5, max(0, floor((u - 0.3) / 0.55))),
            [X, Y] = diLayar(LAYAR_TIM, max(20, -98 + b * 39) + 76, -100 - tinggiBatang(u, b));
          return {
            a: { di: [X, Y], jenis: 'tunjuk', g: 96 },
            // Berjalan mengikuti batang yang sedang ditunjuk
            maju: jepit(-26, 8, (X - 1010) * 0.4),
            tengok: sisa(u, 1.8) < 1.1 ? -0.9 : -0.2,
            bicara: 1,
            miring: -2,
          };
        }
        return senang
          ? { ...kepal('a', t), mulut: 1, tawa: 1, loncat: u < 7 ? 14 : 0, tengok: -0.3 }
          : { tengok: -0.6 };
      }
      if (senang)
        return { ...tepuk(t, i), loncat: i === 1 && u < 7 ? 10 : 0, mulut: 0.9, tawa: 1, tengok: 0.7 };
      return i === 1
        ? { ...simak(t, i), ...pinggang('a'), tengok: u > 3.4 ? -0.8 : 0.9, bicara: u > 3.4 }
        : {
            ...simak(t, i),
            a: [4, -222, 'kepal', -156, 1],
            b: [-2, -164, 'rapat', -92],
            tengok: 0.9,
            geleng: 5,
          };
    },
  })),
  benda: [
    {
      n: 'layar',
      x: LAYAR_TIM[0],
      j: LAYAR_TIM[1],
      isi(g, n, di) {
        const u = n > 0 ? sisa(n, 9.5) : 0,
          pudar = min(1, (9.5 - u) * 3);
        BATANG.forEach((_, i) => {
          const t = tinggiBatang(u, i);
          di('polos', -98 + i * 39, -96 - t / 2, {
            lebar: 0.62,
            tinggi: t / 40,
            celup: i === 5 ? [0.965, 0.76, 0.18] : [0.94, 0.42, 0.14],
            pudar,
          });
        });
        const q = antara(u, 4.1, 9.3, 0.4);
        if (q > 0) di('panah', -10, -204, { lebar: 0.9, tinggi: 0.9, pudar: q });
      },
    },
  ],
};

/* ---- Mustika: merah putih, ayam broiler, lalu berfoto bersama ---- */
const SIKLUS_REKAN = 11,
  CEKREK = [7.4, 8.9];
const REKAN = {
  orang: susun({ pakai: 'seragam', baju: '#3a4058', celana: '#eddcbd' }, [
    { x: 640, j: 12.7, kulit: 2, rambut: 'ikal', bawa: TIANG('merahPutih', 190), salam: 'b' },
    {
      x: 814,
      j: 12.1,
      kulit: 0,
      hijab: '#e79ba0',
      /* Ayamnya didekap: satu tangan di bawah dada, satu lagi di bawah ekor */
      bawa: {
        di: [2, -152, 0],
        tangan: { a: [-42, 30, -112], b: [42, 27, -112] },
        gambar(g, p, t) {
          const [X, Y, r] = p.bawaan(),
            q = sisa(t, 5.2);
          gambarAyam(g, X, Y, p.s * 0.8, 1, {
            condong: r * (PI / 180) - 0.06,
            leher: (q < 1.4 ? 0.34 : q < 2.6 ? -0.16 : 0.08) + 0.04 * sin(t * 3),
            maju: 2 * sin(t * 6),
            kepak: q > 3.4 && q < 4 ? 0.35 + 0.35 * sin(t * 26) : 0,
            kedip: sisa(t, 2.7) < 0.12,
          });
        },
      },
      salam: null,
    },
    { x: 978, j: 12.5, kulit: 1, rambut: 'cepak', kacamata: 1 },
    {
      x: 1162,
      j: 12,
      kulit: 1,
      rambut: 'jambul',
      bawa: { n: 'hape', di: [34, -170, 0], tangan: { b: [0, 37, 180, 'hape'] } },
      salam: 'a',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, SIKLUS_REKAN),
        foto = u > 6.2 && u < 10,
        tawa = CEKREK.some((c) => u > c - 0.7 && u < c + 0.5);
      if (foto) {
        const gaya = {
          tengok: i === 3 ? 0.4 : 0.85,
          mulut: 0.7,
          tawa,
          alis: tawa ? 1 : 0,
          maju: [16, 10, 4, -12][i],
        };
        if (i === 0) return { ...gaya, ...damai('b', 70, -204), geleng: 4 };
        if (i === 1) return { ...gaya, bawa: [2, -156, -4], miring: 2, geleng: 4 };
        if (i === 2) return { ...gaya, ...jempol('a'), ...pinggang('b'), miring: 2 };
        return { ...gaya, bawa: [108, -262, 10], ...damai('a', 72, -206), miring: 2, geleng: -4 };
      }
      if (i === 0)
        return u < 3.4
          ? { ...kepal('b', t), bawa: [-100, -214 - 5 * sin(t * 9), 4 * sin(t * 4.5)], mulut: 1, tawa: 1 }
          : { ...lambai('b', t), mulut: 0.5, tengok: 0.5 };
      if (i === 1)
        return u < 3
          ? { bawa: [4, -158 - 3 * sin(t * 3), 4], tengok: 0.3, mulut: 0.8, bicara: 1 }
          : { angguk: 1, tengok: 0.3, geleng: 6, mulut: 0.3, bicara: sisa(u, 2.4) < 1.2 };
      if (i === 2)
        return u < 3
          ? { ...tepuk(t), mulut: 0.9, tengok: -0.7 }
          : {
              a: [92, -176, 'buka', 82],
              ga: [4 * sin(t * 5), 0],
              ...pinggang('b'),
              tengok: -0.9,
              bicara: 1,
              miring: -2,
              maju: 8,
            };
      return u < 3.4
        ? { ...lambai('a', t), mulut: 0.6 }
        : { ...simak(t, i), angguk: 0.8, tengok: 0.3, ...pinggang('a') };
    },
  })),
  hewan: [
    { x0: 610, x1: 900, x: 690, j: 11.15, awal: 0, s: 0.76 },
    { x0: 860, x1: 1190, x: 1080, j: 11.4, awal: 1, s: 0.76 },
    { x0: 700, x1: 1120, x: 905, j: 10.95, awal: 2, s: 0.7 },
  ].map((o) => () => Ayam(o, besar, lantai)),
  setiap(g, n) {
    const u = sisa(n, SIKLUS_REKAN);
    for (const c of CEKREK) if (n > 0 && u > c && u < c + 0.4) g.kilat(3, 1 - (u - c) / 0.4);
  },
};

/* ---- Freelance: kontraktor dengan denahnya, dan websitenya yang sudah jadi di tablet ---- */
const SIKLUS_KLIEN = 9.5;
const LEMBAR = (n, lebar) => ({
  n,
  di: [0, -160, 0],
  tangan: { a: [-lebar, 16, -100], b: [lebar, 16, -100] },
});
const KLIEN = {
  orang: susun({}, [
    {
      x: 682,
      j: 12.5,
      kulit: 2,
      rambut: 'cepak',
      helm: '#f6c22d',
      pakai: 'rompi',
      baju: '#26346b',
      bawa: LEMBAR('denah', 71),
      salam: 'b',
    },
    {
      x: 1132,
      j: 12.2,
      kulit: 1,
      hijab: '#26346b',
      helm: '#f4f5fa',
      pakai: 'rompi',
      baju: '#dfe6fb',
      rok: '#2b2f45',
      bawa: { n: 'gulungan', di: [74, -160, 12], tangan: { b: [0, 6, -86, 'kepal'] } },
      salam: 'a',
    },
    {
      x: 906,
      j: 12.1,
      kulit: 1,
      rambut: 'belah',
      kacamata: 1,
      pakai: 'kemeja',
      baju: '#dfe6fb',
      celana: '#2f3140',
      bawa: LEMBAR('tablet', 71),
      salam: 'a',
    },
  ]).map((o) => ({
    ...o,
    gerak: (t, n, i) => {
      const u = sisa(n, SIKLUS_KLIEN);
      if (u > 7.2)
        return i === 1
          ? { ...jempol('a'), mulut: 1, tawa: 1, tengok: -0.7, loncat: 8 }
          : { ...kepal(i ? 'a' : 'b', t, i), mulut: 1, tawa: 1, loncat: 14, tengok: i ? -0.4 : 0.6 };
      const jelas = u < 3.6; // kontraktor menjelaskan denah, lalu programmernya menunjukkan website
      if (i === 0)
        return jelas
          ? {
              b: [44 + 10 * sin(t * 1.7), -176 + 8 * sin(t * 2.6), 'tunjuk', -84, 1],
              bawa: [-6, -160, -3],
              bicara: 1,
              tengok: sisa(u, 2) < 1.2 ? 0.9 : 0.1,
              miring: 2,
              maju: 18,
            }
          : { ...simak(t, i), bawa: [0, -154, 0], tengok: 0.9, maju: 12 };
      if (i === 2)
        return jelas
          ? { ...simak(t, i), tengok: -0.9, maju: -8, miring: -2 }
          : {
              a: [44, -172, 'tunjuk', -84, 1],
              ga: [13 * sin(t * 4.2), 0],
              bawa: [4, -160, 3],
              bicara: 1,
              tengok: sisa(t, 3) < 1.8 ? 0 : -0.7,
              angguk: 0.5,
            };
      return { ...simak(t, i), ...pinggang('a'), tengok: -0.9, maju: -10 };
    },
  })),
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
