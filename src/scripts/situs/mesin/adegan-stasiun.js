/* Adegan perjalanan: kereta datang dari tikungan, mengerem, lalu berhenti di peron.
   Latar tiap stasiun, bagian yang berdiri di depan kereta, dan kereta itu sendiri adalah lapisan terpisah.
   Keretanya disimpan sebagai deretan gambar, dan bayangannya lapisan sendiri. Di antara dua gambar,
   letak lokomotif dan tiap gerbong di rel dihitung (lihat diRel di mesin.js), jadi geraknya halus di 60 maupun 120 Hz.
   Semua posisi memakai satuan titik gambar latar: 2560 x 1280. */
import { LANGIT } from '../../../lib/suasana.ts';
import GERAK from './gerak.json';
import { Mesin } from './mesin.js';
import { diam } from './tenang.js';
import { HANGAT, SOROT, TIANG_LAMPU, gambarLampu, letakSorot } from './lampu.js';
import { ROMBONGAN, Rombongan, gambarRombongan } from './orang.js';

const { jepit, warna, campur, halus, muat } = Mesin;
const L = 2560,
  T = 1280,
  PUTIH = [1, 1, 1],
  TEDUH = [0.07, 0.05, 0.14],
  BATAS = [0, 0.3, 0.565];

/* Suasana tiap latar: warna langit (dari lib/suasana), warna awan, dan cahaya yang jatuh ke kereta serta orang-orangnya.
   Di suasana senja dan malam orang-orangnya disorot lampu di bawah papan, jadi warnanya terang dan hangat. */
const S = (langit, awan, tebal, deret, celup, lampu, orang, ekstra) => ({
  langit: langit.map(warna),
  awan: warna(awan),
  tebal,
  deret,
  celup: warna(celup),
  lampu,
  orang: warna(orang),
  ...ekstra,
});
const SUASANA = {
  pagi: S(LANGIT.pagi, '#fff4e6', 0.95, 'siang', '#fff3e2', 0.35, '#fff2e2'),
  siang: S(LANGIT.siang, '#ffffff', 1, 'siang', '#ffffff', 0.25, '#ffffff'),
  sore: S(LANGIT.sore, '#ffe6c8', 0.95, 'siang', '#ffe9cb', 0.45, '#ffe8d0'),
  cerah: S(LANGIT.cerah, '#ffffff', 1, 'siang', '#fffaf0', 0.25, '#fffcf6'),
  emas: S(LANGIT.emas, '#ffe0c0', 0.95, 'siang', '#ffe3c0', 0.5, '#ffdfc0'),
  senja: S(LANGIT.senja, '#ffc0b0', 0.8, 'senja', '#ffffff', 1, '#ffeeda', { sorot: 0.8 }),
  malam: S(LANGIT.malam, '#6f78b8', 0.5, 'senja', '#9fb2ec', 1.05, '#fff0da', { bintang: 1, sorot: 1 }),
};

const BAYANG = { pagi: 'sore', emas: 'sore', cerah: 'siang', malam: 'senja' }; // arah mataharinya hampir sama, bayangannya dipakai bersama

