/* Kerangka satu orang: dari "tangannya di sini, melihat ke sana" menjadi letak semua bagian badannya.
   - Yang ditentukan letak tangannya. Siku dan bahunya dihitung, jadi tangan benar-benar sampai ke bendanya.
   - Benda yang dibawa bergerak lebih dulu, lalu tangannya mengikuti titik pegang di benda itu.
   - Badan condong dari pinggang, kepala berputar di leher, dan bagian yang ringan menyusul belakangan.
   Letak tangan ditulis sebagai [jarak ke samping luar, tinggi]: 0 di tengah badan, 62 di samping paha, tinggi negatif ke atas.
   Arah tangan dalam derajat: 0 ke bawah, 90 ke samping luar, 180 ke atas, dan negatif ke arah dada. */
import { LENGAN } from './lengan-gambar.js';
import { LEHER_DI, PINGGANG, WAJAH_DI } from './orang-gambar.js';

const RAD = Math.PI / 180,
  { sin, cos, max, min, abs, PI, hypot, atan2, sqrt, exp } = Math;
const jepit = (a, b, x) => max(a, min(b, x)),
  halus = (t) => t * t * (3 - 2 * t),
  sisa = (x, n) => ((x % n) + n) % n,
  beda = (a, b) => sisa(a - b + 180, 360) - 180;
const [BX, BY] = LENGAN.bahu,
  PANJANG = LENGAN.atas + LENGAN.bawah - 0.6,
  GANTUNG = [63, -125.5];

/* Pegas dengan ancang-ancang: tujuannya dihaluskan dulu, jadi gerakannya mulai pelan dan berhenti lembut */
const baru = (v) => ({ v, l: 0, h: v });
function pegas(q, tuju, dt, w = 13, z = 0.76) {
  q.h += (tuju - q.h) * (1 - exp(-dt * 15));
  q.l += ((q.h - q.v) * w * w - 2 * z * w * q.l) * dt;
  q.v += q.l * dt;
}

/* Siku dari letak bahu dan pergelangan. Siku menghadap ke bawah luar; saat tangan melintasi arah itu, sikunya menghadap
   ke depan (lengannya tampak memendek) sehingga tidak pernah meloncat dari satu sisi ke sisi lain. */
function siku(x, y, angkat) {
  const sx = BX - angkat * 3,
    sy = BY - angkat * 8,
    c0 = hypot(x - sx, y - sy) || 1,
    ux = (x - sx) / c0,
    uy = (y - sy) / c0,
    c = jepit(9, PANJANG, c0),
    { atas, bawah } = LENGAN,
    sejajar = (atas * atas + c * c - bawah * bawah) / (2 * c),
    tegak = sqrt(max(0, atas * atas - sejajar * sejajar)),
    k = jepit(-1, 1, (0.5 * uy - 0.86 * ux) * 3.4);
  return {
    S: [sx, sy],
    E: [sx + ux * sejajar + uy * tegak * k, sy + uy * sejajar - ux * tegak * k],
    W: [sx + ux * c, sy + uy * c],
    lebih: c0 - c,
  };
}
/* Siku yang benar-benar digambar menyusul siku hitungan. Panjang lengannya tetap dijaga: boleh tampak lebih pendek
   (mengarah ke depan), tetapi tidak pernah lebih panjang. */
function susulSiku(L, dt, mula) {
  const [hx, hy] = L.E;
  if (mula || !L.ex) {
    L.ex = baru(hx);
    L.ey = baru(hy);
  }
  pegas(L.ex, hx, dt, 26, 0.95);
  pegas(L.ey, hy, dt, 26, 0.95);
  let x = L.ex.v,
    y = L.ey.v;
  const tarik = ([px, py], batas) => {
    const j = hypot(x - px, y - py);
    if (j > batas) {
      x = px + ((x - px) * batas) / j;
      y = py + ((y - py) * batas) / j;
    }
  };
  for (let i = 0; i < 6; i++) {
    tarik(L.S, LENGAN.atas);
    tarik(L.W, LENGAN.bawah);
  }
  L.E = [x, y];
}
/* Arah tangan berputar lewat sisi luar badan, kecuali kalau jalan pintasnya memang dekat */
function putar(q, tuju, dt) {
  const lurus = beda(tuju, 0) - q.v,
    pintas = beda(lurus, 0),
    d = abs(pintas) < 115 ? pintas : lurus;
  q.l += (d * 270 - 26 * q.l) * dt;
  q.v = beda(q.v + q.l * dt, 0);
}
const arah = (p, q) => atan2(q[0] - p[0], q[1] - p[1]) / RAD;

