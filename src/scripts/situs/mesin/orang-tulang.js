/* Kerangka satu orang: dari "tangannya di sini, melihat ke sana" menjadi letak semua bagian badannya.
   Gerakannya merambat seperti badan sungguhan, tidak serempak:
   - Matanya melirik dulu, lalu kepala menoleh, lalu dadanya ikut berputar.
   - Berat badannya berpindah dari satu kaki ke kaki lain. Telapak kaki menapak di tempatnya sampai ia melangkah,
     dan lututnya dihitung dari letak pinggul dan telapaknya.
   - Melompat memakai gravitasi: menekuk, mendorong, melayang, lalu mendarat dengan lutut meredam.
   - Yang ditentukan letak tangannya. Siku dan bahunya dihitung, jadi tangan benar-benar sampai ke bendanya.
   - Benda yang dibawa bergerak lebih dulu, lalu tangannya mengikuti titik pegang di benda itu.
   - Yang menggantung (lengan, rambut, kerudung, rok, kalung) terayun menyusul gerakan badannya.
   Letak tangan ditulis sebagai [jarak ke samping luar, tinggi]: 0 di tengah badan, 62 di samping paha, tinggi negatif ke atas.
   Arah tangan dalam derajat: 0 ke bawah, 90 ke samping luar, 180 ke atas, dan negatif ke arah dada. */
import { derau } from './derau.js';
import { LENGAN } from './lengan-gambar.js';
import { KAKI, LEHER_DI, PINGGANG, WAJAH_DI, jubah, tinggiBadan } from './orang-gambar.js';

const RAD = Math.PI / 180,
  { sin, cos, max, min, abs, PI, hypot, atan2, sqrt, exp, random } = Math;
const jepit = (a, b, x) => max(a, min(b, x)),
  halus = (t) => t * t * (3 - 2 * t),
  sisa = (x, n) => ((x % n) + n) % n,
  beda = (a, b) => sisa(a - b + 180, 360) - 180,
  antara = (a, b) => a + random() * (b - a),
  // Seberapa dekat ke tujuan dalam waktu dt, untuk penghalusan sederhana
  dekati = (dt, w) => 1 - exp(-dt * w);
const [BX, BY] = LENGAN.bahu,
  PANJANG = LENGAN.atas + LENGAN.bawah - 0.6,
  JUNTAI = 89.5, // panjang lengan yang menggantung lemas
  DADA = 130, // tinggi dada dari pinggang
  SISI = ['a', 'b'],
  D = { a: -1, b: 1 };

/* Pegas dengan ancang-ancang: tujuannya dihaluskan dulu, jadi gerakannya mulai pelan dan berhenti lembut */
const baru = (v) => ({ v, l: 0, h: v });
function pegas(q, tuju, dt, w = 13, z = 0.76, awal = 15) {
  q.h += (tuju - q.h) * dekati(dt, awal);
  q.l += ((q.h - q.v) * w * w - 2 * z * w * q.l) * dt;
  q.v += q.l * dt;
}

/* Siku dari letak bahu dan pergelangan. Siku menghadap ke bawah luar; saat tangan melintasi arah itu, sikunya menghadap
   ke depan (lengannya tampak memendek) sehingga tidak pernah meloncat dari satu sisi ke sisi lain. */