export const AdeganStasiun = function (kartu, kanvas, daftar, papan, lapor) {
  const hp = matchMedia('(max-width:719.98px)');
  let mesin = Mesin.buat(kanvas);
  if (!mesin) {
    const baru = kanvas.cloneNode();
    kanvas.replaceWith(baru);
    kanvas = baru;
    mesin = Mesin.cadangan(kanvas);
  }
  const penjaga = Mesin.Penjaga(() => ukur());

  let w = 0,
    h = 0,
    pw = 0,
    ph = 0,
    paket = '',
    gerak = null,
    awan = null;
  let kini = null,
    lama = null,
    tujuan = -1,
    tahap = 'diam',
    jam = 0,
    angin = 0,
    dekat = 0,
    geser = 0,
    seret = null,
    muncul = 0;
  let terlihat = false,
    ditahan = true,
    ditinggal = false,
    pergi = 0,
    ulang = false,
    jalan = 0,
    t0 = 0,
    siapkan = null;
  const deret = {},
    latar = {},
    tulisan = {},
    rombongan = {},
    asap = Array.from({ length: 22 }, () => ({ umur: 9 }));
  let giliran = 0,
    tunggu = 0,
    lampu = null;
  const bintang = Array.from({ length: 46 }, (_, i) => {
    const r = (n) => {
      const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5;
      return x - Math.floor(x);
    };
    return [r(1) * L, r(2) * r(2) * 560, 2.2 + r(3) * 2.6, r(4) * 6];
  });

  /* ---- Gambar ---- */
  const alamat = (n) => '/img/perjalanan/' + n + paket + '.webp';
  async function tekstur(url) {
    const m = mesin,
      t = await m.tekstur(await muat(url), 0);
    if (m !== mesin) throw 0;
    return t;
  }
  function pakaiDeret(n) {
    return (
      deret[n] ||
      (deret[n] = Promise.all(gerak.deret[n].lembar.map((_, i) => tekstur(alamat(n + '-' + i)))).then(
        (t) => (deret[n].t = t),
      ))
    );
  }
  /* Hanya empat latar yang disimpan di memori, yang paling lama tidak dipakai dibuang */
  function pakaiLatar(i) {
    const n = daftar[i].suasana;
    let x = latar[n];
    if (!x)
      x = latar[n] = {
        janji: Promise.all(
          [alamat(n), alamat(n + '-depan'), '/img/perjalanan/bayang-' + (BAYANG[n] || n) + '.webp'].map(
            tekstur,
          ),
        ).then((t) => {
          x.t = t;
          return x;
        }),
      };
    x.pakai = performance.now();
    return x.janji;
  }
  function rapikan() {
    const n = kini && daftar[kini.i].suasana,
      sisa = Object.keys(latar)
        .filter(
          (q) =>
            latar[q].t && q !== n && !(kini && kini.latar === latar[q]) && !(lama && lama.latar === latar[q]),
        )
        .sort((a, b) => latar[a].pakai - latar[b].pakai);
    while (sisa.length > 3) {
      const q = sisa.shift();
      latar[q].t.forEach(mesin.buang);
      delete latar[q];
    }
  }
  async function pakaiTulisan(i) {
    if (!tulisan[i]) tulisan[i] = Promise.resolve(papan(i)).then((k) => mesin.tekstur(k, 0));
    return tulisan[i];
  }
  /* Orang-orangnya digambar seukuran layar. Kalau gambarnya gagal dibuat, stasiunnya tetap jalan tanpa mereka. */
  async function pakaiOrang(i) {
    const { orang: nama, logo } = daftar[i],
      n = nama + logo;
    if (!ROMBONGAN[nama]) return null;
    kamera();
    const perlu = Math.max(0.4, k * Math.min(3, devicePixelRatio || 1) * 1.05);
    if (!rombongan[n] || rombongan[n].skala < perlu * 0.75) {
      const m = mesin,
        batas = Math.min(4096, m.maks || 4096);
      rombongan[n] = {
        skala: perlu,
        // Kalau memorinya tidak cukup untuk gambar tajam, dicoba sekali lagi dengan ukuran lebih kecil
        janji: gambarRombongan(nama, perlu, batas, logo)
          .catch(() => gambarRombongan(nama, Math.min(perlu, 0.7), 1400, logo))
          .then(async ({ kanvas: g, petak }) => ({ t: m.gpu ? await m.tekstur(g, 0) : g, petak }))
          .catch(() => null),
      };
    }
    const g = await rombongan[n].janji;
    return g && Rombongan(nama, g.t, g.petak);
  }
  const pakaiLampu = (i) =>
    SUASANA[daftar[i].suasana].sorot && (lampu ??= Promise.resolve(mesin.tekstur(gambarLampu(), 0)));
  const siapkanStasiun = async (i) => {
    const [x, , t, orang, sorot] = await Promise.all([
      pakaiLatar(i),
      pakaiDeret(SUASANA[daftar[i].suasana].deret),
      pakaiTulisan(i),
      pakaiOrang(i),
      pakaiLampu(i),
    ]);
    return {
      i,
      latar: x,
      papan: t,
      orang,
      sorot,
      suasana: SUASANA[daftar[i].suasana],
      s: -200,
      pudar: 1,
      lihat: 0,
    };
  };

  function pakai2D() {
    const baru = kanvas.cloneNode();
    kanvas.replaceWith(baru);
    pengamat.disconnect();
    kanvas = baru;
    mesin = Mesin.cadangan(kanvas);
    lupakan();
    amati();
    ukur();
    muatAwan();
    mulai(tujuan, true);
  }
  function lupakan() {
    for (const o of [deret, latar, tulisan, rombongan]) Object.keys(o).forEach((n) => delete o[n]);
    awan = kini = lama = lampu = null;
    tahap = 'diam';
  }

  /* ---- Kereta di rel ---- */
  const layar = (x, y, z) => {
    const r = gerak.ruang,
      [ax, ay] = r.arah,
      dx = x - r.mata[0],
      dy = y - r.mata[1],
      j = dx * ax + dy * ay;
    return [
      L / 2 + ((dx * ay - dy * ax) / j) * r.f - r.geser[0],
      T / 2 - ((z - r.mata[2]) / j) * r.f + r.geser[1],
      j,
    ];
  };
  const pose = (s) => {
    const R = gerak.ruang.R,
      a = s / R;
    return [R * Math.sin(a), R - R * Math.cos(a), Math.cos(a), Math.sin(a)];
  };
  const titik = (s, x, y, z) => {
    const [X, Y, c, d] = pose(s);
    return layar(X + x * c - y * d, Y + x * d + y * c, z);
  }; // x ke depan, y ke kiri kereta
  /* Kedudukan s (meter, 0 = berhenti): dua gambar terdekat, dan letak lampu serta cerobong di layar */
  function letak(s) {
    const J = gerak.s,
      r = gerak.ruang;
    if (s < JAUH || s >= J[J.length - 1]) return null;
    let i = 0;
    while (J[i + 1] <= s) i++;
    const p = (n) => titik(s, ...r[n]);
    return {
      s,
      i,
      f: jepit(0, 1, (s - J[i]) / (J[i + 1] - J[i])),
      l: (2.9 * r.f) / p('lampu')[2],
      asap: p('asap'),
      lampu: p('lampu'),
      l1: p('l1'),
      l2: p('l2'),
    };
  }
  /* Batas kereta di layar */
  function kotakKereta(s) {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const [x, x0, y0, z0, x1, y1, z1] of gerak.ruang.kotak)
      for (const i of [x0 - 0.2, x1 + 0.2])
        for (const j of [y0 - 0.1, y1 + 0.1])
          for (const m of [z0 - 0.05, z1 + 0.12]) {
            const q = titik(s + x, i, j, m);
            if (q[2] > 0.8) {
              a = Math.min(a, q[0]);
              c = Math.max(c, q[0]);
              b = Math.min(b, q[1]);
              d = Math.max(d, q[1]);
            }
          }
    return [Math.max(0, a), Math.max(0, b), Math.min(L, c), Math.min(T, d)];
  }

  /* ---- Menggambar ---- */
  let k = 1,
    X0 = 0,
    Y0 = 0;
  const X = (x) => (x - X0) * k + geser,
    Y = (y) => (y - Y0) * k;
  function lapisan(t, kotak, o) {
    mesin.gambar(t, X(kotak[0]), Y(kotak[1]), kotak[2] * k, kotak[3] * k, o);
  }
  function kamera() {
    const zum = 1.045 - 0.03 * halus(dekat);
    if (hp.matches || w / h < 1.5) {
      k = Math.max(h / T, w / L) * zum;
      X0 = jepit(0, L - w / k, 1150 - w / k / 2);
      Y0 = (T - h / k) * 0.7;
    } else {
      k = Math.max(w / L, h / T) * zum;
      X0 = (L - w / k) * 0.5;
      Y0 = (T - h / k) * 0.72;
    }
  }
  /* Untuk kanvas 2D: titik layar -> titik di gambar ke-i (hitungan yang sama dengan di GPU) */
  function pencari(gambar, pos, tanah) {
    const r = gerak.ruang,
      [ax, ay] = r.arah,
      [mx, my, mz] = r.mata;
    return (i, x, y) => {
      const e = ((x - geser) / k + X0 - L / 2 + r.geser[0]) / r.f,
        dx = ax + ay * e,
        dy = ay - ax * e,
        dz = -(y / k + Y0 - T / 2 - r.geser[1]) / r.f;
      let t = 0,
        nilai = 1e9;
      if (tanah) {
        if (dz > -0.002) return null;
        t = (-0.32 - mz) / dz;
      } else
        for (let v = 0; v < 4; v++) {
          const [px, py, c, s] = pos.slice(v * 4, v * 4 + 4),
            b = r.kotak[v],
            ox = mx - px,
            oy = my - py;
          let dekat = -1e9,
            jauh = 1e9;
          [
            [ox * c + oy * s, dx * c + dy * s],
            [oy * c - ox * s, dy * c - dx * s],
            [mz, dz],
          ].forEach(([O, D], n) => {
            const a = (b[1 + n] - O) / D,
              z = (b[4 + n] - O) / D;
            dekat = Math.max(dekat, Math.min(a, z));
            jauh = Math.min(jauh, Math.max(a, z));
          });
          const n = dekat > jauh ? 1e4 + (dekat - jauh) * 100 : dekat;
          if (dekat > 0 && n < nilai) {
            nilai = n;
            t = dekat;
          }
        }
      if (t <= 0) return null;
      const g = gambar[i],
        [c, s] = g.putar,
        qx = mx + dx * t,
        qy = my + dy * t - r.R,
        q = layar(qx * c - qy * s, qx * s + qy * c + r.R, mz + dz * t);
      return [(q[0] - g.ruang[0]) * g.ruang[2] * g.petak[2], (q[1] - g.ruang[1]) * g.ruang[3] * g.petak[3]];
    };
  }
  function gambarStasiun(d, t) {
    const u = d.suasana,
      p = d.pudar;
    if (p <= 0) return;
    const G = gerak,
      batas = BATAS.map((b) => Y(b * T) / h);
    if (p >= 1) mesin.langit(w, h, u.langit, batas, PUTIH);
    else mesin.langit(w, h, u.langit, batas, PUTIH, p);
    if (u.bintang)
      for (const b of bintang)
        mesin.bola(
          X(b[0]),
          Y(b[1]),
          b[2] * 2.4 * Math.max(k, 0.3),
          [0.86, 0.9, 1],
          p * (0.5 + 0.4 * Math.sin(t * 1.4 + b[3])),
          0,
        );
    if (awan) {
      const lebar = 2900 * k,
        tinggi = 800 * k;
      mesin.gambar(awan, 0, Y(0) - 40 * k, w, tinggi, {
        celup: u.awan,
        pudar: p * u.tebal * muncul,
        petak: [(X0 * k * 0.6 + angin * k * 9) / lebar, w / lebar],
      });
    }
    lapisan(d.latar.t[0], [0, 0, L, T], { pudar: p });
    const q = letak(d.s);
    if (q) {
      const R = G.ruang,
        pandang = [X0, Y0, geser, k],
        pos = R.kotak.flatMap((v) => pose(d.s + v[0])),
        campuran = halus(jepit(0, 1, (q.f - 0.15) / 0.7)),
        muka = p * jepit(0, 1, d.lihat * 2.5);
      const pasang = (D, tk) =>
        [q.i, q.i + 1].map((n) => {
          const [lb, u0, v0, uw, vh, x, y, gw, gh] = D.gambar[n],
            a = (G.s[n] - d.s) / R.R;
          return {
            t: tk[lb],
            ruang: [x, y, 1 / gw, 1 / gh],
            petak: [u0 / D.bagi, v0 / D.bagi, uw / D.bagi, vh / D.bagi],
            putar: [Math.cos(a), Math.sin(a)],
            lembar: D.lembar[lb].map((v) => D.bagi / v),
          };
        });
      const tempel = (kt, o) =>
        mesin.diRel(X(kt[0]), Y(kt[1]), (kt[2] - kt[0]) * k, (kt[3] - kt[1]) * k, {
          ruang: R,
          pandang,
          pos,
          campuran,
          ...o,
          cari: mesin.gpu ? null : pencari(o.gambar, pos, o.tanah),
        });
      const by = [q.i, q.i + 1].map((n) => G.bayang.gambar[n].slice(5));
      tempel(
        [
          Math.min(by[0][0], by[1][0]) - 24,
          Math.min(by[0][1], by[1][1]) - 24,
          Math.max(by[0][0] + by[0][2], by[1][0] + by[1][2]) + 24,
          Math.max(by[0][1] + by[0][3], by[1][1] + by[1][3]) + 24,
        ],
        { gambar: pasang({ ...G.bayang, bagi: 1 }, [d.latar.t[2]]), pudar: muka, tanah: true },
      );
      if (u.lampu > 0.9)
        for (let i = 1; i < 6; i++) {
          const c = titik(d.s, 8 + i * 2.1, 0, -0.1);
          if (c[2] > 2)
            mesin.bola(
              X(c[0]),
              Y(c[1]),
              q.l * k * (0.5 + i * 0.12),
              [1, 0.86, 0.6],
              0.13 * muka * (1 - i / 7),
              0,
              q.l * k * (0.1 + i * 0.03),
            );
        } // sorot lampu di atas rel
      tempel(kotakKereta(d.s), {
        gambar: pasang({ ...G.deret[u.deret], bagi: paket ? 2 : 1 }, deret[u.deret].t),
        celup: u.celup,
        pudar: muka,
      });
      if (d === kini || d === lama)
        for (const a of asap)
          if (a.umur < 2.6 && a.d === d) {
            const g = a.umur / 2.6;
            mesin.bola(
              X(a.x),
              Y(a.y),
              a.r * (0.6 + g * 3.4) * k,
              u.lampu > 0.9 ? [0.34, 0.33, 0.46] : [0.56, 0.55, 0.6],
              p * a.u * 0.2 * (1 - g) * Math.min(1, a.umur * 6),
              1,
            );
          }
      const r = q.l * k,
        c = [1, 0.93, 0.76],
        kuat = u.lampu * muka;
      mesin.bola(X(q.lampu[0]), Y(q.lampu[1]), r * 0.4, c, 0.6 * kuat, 0);
      mesin.bola(X(q.lampu[0]), Y(q.lampu[1]), Math.max(r * 1.1, 26 * k), c, 0.3 * kuat * kuat, 0);
      for (const n of ['l1', 'l2']) mesin.bola(X(q[n][0]), Y(q[n][1]), r * 0.42, c, 0.6 * kuat, 0);
    }
    lapisan(d.latar.t[1], G.depan, { pudar: p });
    lapisan(d.papan, G.papan, {
      pudar: p,
      celup: u.lampu > 0.9 ? [0.93, 0.92, 1] : campur(PUTIH, u.celup, 0.5),
    });
    if (d.sorot) sorotan(d, p);
    if (d.orang) d.orang.gambar(mesin, { k, X0, Y0, geser }, { celup: u.orang, pudar: p, teduh: TEDUH });
  }
  /* Tiga lampu di bawah papan, genangan cahayanya di lantai peron, dan pendar di tiang lampunya */
  function sorotan(d, p) {
    const terang = d.suasana.sorot * p,
      [, y, , t] = gerak.papan;
    for (const [x, y, r] of TIANG_LAMPU) mesin.bola(X(x), Y(y), r * k, HANGAT, 0.42 * terang, 0);
    mesin.bola(X(893), Y(1150), 520 * k, HANGAT, 0.42 * terang, 0, 104 * k);
    for (const x of SOROT) {
      mesin.bola(X(x), Y(1156), 190 * k, HANGAT, 0.26 * terang, 0, 46 * k);
      lapisan(d.sorot, letakSorot(x, y + t), { pudar: terang });
    }
  }
  function gambar(t) {
    if (!w || !kini) return;
    kamera();
    mesin.mulai(w, h);
    if (lama) gambarStasiun(lama, t);
    gambarStasiun(kini, t);
    if (kanvas.style.opacity !== '1') kanvas.style.opacity = 1;
  }

  /* ---- Gerak ---- */
  /* Dari jauh dengan laju tetap, lalu mengerem halus sampai berhenti tepat di tanda (kurva pangkat lima) */
  const TIBA = 6.8,
    JAUH = -128,
    LAJU0 = 34;
  const c3 = (20 * -JAUH - 12 * LAJU0 * TIBA) / (2 * TIBA ** 3),
    c4 = (-30 * -JAUH + 16 * LAJU0 * TIBA) / (2 * TIBA ** 4),
    c5 = (12 * -JAUH - 6 * LAJU0 * TIBA) / (2 * TIBA ** 5);
  const tiba = (t) => (t >= TIBA ? 0 : JAUH + LAJU0 * t + c3 * t ** 3 + c4 * t ** 4 + c5 * t ** 5);
  const BERANGKAT = 2.1,
    GANTI = 0.8,
    SABAR = 1.4,
    PERGI = 2500;

  async function mulai(i, langsung) {
    const tanda = (siapkan = {});
    let d;
    try {
      d = await siapkanStasiun(i);
    } catch (e) {
      if (siapkan === tanda && mesin.gpu) {
        console.warn('Adegan perjalanan memakai kanvas 2D');
        pakai2D();
      }
      return;
    }
    if (siapkan !== tanda) return;
    d.tunggu =
      kini && kini.s === 0 && !diam && !langsung
        ? Math.max(0, BERANGKAT - GANTI - (tahap === 'berangkat' ? jam : 0))
        : 0;
    siapkan = { d };
    nyala();
    for (const n of [i + 1, i - 1]) if (daftar[n]) pakaiLatar(n).catch(() => {});
  }
  function ke(i) {
    if (i === tujuan && (kini || siapkan)) return;
    tujuan = i;
    if (!gerak || !w) return;
    if (kini && kini.s === 0 && tahap === 'diam' && !diam) {
      tahap = 'berangkat';
      jam = 0;
    }
    mulai(i);
    nyala();
  }
  function gantikan(d) {
    siapkan = null;
    lama = kini;
    if (lama) lama.jalan = tahap === 'berangkat' ? jam : lama.s < 0 ? -1 : -2;
    kini = d;
    d.pudar = lama ? 0 : 1;
    d.jam = d.sabar = 0;
    tahap = 'tiba';
    jam = 0;
    ulang = false;
    if (diam) {
      d.s = 0;
      d.pudar = d.lihat = 1;
      if (d.orang) d.orang.diamkan();
      lama = null;
      tahap = 'diam';
      dekat = 1;
    }
  }

  function langkah(ms) {
    jalan = 0;
    if (!terlihat || !w) return;
    const beda = ms - t0,
      dt = Math.min(0.05, beda / 1000),
      t = ms / 1000;
    if (tahap === 'diam' && !siapkan && !seret && !geser && !lama && beda < (kini?.orang ? 12 : 30)) {
      nyala(true);
      return;
    } // saat berhenti cukup 60 gambar per detik, atau 30 kalau peronnya kosong
    t0 = ms;
    angin += dt;
    muncul = Math.min(1, muncul + dt * 2);
    jam += dt;
    let sibuk = tahap !== 'diam' || !!lama;
    if (tahap === 'berangkat' && kini) {
      const q = jam / BERANGKAT;
      kini.s = 8.4 * q * q * q + 0.0001;
      dekat = 1;
    }
    if (siapkan && siapkan.d && (siapkan.d.tunggu -= dt) <= 0) gantikan(siapkan.d);
    if (tahap === 'tiba' && kini) {
      kini.pudar = lama ? halus(jepit(0, 1, jam / GANTI)) : 1;
      // Kalau adegannya cuma terlihat sebagian, keretanya tetap datang setelah ditunggu sebentar
      if (!ditinggal) kini.sabar += dt;
      const tunda = ditinggal || (ditahan && !kini.jam && kini.sabar < SABAR);
      kini.jam = tunda ? 0 : kini.jam + dt;
      const q = Math.max(0, kini.jam - (lama ? 0.25 : 0));
      kini.s = tiba(q);
      if (!tunda) kini.lihat += dt;
      dekat = halus(jepit(0, 1, q / TIBA));
      if (lama) {
        if (lama.jalan >= 0) {
          lama.jalan += dt;
          lama.s = Math.min(8.5, 8.4 * (lama.jalan / BERANGKAT) ** 3);
        }
        if (kini.pudar >= 1) lama = null;
      }
      if (kini.s === 0) {
        tahap = 'diam';
        rapikan();
        if (lapor.tiba && !ulang) lapor.tiba(kini.i);
      }
    }
    if (!diam && tahap !== 'periksa') {
      if (kini?.orang)
        kini.orang.langkah(
          dt,
          tahap === 'berangkat' ? 'berpisah' : tahap === 'diam' ? 'bertemu' : 'menunggu',
        );
      if (lama?.orang) lama.orang.langkah(dt, 'berpisah');
    }
    if (!seret && geser) {
      geser *= Math.exp(-dt * 9);
      if (Math.abs(geser) < 0.2) geser = 0;
    }
    if (!diam && kini) {
      const q = letak(kini.s);
      tunggu -= dt * (tahap === 'diam' ? 0.5 : 1);
      if (q && tunggu <= 0) {
        tunggu = 0.12;
        Object.assign(asap[giliran++ % asap.length], {
          umur: 0,
          x: q.asap[0],
          y: q.asap[1],
          r: q.l * (0.1 + Math.random() * 0.05),
          vx: 10 + Math.random() * 16,
          vy: q.l * (0.24 + Math.random() * 0.1),
          u: tahap === 'diam' ? 0.55 : 1,
          d: kini,
        });
      }
      for (const a of asap)
        if (a.umur < 2.6) {
          a.umur += dt;
          a.x += a.vx * dt;
          a.y -= a.vy * dt * (1 - a.umur * 0.25);
        }
    }
    gambar(t);
    if (sibuk) penjaga.catat(beda);
    if (!diam || sibuk || seret || geser || muncul < 1) nyala(true);
  }
  function nyala(lanjut) {
    if (jalan || !terlihat) return;
    if (!lanjut) t0 = performance.now() - 16;
    jalan = requestAnimationFrame(langkah);
  }

  function ukur() {
    w = kartu.clientWidth;
    h = kartu.clientHeight;
    if (!w || !h) return;
    const d = Math.min(3, devicePixelRatio || 1),
      pas = (asli, hitung) => Math.round((Math.abs(asli - hitung) < 2 ? asli : hitung) * penjaga.skala),
      a = pas(pw, w * d),
      b = pas(ph, h * d);
    if (kanvas.width !== a || kanvas.height !== b) {
      kanvas.width = a;
      kanvas.height = b;
    }
    if (gerak && kini) gambar(performance.now() / 1000);
    nyala();
  }

  /* ---- Digeser dengan jari atau tetikus untuk pindah stasiun ---- */
  kartu.addEventListener('pointerdown', (e) => {
    if (!e.button && e.isPrimary) seret = { x: e.clientX, t: e.timeStamp, jalan: false };
  });
  kartu.addEventListener('pointermove', (e) => {
    const s = seret;
    if (!s || !e.isPrimary) return;
    const d = e.clientX - s.x;
    if (!s.jalan) {
      if (Math.abs(d) < 7) return;
      s.jalan = true;
      kartu.setPointerCapture(e.pointerId);
      kartu.classList.add('tarik');
    }
    const ujung = (d > 0 && tujuan === 0) || (d < 0 && tujuan === daftar.length - 1);
    geser = Math.sign(d) * Math.min(k * 28, Math.abs(d) * (ujung ? 0.05 : 0.16));
    nyala();
  });
  const lepas = (e) => {
    const s = seret;
    seret = null;
    if (!s || !s.jalan) return;
    kartu.classList.remove('tarik');
    nyala();
    const d = e.clientX - s.x;
    if (e.type === 'pointercancel' || Math.abs(d) < 40) return;
    const n = jepit(0, daftar.length - 1, tujuan + (d < 0 ? 1 : -1));
    if (n !== tujuan) lapor.pindah(n);
  };
  kartu.addEventListener('pointerup', lepas);
  kartu.addEventListener('pointercancel', lepas);

  new IntersectionObserver(
    (e) => {
      terlihat = e[e.length - 1].isIntersecting;
      penjaga.ulang();
      if (terlihat) nyala();
    },
    { rootMargin: '60px' },
  ).observe(kartu);
  /* Setiap kereta menunggu sampai adegannya benar-benar terlihat, supaya kedatangannya tidak terlewat.
     Kalau adegannya ditinggal sebelum kereta berhenti, kedatangannya diulang saat dilihat lagi.
     Kalau sudah berhenti lalu pengunjungnya pergi ke bagian lain, keretanya juga datang lagi saat ia kembali. */
  const datangLagi = () => {
    if (diam || tahap !== 'diam' || !kini || kini.s !== 0 || siapkan) return;
    kini.jam = kini.sabar = kini.lihat = 0;
    kini.s = JAUH;
    dekat = 0;
    jam = GANTI;
    tahap = 'tiba';
    ulang = true;
  };
  new IntersectionObserver(
    (e) => {
      const x = e[e.length - 1],
        r = x.intersectionRatio;
      ditahan = r < 0.45 && x.intersectionRect.height < innerHeight * 0.45;
      ditinggal = r < 0.12;
      if (!r) pergi = x.time;
      else if (pergi) {
        if (x.time - pergi > PERGI) datangLagi();
        pergi = 0;
      }
      if (!ditahan) nyala();
    },
    { threshold: [0, 0.12, 0.45, 0.6] },
  ).observe(kartu);
  document.addEventListener('visibilitychange', () => {
    penjaga.ulang();
    if (!document.hidden) {
      cancelAnimationFrame(jalan);
      jalan = 0;
      nyala();
    }
  });
  const pengamat = new ResizeObserver((e) => {
    const q = e[e.length - 1].devicePixelContentBoxSize;
    if (q) {
      const b = Math.max(1, (devicePixelRatio || 1) / 3);
      pw = q[0].inlineSize / b;
      ph = q[0].blockSize / b;
    }
    ukur();
  });
  function amati() {
    try {
      pengamat.observe(kanvas, { box: 'device-pixel-content-box' });
    } catch (e) {
      pengamat.observe(kanvas);
    }
  }
  amati();
  ukur();
  kanvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  kanvas.addEventListener('webglcontextrestored', () => {
    mesin = Mesin.buat(kanvas);
    lupakan();
    if (gerak) {
      muatAwan();
      mulai(tujuan, true);
    }
  });
  const muatAwan = () =>
    muat('/img/awan.webp')
      .then((i) => mesin.tekstur(i, 1))
      .then((t) => {
        awan = t;
        nyala();
      })
      .catch(() => {});

  return {
    /* Dipanggil saat bagiannya hampir terlihat. Layar kecil memakai gambar setengah ukuran. */
    siap(i) {
      if (gerak) return;
      gerak = GERAK;
      tujuan = i;
      paket =
        !hp.matches &&
        Math.max(w / L, h / T) * Math.min(3, devicePixelRatio || 1) > 0.56 &&
        mesin.maks >= 4096
          ? ''
          : '-k';
      muatAwan();
      mulai(i);
    },
    ke,
    periksa(s, detik = 0) {
      for (let q = 0; q < detik && kini.orang; q += 1 / 60)
        kini.orang.langkah(1 / 60, s < 0 ? 'menunggu' : 'bertemu');
      kini.s = s;
      kini.pudar = kini.lihat = 1;
      tahap = 'periksa';
      gambar(0);
      return kanvas;
    }, // untuk pemeriksaan
    get keadaan() {
      return {
        mesin: mesin.gpu ? 'gpu' : '2d',
        tujuan,
        tahap,
        s: kini ? kini.s : null,
        i: kini ? kini.i : null,
        lama: !!lama,
        paket,
        skala: penjaga.skala,
        lebar: kanvas.width,
        tinggi: kanvas.height,
        latar: Object.keys(latar).length,
      };
    },
  };
};