const LONCAT = 0.62;
export function Tulang(o, i, s, lantai) {
  const f = i * 1.7 + (o.x % 7),
    kaku = o.pakai === 'toga' || o.pakai === 'gamis',
    lirikMaks = o.hijab ? 6 : 8.5;
  const q = {
    miring: baru(0),
    geser: baru(0),
    jongkok: baru(0),
    loncat: baru(0),
    tengok: baru(0),
    angguk: baru(0),
    geleng: baru(0),
    mulut: baru(0),
    bx: baru(0),
    by: baru(0),
    br: baru(0),
  };
  const lengan = Object.fromEntries(
    ['a', 'b'].map((sisi) => [
      sisi,
      {
        x: baru(GANTUNG[0]),
        y: baru(GANTUNG[1]),
        gx: 0,
        gy: 0,
        angkat: 0,
        lekat: 0,
        r: baru(0),
        busur: 0,
        goyang: 0,
        jenis: 'lemas',
        lapis: 0,
        alat: null,
        tunda: 0,
      },
    ]),
  );
  let mau = {},
    t = 0,
    fase = sisa(f * 0.37, 1),
    y = 0,
    vy = 0,
    turun = 0,
    lirik = 0,
    gantiLirik = 0.6 + (i % 3) * 0.7,
    kedip = 1 + i * 0.9,
    mula = true;

  /* Ruang badan (ikut condong dan melompat) ke ruang gambar latar, dan sebaliknya */
  const th = () => q.miring.v * RAD;
  function keluar(x, yy) {
    const r = th(),
      d = yy - PINGGANG;
    return [
      o.x + (q.geser.v + x * cos(r) - d * sin(r)) * s,
      lantai + (y - (o.naik || 0) + PINGGANG + turun + x * sin(r) + d * cos(r)) * s,
    ];
  }
  function masuk(X, Y) {
    const r = th(),
      a = (X - o.x) / s - q.geser.v,
      b = (Y - lantai) / s - (y - (o.naik || 0) + PINGGANG + turun);
    return [a * cos(r) + b * sin(r), -a * sin(r) + b * cos(r) + PINGGANG];
  }
  /* Titik di benda yang dibawa, dalam ruang badan */
  function diBawaan(x, yy) {
    const r = q.br.v * RAD;
    return [q.bx.v + x * cos(r) - yy * sin(r), q.by.v + x * sin(r) + yy * cos(r)];
  }

  function langkahLengan(sisi, dt) {
    const L = lengan[sisi],
      d = sisi === 'a' ? -1 : 1,
      m = mau[sisi],
      pegang = !m && o.bawa && o.bawa.tangan[sisi];
    let tuju,
      g = null,
      jenis,
      lapis = 0,
      kunci = 0;
    if (pegang) {
      const [px, py, pg, pj] = pegang,
        [x, yy] = diBawaan(px, py),
        r = pg - q.br.v * d;
      tuju = [x * d, yy];
      jenis = pj || 'jepit';
      // Kepalan memegang batang: titik pegangnya di tengah kepalan, bukan di pergelangan
      if (jenis === 'kepal') tuju = [tuju[0] - sin(r * RAD) * 16, tuju[1] - cos(r * RAD) * 16];
      g = r;
      kunci = 1;
    } else if (m) {
      if (m.di) {
        const [x, yy] = masuk(...m.di);
        tuju = [x * d, yy];
        kunci = m.pas ? 1 : 0;
      } else tuju = m;
      jenis = m[2] || m.jenis || (tuju[1] < -200 ? 'buka' : 'lemas');
      g = m[3] ?? m.g ?? null;
      lapis = m[4] ?? m.lapis ?? 0;
    } else {
      tuju = [GANTUNG[0] + 1.6 * sin(t * 0.83 + f), GANTUNG[1]];
      jenis = 'lemas';
    }
    const ayun = kunci ? 0 : jepit(-15, 15, -vy * 0.045);
    pegas(L.x, tuju[0], dt);
    pegas(L.y, tuju[1] + ayun, dt);
    const [gx, gy] = (!pegang && mau['g' + sisi]) || [0, 0],
      cepat = 1 - exp(-dt * 20);
    L.gx += (gx - L.gx) * cepat;
    L.gy += (gy - L.gy) * cepat;
    // Tangan mengayun melengkung lewat sisi luar badan, bukan bergeser lurus melewati muka
    L.busur += (min(1, abs(L.y.l) / 560) * 26 * (kunci ? 0 : 1) - L.busur) * (1 - exp(-dt * 13));
    // Lekat: setelah sampai, tangan terkunci di titik pegangnya
    L.lekat = jepit(0, 1, L.lekat + (kunci ? dt * 4.5 : -dt * 7));
    if (mula && kunci) L.lekat = 1;
    const k = halus(L.lekat);
    if (kunci) L.titik = tuju;
    const T = L.titik || tuju,
      x = (L.x.v + L.gx + L.busur) * (1 - k) + T[0] * k,
      yy = (L.y.v + L.gy) * (1 - k) + T[1] * k;
    L.angkat += (jepit(0, 1, (-205 - yy) / 80) - L.angkat) * (1 - exp(-dt * 14));
    // Siku memimpin: ia sudah menuju pose berikutnya sedikit sebelum tangannya sampai
    const depan = siku(
      x + (L.x.h - L.x.v) * 0.45 * (1 - k),
      yy + (L.y.h - L.y.v) * 0.45 * (1 - k),
      L.angkat,
    ).E;
    Object.assign(L, siku(x, yy, L.angkat), { E: depan });
    susulSiku(L, dt, mula);
    // Lambaian: lengan bawahnya yang mengayun, sikunya tetap di tempat
    L.goyang += (((!pegang && mau.goyang && mau.goyang[sisi]) || 0) - L.goyang) * (1 - exp(-dt * 20));
    if (abs(L.goyang) > 0.05) {
      const g2 = -L.goyang * RAD,
        dx = L.W[0] - L.E[0],
        dy = L.W[1] - L.E[1];
      L.W = [L.E[0] + dx * cos(g2) - dy * sin(g2), L.E[1] + dx * sin(g2) + dy * cos(g2)];
    }
    L.r1 = arah(L.S, L.E);
    L.r2 = arah(L.E, L.W);
    // Tanpa arah khusus, tangannya mengikuti lengan bawah dan tertinggal sedikit, seperti tangan sungguhan saat melambai
    if (mula) L.r.v = beda(g ?? L.r2, 0);
    putar(L.r, g ?? L.r2, dt);
    L.r3 = L.r.v;
    const alat = (mau.alat && mau.alat[sisi]) || null;
    if (jenis !== L.jenis || lapis !== L.lapis || alat !== L.alat) {
      L.tunda += dt;
      if (L.tunda > 0.09 || mula) {
        L.jenis = jenis;
        L.lapis = lapis;
        L.alat = alat;
        L.tunda = 0;
      }
    } else L.tunda = 0;
    L.pegang = !!pegang && L.jenis === jenis;
  }

  return {
    o,
    i,
    s,
    keluar,
    masuk,
    lengan,
    /* Letak dan putaran benda yang dibawa, dalam ruang gambar latar */
    bawaan: (x = 0, yy = 0) => [...keluar(...diBawaan(x, yy)), q.br.v + q.miring.v],
    get lompat() {
      return y;
    },
    langkah(dt, jam, pose) {
      t = jam;
      mau = pose;
      const n = t * 0.83 + f;
      gantiLirik -= dt;
      if (gantiLirik < 0) {
        gantiLirik = 1.4 + Math.random() * 2.6;
        lirik = [-0.8, 0, 0.8, 0.5][Math.floor(Math.random() * 4)];
      }
      kedip -= dt;
      if (kedip < 0) kedip = 1.8 + Math.random() * 3.4;
      pegas(q.miring, (mau.miring || 0) + 0.8 * sin(n + 0.7), dt, 9, 0.8);
      pegas(q.geser, (mau.geser || 0) + 3 * sin(n), dt, 8, 0.85);
      pegas(q.jongkok, mau.jongkok || 0, dt, 15, 0.8);
      pegas(q.loncat, mau.loncat || 0, dt, 12, 0.95);
      pegas(q.tengok, mau.tengok ?? lirik, dt, 11, 0.85);
      pegas(q.angguk, (mau.angguk || 0) + 0.12 * sin(t * 1.9 + f), dt, 12, 0.8);
      pegas(
        q.geleng,
        (mau.geleng || 0) + 1.5 * sin(t * 0.61 + f * 2) + (mau.tengok ?? lirik) * 1.6,
        dt,
        9,
        0.7,
      );
      const bicara = mau.bicara ? 0.18 + 0.5 * abs(sin(t * 7.3 + f) * sin(t * 3.1 + f)) : 0;
      pegas(q.mulut, max(mau.mulut || 0, bicara), dt, 22, 0.8);

      /* Lompatan: menekuk lutut, melayang, lalu mendarat dengan lutut menekuk lagi */
      const tinggi = max(0, q.loncat.v),
        lalu = y;
      let tekuk = 0;
      y = 0;
      if (tinggi > 0.6) {
        fase = sisa(fase + dt / LONCAT, 1);
        const kuat = min(1, tinggi / 18);
        if (fase < 0.24) tekuk = sin((fase / 0.24) * PI) * 0.75 * kuat;
        else if (fase < 0.8) {
          const u = (fase - 0.24) / 0.56;
          y = -tinggi * 4 * u * (1 - u);
        } else tekuk = sin(((fase - 0.8) / 0.2) * PI) * kuat;
      } else fase = 0.02;
      vy += ((y - lalu) / dt - vy) * (1 - exp(-dt * 22));
      turun = (max(0, q.jongkok.v) + tekuk) * (kaku ? 5 : 13);

      if (o.bawa) {
        const [bx, by, br = 0] = mau.bawa || o.bawa.di;
        pegas(q.bx, bx, dt, 11, 0.8);
        pegas(q.by, by + jepit(-10, 10, -vy * 0.025), dt, 11, 0.8);
        pegas(q.br, br + jepit(-9, 9, q.bx.l * 0.03), dt, 9, 0.6);
        if (mula) {
          for (const [n, v] of [
            ['bx', bx],
            ['by', by],
            ['br', br],
          ])
            Object.assign(q[n], baru(v));
        }
      }
      langkahLengan('a', dt);
      langkahLengan('b', dt);
      mula = false;
    },

    gambar(g) {
      const { taruh } = g,
        r = th(),
        jauh = max(0.55, 1 + y / 150),
        X0 = o.x,
        Y0 = lantai + (y - (o.naik || 0)) * s;
      g.bayang(X0, lantai - (o.naik || 0) * s, 96 * s * jauh, 17 * s * jauh, 0.62 * jauh);

      const napas = 1 + 0.007 * sin(t * 2.1 + f),
        rk = r + q.geleng.v * RAD,
        L0 = keluar(0, LEHER_DI * 1 - (napas - 1) * 130),
        diKepala = (n, x, yy, putar = 0, opsi) => {
          const d = yy + (WAJAH_DI - LEHER_DI);
          taruh(
            n,
            L0[0] + (x * cos(rk) - d * sin(rk)) * s,
            L0[1] + (x * sin(rk) + d * cos(rk)) * s,
            s,
            rk + putar,
            1,
            opsi,
          );
        };
      const D = { a: -1, b: 1 },
        titik = (sisi, p) => keluar(p[0] * D[sisi], p[1]),
        kulit = '_' + o.kulit;
      const ruas = (sisi) => {
        const L = lengan[sisi],
          d = D[sisi],
          S = titik(sisi, L.S),
          E = titik(sisi, L.E),
          r1 = -L.r1 * RAD * d + r,
          r2 = -L.r2 * RAD * d + r,
          p1 = { tinggi: hypot(L.E[0] - L.S[0], L.E[1] - L.S[1]) / LENGAN.atas },
          p2 = { tinggi: hypot(L.W[0] - L.E[0], L.W[1] - L.E[1]) / LENGAN.bawah };
        taruh('a0' + i, ...S, s, r1, d, p1);
        taruh('b0' + i, ...E, s, r2, d, p2);
        taruh('a1' + i, ...S, s, r1, d, p1);
        taruh('b1' + i, ...E, s, r2, d, p2);
      };
      const telapak = (sisi, jenis) => {
        const L = lengan[sisi],
          d = D[sisi];
        // Saat pergelangan berputar cepat, telapaknya tampak sedikit menyempit
        taruh(jenis + kulit, ...titik(sisi, L.W), s, -L.r3 * RAD * d + r, d, {
          lebar: 1 - min(0.16, abs(L.r.l) / 3200),
        });
      };
      /* Ujung lengan baju menutupi pergelangan */
      const manset = (sisi) => {
        const L = lengan[sisi],
          d = D[sisi];
        taruh('b2' + i, ...titik(sisi, L.E), s, -L.r2 * RAD * d + r, d, {
          tinggi: hypot(L.W[0] - L.E[0], L.W[1] - L.E[1]) / LENGAN.bawah,
        });
      };
      const alat = (sisi) => {
        const L = lengan[sisi];
        if (!L.alat) return;
        const a = L.r3 * RAD,
          p = [L.W[0] + sin(a) * 15, L.W[1] + cos(a) * 15];
        // Digenggam melintang: benda tegak saat tangannya mengarah ke samping
        taruh(L.alat, ...titik(sisi, p), s, (PI / 2 - a) * D[sisi] + r, 1);
      };
      const utuh = (sisi) => {
        ruas(sisi);
        alat(sisi);
        telapak(sisi, lengan[sisi].jenis);
        manset(sisi);
      };
      const sisi = ['a', 'b'],
        bebas = sisi.filter((n) => !lengan[n].pegang),
        memegang = sisi.filter((n) => lengan[n].pegang);

      if (o.rambut === 'panjang') diKepala('gerai' + i, 0, 0, -q.geleng.v * RAD * 0.6);
      bebas.filter((n) => lengan[n].lapis < 0).forEach(utuh);
      taruh('kaki' + i, X0, Y0, s, (q.geser.v / -PINGGANG) * 1, 1, {
        tinggi: (-PINGGANG - turun) / -PINGGANG,
      });
      taruh('badan' + i, ...keluar(0, PINGGANG), s, r, 1, { tinggi: napas });
      diKepala('kepala' + i, 0, 0);
      const lx = q.tengok.v * lirikMaks,
        ly = q.angguk.v * 5;
      diKepala('wajah' + i, lx, ly);
      const m = jepit(0, 1.1, q.mulut.v);
      if (kedip < 0.13) diKepala('kedip' + i, lx, ly);
      else if (mau.tawa) diKepala('tawa' + i, lx, ly);
      diKepala('mulut', lx, ly + 28, 0, { tinggi: 0.6 + 0.42 * m, lebar: 0.88 + 0.12 * m });
      if (o.topi && mau.topi !== 0) diKepala(o.topi, 0, -66);

      bebas.filter((n) => !lengan[n].lapis).forEach(utuh);
      for (const n of memegang) {
        ruas(n);
        if (lengan[n].jenis !== 'kepal') {
          telapak(n, 'jepit');
          manset(n);
        }
      }
      if (o.bawa) {
        const [X, Y, putar] = this.bawaan();
        if (o.bawa.gambar) o.bawa.gambar(g, this, t);
        else taruh(o.bawa.n, X, Y, s, putar * RAD);
        if (o.bawa.hias) o.bawa.hias(g, this, t);
      }
      for (const n of memegang) {
        const kepal = lengan[n].jenis === 'kepal';
        telapak(n, kepal ? 'kepal' : lengan[n].jenis + 'Depan');
        if (kepal) manset(n);
      }
      bebas.filter((n) => lengan[n].lapis > 0).forEach(utuh);
    },
  };
}