function siku(S, x, y) {
  const [sx, sy] = S,
    c0 = hypot(x - sx, y - sy) || 1,
    ux = (x - sx) / c0,
    uy = (y - sy) / c0,
    c = jepit(9, PANJANG, c0),
    { atas, bawah } = LENGAN,
    sejajar = (atas * atas + c * c - bawah * bawah) / (2 * c),
    tegak = sqrt(max(0, atas * atas - sejajar * sejajar)),
    k = jepit(-1, 1, (0.5 * uy - 0.86 * ux) * 3.4);
  return {
    S,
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

const GRAVITASI = 2300,
  LANGKAH = 0.32,
  RENGGANG = 28.5;

export function Tulang(o, i, s, lantai) {
  const f = i * 1.7 + (o.x % 7),
    rapat = jubah(o),
    lebat = rapat || o.rok, // lututnya tertutup kain
    H = tinggiBadan(o),
    H_KEPALA = 242,
    tolehMaks = o.hijab ? 9.5 : 13,
    dasar = lantai - (o.naik || 0) * s,
    // Tempo tiap orang sedikit berbeda, begitu juga kebiasaan berdirinya
    tempo = 0.93 + sisa(f * 0.37, 1) * 0.16,
    dirinya = RENGGANG + (sisa(f * 0.61, 1) - 0.5) * (rapat ? 3 : 7) - (rapat ? 5 : 0);
  const q = {
    akar: baru(0), // tempat berdirinya
    tumpu: baru(0), // pinggul bergeser ke kaki tumpuan
    miring: baru(0),
    lengkung: baru(0),
    mata: baru(0),
    tengok: baru(0),
    dada: baru(0),
    angguk: baru(0),
    geleng: baru(0),
    alis: baru(0),
    mulut: baru(0),
    lebar: baru(0),
    tawa: baru(0),
    juntai: baru(0), // rambut dan kerudung
    ujung: baru(0), // ujung rok dan toga
    kalung: baru(0),
    bx: baru(0),
    by: baru(0),
    br: baru(0),
  };
  const lengan = Object.fromEntries(
    SISI.map((n, k) => [
      n,
      {
        x: baru(BX + 10),
        y: baru(BY + JUNTAI),
        S: [BX, BY],
        gx: 0,
        gy: 0,
        angkat: 0,
        lekat: 0,
        r: baru(0),
        busur: 0,
        goyang: 0,
        ayun: { v: 0, l: 0 },
        sigap: 12.5 + sisa(f * 0.83 + k * 0.5, 1) * 5, // satu tangan selalu sedikit lebih dulu
        jenis: 'lemas',
        lapis: 0,
        alat: null,
        tunda: 0,
      },
    ]),
  );
  const kaki = Object.fromEntries(
    SISI.map((n) => [n, { x: D[n] * dirinya, y: 0, u: 1, dari: 0, ke: 0, lama: LANGKAH, r: 0 }]),
  );
  const lompat = { fase: 'napak', h: 0, l: 0, waktu: 0, tunggu: random() * 0.3, dorong: 0, tinggi: 0 };
  let mau = {},
    t = 0,
    vy = 0,
    lirik = 0,
    gantiLirik = 0.6 + (i % 3) * 0.7,
    tumpuan = i % 2 ? 1 : -1,
    gantiTumpuan = 0.8 + sisa(f, 1.7),
    kedip = 1 + i * 0.9,
    pinggul = [0, PINGGANG],
    lalu = null,
    laju = 0,
    dorongan = 0,
    mula = true;

  /* Ruang badan (ikut condong, melengkung, dan melompat) ke ruang gambar latar, dan sebaliknya */
  const th = () => q.miring.v * RAD,
    lengkungDi = (d) => q.lengkung.v * (jepit(0, 170, d) / DADA) ** 2;
  function letak(x, yy) {
    const r = th(),
      d = PINGGANG - yy,
      ox = x + lengkungDi(d);
    return [pinggul[0] + ox * cos(r) + d * sin(r), pinggul[1] + ox * sin(r) - d * cos(r)];
  }
  const keLatar = ([x, y]) => [o.x + x * s, dasar + y * s],
    keluar = (x, yy) => keLatar(letak(x, yy));
  function masuk(X, Y) {
    const r = th(),
      a = (X - o.x) / s - pinggul[0],
      b = (Y - dasar) / s - pinggul[1],
      d = a * sin(r) - b * cos(r);
    return [a * cos(r) + b * sin(r) - lengkungDi(d), PINGGANG - d];
  }
  /* Titik di benda yang dibawa, dalam ruang badan */
  function diBawaan(x, yy) {
    const r = q.br.v * RAD;
    return [q.bx.v + x * cos(r) - yy * sin(r), q.by.v + x * sin(r) + yy * cos(r)];
  }

  /* ---- Melompat dan jongkok. h = tinggi pinggul dibanding saat berdiri, negatif berarti lututnya menekuk ---- */
  function langkahLompat(dt) {
    const L = lompat,
      ingin = mau.loncat || 0;
    L.waktu += dt;
    if (L.fase === 'terbang') {
      L.l -= GRAVITASI * dt;
      L.h += L.l * dt;
      if (L.h <= 0 && L.l < 0) {
        L.fase = 'napak';
        L.tunggu = random() < 0.3 ? antara(0.25, 0.6) : antara(0.02, 0.14);
      }
      return;
    }
    if (L.fase === 'dorong') {
      L.l += L.dorong * dt;
      L.h += L.l * dt;
      if (L.h >= 0) L.fase = 'terbang';
      return;
    }
    const ancang = L.fase === 'ancang',
      dalam = ancang ? 9 + L.tinggi * 0.34 : (mau.jongkok || 0) * 19,
      w = ancang ? 21 : lebat ? 21 : 17,
      z = ancang ? 0.9 : 0.6;
    L.l += ((-dalam * (lebat ? 0.62 : 1) - L.h) * w * w - 2 * z * w * L.l) * dt;
    L.h = max(-34, L.h + L.l * dt);
    if (ancang) {
      if (L.waktu > 0.17) {
        const v = sqrt(2 * GRAVITASI * L.tinggi);
        L.dorong = (v * v) / (2 * max(5, -L.h));
        L.l = max(0, L.l);
        L.fase = 'dorong';
      }
    } else if (ingin > 0.6) {
      L.tunggu -= dt;
      if (L.tunggu < 0 && abs(L.l) < 70) {
        L.fase = 'ancang';
        L.waktu = 0;
        L.tinggi = ingin * 1.35 * antara(0.72, 1.12) * (rapat ? 0.8 : 1);
      }
    } else L.tunggu = random() * 0.34;
  }

  /* ---- Kaki: menapak di tempatnya, melangkah hanya kalau badannya sudah bergeser ---- */
  function langkahKaki(dt) {
    const terbang = lompat.fase === 'terbang',
      renggang = dirinya + (mau.renggang || 0) + (mau.jongkok || 0) * 4,
      ideal = (n) => q.akar.v + D[n] * renggang;
    let sedang = null;
    for (const n of SISI) {
      const k = kaki[n];
      if (terbang) {
        // Di udara: kaki ikut badan, lututnya sedikit tertekuk, ujung sepatunya turun
        const u = jepit(0, 1, lompat.h / max(1, lompat.tinggi));
        k.u = 1;
        k.x += (ideal(n) - k.x) * dekati(dt, 9);
        k.y = -lompat.h - u * (lebat ? 4 : 8 + 3 * D[n] * tumpuan);
        k.r += (D[n] * 13 * u - k.r) * dekati(dt, 18);
        continue;
      }
      if (k.u < 1) {
        sedang = n;
        k.u = min(1, k.u + dt / k.lama);
        const u = k.u;
        k.x = k.dari + (k.ke - k.dari) * halus(u);
        k.y = -(lebat ? 7 : 11) * sin(PI * u ** 0.85);
        k.r = D[n] * 9 * sin(PI * u);
      } else {
        k.y += -k.y * dekati(dt, 40);
        k.r += -k.r * dekati(dt, 14);
      }
    }
    if (terbang || sedang || lompat.fase !== 'napak') return sedang;
    const jauh = (n) => abs(ideal(n) - kaki[n].x),
      n = jauh('a') > jauh('b') ? 'a' : 'b';
    if (jauh(n) > 7.5) mulaiLangkah(n, ideal(n) + jepit(-10, 10, q.akar.l * 0.16), jauh(n));
    return null;
  }
  function mulaiLangkah(n, ke, jauh) {
    Object.assign(kaki[n], { u: 0, dari: kaki[n].x, ke, lama: LANGKAH * (0.85 + min(0.35, jauh / 60)) });
  }

  function langkahLengan(n, dt, napas) {
    const L = lengan[n],
      d = D[n],
      m = mau[n],
      r = th(),
      pegang = !m && o.bawa && o.bawa.tangan[n];
    // Bahu naik saat menarik napas dan saat lengannya terangkat, dan merapat saat dadanya menoleh
    L.S = [BX * (1 - 0.055 * min(1, abs(q.dada.v))) - L.angkat * 3, BY - L.angkat * 9 - napas * 1.8];
    let tuju,
      g = null,
      jenis,
      lapis = 0,
      kunci = 0;
    if (pegang) {
      const [px, py, pg, pj] = pegang,
        [x, yy] = diBawaan(px, py),
        sudut = pg - q.br.v * d;
      tuju = [x * d, yy];
      jenis = pj || 'jepit';
      // Kepalan memegang batang: titik pegangnya di tengah kepalan, bukan di pergelangan
      if (jenis === 'kepal') tuju = [tuju[0] - sin(sudut * RAD) * 16, tuju[1] - cos(sudut * RAD) * 16];
      g = sudut;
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
      // Menggantung lurus ke lantai walau badannya condong, dan terayun seperti bandul
      tuju = [
        L.S[0] + 10 + d * (JUNTAI * sin(r) + L.ayun.v) + 2 * derau(t * 0.31 + f + d * 7),
        L.S[1] + JUNTAI * cos(r) - 0.004 * L.ayun.v ** 2,
      ];
      jenis = 'lemas';
    }
    L.ayun.l += (-38 * L.ayun.v - 4.2 * L.ayun.l - dorongan * 0.55) * dt;
    L.ayun.v = jepit(-15, 15, L.ayun.v + L.ayun.l * dt);

    const santai = !pegang && !m,
      jauhnya = L.tuju ? hypot(tuju[0] - L.tuju[0], tuju[1] - L.tuju[1]) : 0;
    // Ancang-ancang: sebelum gerakan besar, tangannya sedikit ditarik ke arah sebaliknya
    if (jauhnya > 50 && !kunci) {
      L.x.l -= (tuju[0] - L.tuju[0]) * 0.8;
      L.y.l -= (tuju[1] - L.tuju[1]) * 0.8;
    }
    L.tuju = tuju;
    const ayun = kunci ? 0 : jepit(-17, 17, vy * 0.045),
      w = (santai ? 10 : 12) * tempo * (mau.sigap || 1),
      z = santai ? 0.62 : 0.78,
      awal = L.sigap * (mau.sigap || 1);
    pegas(L.x, tuju[0], dt, w, z, awal);
    pegas(L.y, tuju[1] + ayun, dt, w, z, awal);
    const [gx, gy] = (!pegang && mau['g' + n]) || [0, 0],
      cepat = dekati(dt, 20);
    // Tangan yang menahan pose pun tidak pernah benar-benar diam
    L.gx += (gx + 1.8 * derau(t * 0.8 + f * 6 + d) - L.gx) * cepat;
    L.gy += (gy + 2.4 * derau(t * 0.7 + f * 8 - d) - napas * 1.5 - L.gy) * cepat;
    // Tangan mengayun melengkung lewat sisi luar badan, bukan bergeser lurus melewati muka
    L.busur += (min(1, abs(L.y.l) / 560) * 26 * (kunci ? 0 : 1) - L.busur) * dekati(dt, 13);
    // Lekat: setelah sampai, tangan terkunci di titik pegangnya
    L.lekat = jepit(0, 1, L.lekat + (kunci ? dt * 4.5 : -dt * 7));
    if (mula && kunci) L.lekat = 1;
    const k = halus(L.lekat);
    if (kunci) L.titik = tuju;
    const T = L.titik || tuju,
      x = (L.x.v + L.gx + L.busur) * (1 - k) + T[0] * k,
      yy = (L.y.v + L.gy) * (1 - k) + T[1] * k;
    L.angkat += (jepit(0, 1, (-205 - yy) / 80) - L.angkat) * dekati(dt, 14);
    // Siku memimpin: ia sudah menuju pose berikutnya sedikit sebelum tangannya sampai
    const depan = siku(L.S, x + (L.x.h - L.x.v) * 0.45 * (1 - k), yy + (L.y.h - L.y.v) * 0.45 * (1 - k)).E;
    Object.assign(L, siku(L.S, x, yy), { E: depan });
    susulSiku(L, dt, mula);
    // Lambaian: lengan bawahnya yang mengayun, sikunya tetap di tempat
    L.goyang += (((!pegang && mau.goyang && mau.goyang[n]) || 0) - L.goyang) * dekati(dt, 20);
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
    const alat = (mau.alat && mau.alat[n]) || null;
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

  /* Tarikan napas lebih cepat daripada hembusannya */
  const napasnya = () => {
    const p = t * 1.75 * tempo + f;
    return 0.5 + 0.5 * sin(p + 0.45 * sin(p));
  };

  return {
    o,
    i,
    s,
    keluar,
    masuk,
    lengan,
    kaki,
    /* Letak dan putaran benda yang dibawa, dalam ruang gambar latar */
    bawaan: (x = 0, yy = 0) => [...keluar(...diBawaan(x, yy)), q.br.v + q.miring.v],
    get lompat() {
      return -max(0, lompat.h);
    },
    langkah(dt, jam, pose) {
      t = jam;
      mau = pose;
      const napas = napasnya();

      /* Mata, kepala, lalu dada */
      gantiLirik -= dt;
      if (gantiLirik < 0) {
        gantiLirik = 1.1 + random() * 2.8;
        lirik = [-0.75, 0, 0, 0.7, 0.4, -0.35][Math.floor(random() * 6)];
      }
      const lihat = mau.tengok ?? lirik,
        // Sesekali matanya beralih sebentar walau kepalanya tetap menghadap lawan bicara
        lewat = mau.tengok === undefined ? 0 : 0.3 * jepit(-1, 1, derau(t * 0.55 + f * 3) * 3 - 1.4);
      pegas(q.mata, lihat - lewat, dt, 30, 1, 40);
      pegas(q.tengok, lihat + 0.09 * derau(t * 0.7 + f), dt, 8.6 * tempo, 0.86, 9);
      pegas(q.dada, lihat * 0.5 + (mau.putar || 0), dt, 5.2 * tempo, 0.9, 6);
      const bicara = mau.bicara ? 1 : 0,
        suku = bicara * max(0, 0.35 + 0.95 * derau(t * 8.2 + f));
      pegas(
        q.angguk,
        (mau.angguk || 0) + 0.16 * derau(t * 0.6 + f * 2) + bicara * 0.55 * derau(t * 2.1 + f),
        dt,
        11,
        0.75,
      );
      pegas(
        q.geleng,
        (mau.geleng || 0) + 1.8 * derau(t * 0.42 + f * 5) + lihat * 1.6 + bicara * 2.2 * derau(t * 1.3 + f),
        dt,
        8,
        0.7,
      );
      pegas(
        q.alis,
        mau.alis ?? (mau.tawa ? 0.5 : bicara * max(0, derau(t * 1.7 + f * 4)) + 0.25 * derau(t * 0.35 + f)),
        dt,
        18,
        0.85,
      );
      pegas(q.mulut, max(mau.mulut || 0, suku * 0.8), dt, 24, 0.85);
      pegas(q.lebar, bicara * derau(t * 5.3 + f * 7), dt, 22, 0.9);
      pegas(q.tawa, mau.tawa ? 1 : 0, dt, 22, 1);
      const lewati = abs(q.mata.l) > 9 && kedip > 0.3 && random() < dt * 3;
      kedip -= dt;
      if (kedip < 0 || lewati) kedip = lewati ? 0.19 : random() < 0.14 ? 0.42 : 1.6 + random() * 3.6;

      /* Berat badan berpindah kaki. Kaki yang bebas kadang digeser sedikit. */
      const melangkah = langkahKaki(dt);
      gantiTumpuan -= dt;
      if (gantiTumpuan < 0) {
        gantiTumpuan = 2 + random() * 3.6;
        tumpuan = -tumpuan;
        const bebas = tumpuan > 0 ? 'a' : 'b';
        if (random() < 0.4 && !melangkah && lompat.fase === 'napak' && !mau.loncat)
          mulaiLangkah(bebas, q.akar.v + D[bebas] * (dirinya + antara(-5, 6)), 6);
      }
      const goyah = 1.4 * derau(t * 0.37 + f * 2);
      pegas(q.akar, mau.maju || 0, dt, 4.6, 1, 7);
      pegas(
        q.tumpu,
        (mau.geser || 0) + goyah + (melangkah ? -D[melangkah] * 7.5 : tumpuan * (rapat ? 4 : 6.2)),
        dt,
        melangkah ? 7.5 : 3.7,
        0.9,
        10,
      );
      langkahLompat(dt);
      vy = lompat.l;
      const angkat = lengan.a.angkat - lengan.b.angkat;
      pegas(
        q.miring,
        (mau.miring || 0) + q.tumpu.v * 0.17 + angkat * 1.7 + 0.8 * derau(t * 0.33 + f * 9),
        dt,
        7.5,
        0.78,
        9,
      );
      // Punggung melengkung: dadanya tertinggal saat pinggul bergeser, dan ikut ke arah pandangannya
      pegas(
        q.lengkung,
        -q.tumpu.v * 0.42 + lihat * 2.2 - jepit(-5, 5, q.tumpu.l * 0.09) + angkat * 1.4,
        dt,
        6.4,
        0.72,
        9,
      );
      pinggul = [
        q.akar.v + q.tumpu.v,
        PINGGANG - lompat.h + abs(q.tumpu.v) * 0.16 + (melangkah ? 1 : 0) * 0.8,
      ];

      /* Percepatan dadanya mengayunkan semua yang menggantung */
      const dadaX = letak(0, BY)[0],
        v = lalu === null ? 0 : (dadaX - lalu) / dt,
        l0 = laju;
      laju += (v - laju) * dekati(dt, 26);
      lalu = dadaX;
      dorongan = jepit(-700, 700, (laju - l0) / dt);
      const kepalaL = laju + q.tengok.l * 9 + q.geleng.l * 0.9;
      pegas(q.juntai, jepit(-11, 11, -kepalaL * 0.13), dt, 9, 0.4, 20);
      pegas(q.kalung, jepit(-7, 7, -laju * 0.09 - q.dada.l * 1.1), dt, 8.5, 0.24, 20);
      pegas(q.ujung, (kaki.a.x + kaki.b.x) / 2, dt, 9.5, 0.42, 16);

      if (o.bawa) {
        const [bx, by, br = 0] = mau.bawa || o.bawa.di;
        pegas(q.bx, bx + 1.2 * derau(t * 0.5 + f * 3), dt, 9.5 * tempo, 0.8, 12);
        pegas(q.by, by - napas * 1.6 + jepit(-11, 11, vy * 0.026), dt, 9.5 * tempo, 0.8, 12);
        pegas(q.br, br + 1.1 * derau(t * 0.4 + f) + jepit(-9, 9, q.bx.l * 0.03), dt, 9, 0.6);
        if (mula) {
          for (const [n, nilai] of [
            ['bx', bx],
            ['by', by],
            ['br', br],
          ])
            Object.assign(q[n], baru(nilai));
        }
      }
      for (const n of SISI) langkahLengan(n, dt, napas);
      mula = false;
    },

    gambar(g) {
      const { taruh } = g,
        r = th(),
        naik = max(0, lompat.h),
        jauh = max(0.5, 1 - naik / 120),
        kulit = '_' + o.kulit;
      const tengahKaki = (kaki.a.x + kaki.b.x) / 2;
      g.bayang(o.x + (tengahKaki + pinggul[0]) * 0.5 * s, dasar, 96 * s * jauh, 17 * s * jauh, 0.62 * jauh);

      const napas = napasnya(),
        // Kepala cenderung tetap tegak walau badannya condong
        rk = r * 0.45 + q.geleng.v * RAD,
        yaw = jepit(-1.15, 1.15, q.tengok.v),
        dongak = jepit(-1.6, 1.6, q.angguk.v),
        leher = keluar(q.dada.v * 3, LEHER_DI - napas * 1.7 + max(0, dongak) * 2.4),
        diKepala = (n, x, yy, putar = 0, opsi) => {
          const d = yy + (WAJAH_DI - LEHER_DI);
          taruh(
            n,
            leher[0] + (x * cos(rk) - d * sin(rk)) * s,
            leher[1] + (x * sin(rk) + d * cos(rk)) * s,
            s,
            rk + putar,
            1,
            opsi,
          );
        };
      const titik = (n, p) => keluar(p[0] * D[n], p[1]);
      const ruas = (n) => {
        const L = lengan[n],
          d = D[n],
          S = titik(n, L.S),
          E = titik(n, L.E),
          r1 = -L.r1 * RAD * d + r,
          r2 = -L.r2 * RAD * d + r,
          p1 = { tinggi: hypot(L.E[0] - L.S[0], L.E[1] - L.S[1]) / LENGAN.atas },
          p2 = { tinggi: hypot(L.W[0] - L.E[0], L.W[1] - L.E[1]) / LENGAN.bawah };
        taruh('a0' + i, ...S, s, r1, d, p1);
        taruh('b0' + i, ...E, s, r2, d, p2);
        taruh('a1' + i, ...S, s, r1, d, p1);
        taruh('b1' + i, ...E, s, r2, d, p2);
      };
      const telapak = (n, jenis) => {
        const L = lengan[n],
          d = D[n];
        // Saat pergelangan berputar cepat, telapaknya tampak sedikit menyempit
        taruh(jenis + kulit, ...titik(n, L.W), s, -L.r3 * RAD * d + r, d, {
          lebar: 1 - min(0.16, abs(L.r.l) / 3200),
        });
      };
      /* Ujung lengan baju menutupi pergelangan */
      const manset = (n) => {
        const L = lengan[n],
          d = D[n];
        taruh('b2' + i, ...titik(n, L.E), s, -L.r2 * RAD * d + r, d, {
          tinggi: hypot(L.W[0] - L.E[0], L.W[1] - L.E[1]) / LENGAN.bawah,
        });
      };
      const alat = (n) => {
        const L = lengan[n];
        if (!L.alat) return;
        const a = L.r3 * RAD,
          p = [L.W[0] + sin(a) * 15, L.W[1] + cos(a) * 15];
        // Digenggam melintang: benda tegak saat tangannya mengarah ke samping
        taruh(L.alat, ...titik(n, p), s, (PI / 2 - a) * D[n] + r, 1);
      };
      const utuh = (n) => {
        ruas(n);
        alat(n);
        telapak(n, lengan[n].jenis);
        manset(n);
      };
      const bebas = SISI.filter((n) => !lengan[n].pegang),
        memegang = SISI.filter((n) => lengan[n].pegang);

      if (o.rambut === 'panjang')
        diKepala('gerai' + i, yaw * -2, 0, -q.geleng.v * RAD * 0.6, {
          lentur: { bawah: (q.juntai.v + yaw * 3) / 0.52 },
        });
      bebas.filter((n) => lengan[n].lapis < 0).forEach(utuh);

      /* Kaki: telapaknya di lantai, pinggulnya di badan, lututnya di antaranya */
      const rp = -q.tumpu.v * 0.5 * RAD, // pinggul lebih tinggi di sisi kaki tumpuan
        sepatu = (n) => {
          const k = kaki[n];
          taruh('sepatu' + i, ...keLatar([k.x, k.y - KAKI.tumit]), s * 0.98, k.r * RAD, D[n]);
        };
      // Ujung kain (rok, toga) dilihat dari pinggang, dalam ruang yang ikut berputar sebesar `sudut`
      const ujungKain = (sudut, panjang) => {
        const x = q.ujung.v - pinggul[0],
          y = (kaki.a.y + kaki.b.y) / 2 - 22 - pinggul[1];
        return { x: x * cos(sudut) + y * sin(sudut), mampat: 1 - max(0.5, y / panjang) };
      };
      if (lebat) SISI.forEach(sepatu);
      if (rapat) {
        /* Toga dan gamis: satu kain dengan badannya, lihat di bawah */
      } else if (o.rok) {
        const u = ujungKain(rp, 90);
        taruh('rok' + i, ...keLatar(pinggul), s, rp, 1, {
          lentur: { bawah: u.x / (90 / 134) ** 2, mampat: u.mampat },
        });
      } else {
        for (const n of SISI) {
          const k = kaki[n],
            px = D[n] * KAKI.pangkal[0],
            py = KAKI.pangkal[1],
            P = [pinggul[0] + px * cos(rp) - py * sin(rp), pinggul[1] + px * sin(rp) + py * cos(rp)],
            M = [k.x, k.y - KAKI.tumit],
            dx = M[0] - P[0],
            dy = M[1] - P[1],
            j = hypot(dx, dy) || 1,
            penuh = KAKI.paha + KAKI.betis,
            // Lututnya menekuk ke depan, jadi dari depan hanya sebagian yang tampak keluar
            keluarnya = sqrt(max(0, penuh * penuh - j * j)) * 0.5 * 0.46 * D[n],
            U = [P[0] + dx / 2 + (dy / j) * keluarnya, P[1] + dy / 2 - (dx / j) * keluarnya],
            bagian = (a, b, panjang) => [
              ...keLatar(a),
              s,
              atan2(-(b[0] - a[0]), b[1] - a[1]),
              1,
              { tinggi: hypot(b[0] - a[0], b[1] - a[1]) / panjang },
            ],
            paha = bagian(P, U, KAKI.paha),
            betis = bagian(U, M, KAKI.betis);
          sepatu(n);
          taruh('paha0' + i, ...paha);
          taruh('betis0' + i, ...betis);
          taruh('paha1' + i, ...paha);
          taruh('betis1' + i, ...betis);
        }
        taruh('panggul' + i, ...keLatar(pinggul), s, rp * 0.7);
      }

      const badan = {
        tinggi: 1 + 0.013 * napas,
        lebar: 1 + 0.009 * napas,
        lentur: { toleh: q.dada.v * 11, atas: q.lengkung.v * (H / DADA) ** 2 },
      };
      if (rapat) {
        const u = ujungKain(r, 90);
        badan.lentur.bawah = u.x / (90 / H) ** 2;
        badan.lentur.mampat = u.mampat;
      }
      taruh('badan' + i, ...keLatar(pinggul), s, r, 1, badan);
      if (o.kalung) taruh('kalung' + i, ...keluar(q.dada.v * 5, -240), s, r * 0.4 + q.kalung.v * RAD);

      /* Kepala menoleh: bagian tengahnya bergeser lebih jauh daripada tepinya, seperti bola */
      diKepala('kepala' + i, 0, 0, 0, {
        lentur: { toleh: yaw * tolehMaks * 0.72, dongak: dongak * 5, bawah: q.juntai.v / 0.24 },
      });
      const lx = yaw * tolehMaks,
        ly = dongak * 6.5,
        sempit = 1 - 0.09 * abs(yaw),
        ringkas = { lebar: sempit },
        jeling = jepit(-1, 1, q.mata.v - q.tengok.v) * 4.2,
        // 0 terbuka, 1 terpejam
        pejam = kedip < 0.19 ? sin((min(kedip, 0.19) / 0.19) * PI) : 0,
        tawa = jepit(0, 1, q.tawa.v);
      if (tawa > 0.55) diKepala('tawa' + i, lx, ly + 5, 0, { lebar: sempit, tinggi: 0.3 + 0.7 * tawa });
      else if (pejam > 0.62) diKepala('kedip' + i, lx, ly + 5, 0, ringkas);
      else
        diKepala('mata' + i, lx + jeling, ly + 5, 0, {
          lebar: sempit,
          tinggi: (1 - pejam * 0.8) * (1 - tawa),
        });
      diKepala('wajah' + i, lx * 1.06, ly, 0, ringkas);
      diKepala('alis' + i, lx, ly - q.alis.v * 5 + pejam * 1.2, 0, ringkas);
      const m = jepit(0, 1.1, q.mulut.v);
      diKepala('mulut', lx, ly + 28, 0, {
        tinggi: 0.6 + 0.42 * m,
        lebar: (0.88 + 0.12 * m + 0.1 * q.lebar.v) * sempit,
      });
      if (o.topi && mau.topi !== 0) diKepala(o.topi, yaw * 3.5, -66 + dongak * 2);

      bebas.filter((n) => !lengan[n].lapis).forEach(utuh);
      for (const n of memegang) {
        ruas(n);
        if (lengan[n].jenis !== 'kepal') {
          telapak(n, 'jepit');
          manset(n);
        }
      }
      if (o.bawa) {
        const [X, Y, sudut] = this.bawaan();
        if (o.bawa.gambar) o.bawa.gambar(g, this, t);
        else taruh(o.bawa.n, X, Y, s, sudut * RAD);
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
