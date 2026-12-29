/* Orang-orang di peron. Gambarnya (orang-gambar.js) dijadikan satu tekstur, lalu tiap bagian badan digambar oleh mesin
   yang sama dengan keretanya. Dengan begitu mereka ikut cahaya, kamera, dan pergantian stasiun, dan tetap ringan.
   Kerangkanya di orang-tulang.js, kegiatannya di orang-rombongan.js.
   Letaknya memakai satuan gambar latar: x = tengah badan, j = jarak dari kamera dalam meter (makin jauh makin kecil). */
import { GAMBAR_AYAM } from './ayam.js';
import { TANGAN, lengan, tangan } from './lengan-gambar.js';
import { BENDA, MULUT, badan } from './orang-gambar.js';
import { Mesin } from './mesin.js';
import { ROMBONGAN, besar, lantai } from './orang-rombongan.js';
import { Tulang } from './orang-tulang.js';

export { ROMBONGAN };
const RAD = Math.PI / 180,
  { sin, cos, max, min, abs } = Math;

/* ---- Tekstur ---- */
/* Semua bagian ditata berjajar di satu gambar. Ukurannya mengikuti layar, jadi tetap tajam di 4K. */
const SELA = 5,
  LEBAR = 1500;
function tata(r) {
  const isi = {};
  const tambah = (n, b) => (isi[n] ??= { ...b });
  r.orang.forEach((o, i) => {
    const l = { ...badan(o), ...lengan(o) };
    for (const n in l) tambah(n + i, l[n]);
    for (const n in TANGAN) tambah(n + '_' + o.kulit, tangan(n, o.kulit));
  });
  tambah('mulut', MULUT);
  for (const n in BENDA) tambah(n, BENDA[n]);
  if (r.hewan) for (const n in GAMBAR_AYAM) tambah(n, GAMBAR_AYAM[n]);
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
/* logo: alamat logo tempatnya, dipasang di bendera dan jaket (bagian yang punya `cap`) */
export async function gambarRombongan(nama, skala, maks, logo) {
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
    const c = k.getContext('2d');
    c.drawImage(img, 0, 0, w, h);
    const cap = logo && (await Mesin.muat(logo).catch(() => null));
    if (cap) {
      c.imageSmoothingQuality = 'high';
      for (const { cap: a, di, kotak } of Object.values(isi)) {
        if (!a) continue;
        const [x, y, r] = a, // titik tengah dan jari-jari tempatnya
          q = min((2 * r) / cap.naturalWidth, (2 * r) / cap.naturalHeight) * s,
          lb = cap.naturalWidth * q,
          tb = cap.naturalHeight * q;
        c.drawImage(cap, (di[0] - kotak[0] + x) * s - lb / 2, (di[1] - kotak[1] + y) * s - tb / 2, lb, tb);
      }
    }
    const petak = {};
    for (const [n, b] of Object.entries(isi)) {
      const [px, py, lb, tb] = b.kotak;
      petak[n] = {
        uv: [(b.di[0] * s) / w, (b.di[1] * s) / h, (lb * s) / w, (tb * s) / h],
        px,
        py,
        w: lb,
        h: tb,
        // Titik yang tidak ikut bergeser dan jangkauannya, sebagai bagian dari kotaknya
        lentur: b.pusat && [(b.pusat[0] - px) / lb, (b.pusat[1] - py) / tb, lb / b.pusat[2], tb / b.pusat[3]],
      };
    }
    return { kanvas: k, petak };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---- Rombongan yang sedang berdiri di satu stasiun ---- */
const JEDA_RIANG = 1.5;
export function Rombongan(nama, tekstur, petak) {
  const r = ROMBONGAN[nama],
    orang = r.orang.map((o, i) => Tulang(o, i, besar(o.j), lantai(o.j))),
    hewan = (r.hewan || []).map((buat) => buat());
  // Yang jauh digambar lebih dulu. Isi layar dan papan ikut digambar bersama bendanya, jadi tangan selalu di depannya.
  const urut = [
    ...orang.map((p) => ({ j: p.o.j, gambar: () => p.gambar(g) })),
    ...hewan.map((h) => ({ j: h.j, gambar: () => h.gambar(g) })),
    ...(r.benda || []).map((b) => ({ j: b.j, gambar: () => gambarBenda(b) })),
  ].sort((a, b) => b.j - a.j);
  let t = 0,
    tiba = -1,
    m,
    kam,
    dasar;
  const kegiatan = () => (tiba < 0 ? -1 : tiba - (nama === 'wisuda' ? 0 : JEDA_RIANG));

  const g = {
    /* Satu bagian: poros di (x, y) dalam satuan latar, diputar, dan bila perlu dicerminkan.
       lentur: { toleh, dongak, atas, bawah, mampat } dalam satuan orang, mengelilingi `pusat` bagian itu (lihat badan) */
    taruh(n, x, y, s, sudut = 0, balik = 1, o = {}) {
      const p = petak[n];
      if (!p) return;
      const c = cos(sudut),
        d = sin(sudut),
        sx = s * (o.lebar ?? 1),
        sy = s * (o.tinggi ?? 1),
        dx = (p.px + p.w / 2) * sx * balik,
        dy = (p.py + p.h / 2) * sy,
        [u, v, uw, vh] = p.uv,
        l = p.lentur && o.lentur;
      m.bagian(
        tekstur,
        balik < 0 ? [u + uw, v, -uw, vh] : [u, v, uw, vh],
        (x + dx * c - dy * d - kam.X0) * kam.k + kam.geser,
        (y + dx * d + dy * c - kam.Y0) * kam.k,
        p.w * sx * kam.k,
        p.h * sy * kam.k,
        c,
        d,
        o.celup ? dasar.celup.map((q, i) => q * o.celup[i]) : dasar.celup,
        dasar.pudar * (o.pudar ?? 1),
        l && {
          geser: [
            (l.toleh || 0) * sx * kam.k,
            (l.dongak || 0) * sy * kam.k,
            (l.atas || 0) * sx * kam.k,
            (l.bawah || 0) * sx * kam.k,
          ],
          pusat: p.lentur,
          mampat: l.mampat,
        },
      );
    },
    bayang(x, y, lebar, tinggi, kuat) {
      m.bola(
        (x - kam.X0) * kam.k + kam.geser,
        (y - kam.Y0) * kam.k,
        lebar * kam.k,
        dasar.teduh,
        kuat * dasar.pudar,
        1,
        tinggi * kam.k,
      );
    },
    orang: (i) => orang[i],
    semua: (f) => orang.forEach(f),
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
    /* Lampu kilat dari ponsel yang dipegang orang ke-i */
    kilat(i, q) {
      const [x, y] = orang[i].bawaan(0, -14),
        X = (x - kam.X0) * kam.k + kam.geser,
        Y = (y - kam.Y0) * kam.k;
      m.bola(X, Y, (120 + 420 * q) * kam.k, [1, 1, 1], 0.95 * q * dasar.pudar, 0);
      m.bola(X, Y, 70 * kam.k, [1, 1, 1], q * dasar.pudar, 0);
    },
  };
  function gambarBenda(b) {
    const n = kegiatan();
    if (b.gambar) return b.gambar(g, n);
    const s = besar(b.j),
      Y = lantai(b.j);
    g.bayang(b.x, Y, 130 * s, 18 * s, 0.5);
    g.taruh(b.n, b.x, Y, s, 0, 1, b);
    if (b.isi)
      b.isi(g, n, (nama, x, y, o = {}) =>
        g.taruh(nama, b.x + x * s, Y + y * s, s, (o.putar || 0) * RAD, 1, o),
      );
  }

  /* fase: 'menunggu' (kereta datang), 'bertemu' (kereta berhenti), 'berpisah' (kereta berangkat) */
  function langkah(dt, fase) {
    t += dt;
    tiba = fase === 'bertemu' ? max(0, tiba) + dt : -1;
    const n = kegiatan();
    for (const p of orang) {
      const { o, i } = p,
        pose =
          fase !== 'bertemu' ? o.sapa(t, i) : n < 0 && o.riang ? o.riang(t, i) : o.gerak(t, max(0, n), i);
      for (let sisa = dt; sisa > 1e-6; sisa -= 1 / 90) p.langkah(min(sisa, 1 / 90), t, pose);
    }
    for (const h of hewan) h.langkah(dt, fase);
  }
  return {
    nama,
    langkah,
    /* Tanpa gerakan: langsung ke pose akhirnya */
    diamkan() {
      for (let i = 0; i < 260; i++) langkah(1 / 60, 'bertemu');
    },
    gambar(mesin, kamera, cahaya) {
      m = mesin;
      kam = kamera;
      dasar = cahaya;
      for (const u of urut) u.gambar();
      if (r.setiap) r.setiap(g, kegiatan(), t);
    },
    /* Untuk pemeriksaan: seberapa jauh tangan dari benda yang dipegangnya */
    periksa: () =>
      orang.flatMap((p) =>
        ['a', 'b'].filter((s) => p.lengan[s].pegang).map((s) => [p.i, s, +p.lengan[s].lebih.toFixed(1)]),
      ),
  };
}
