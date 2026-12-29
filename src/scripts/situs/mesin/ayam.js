/* Ayam broiler di peron: berjalan, mematuk, menengok, dan mengepak saat keretanya datang.
   Satuannya sama dengan orang: poros badan di tengah perutnya, menghadap ke kanan, telapak kaki 62 di bawahnya. */
const G = '#26140f',
  PUTIH = '#fffdf7',
  KREM = '#eadfcb',
  JINGGA = '#f29a2e',
  MERAH = '#d8322b',
  garis = `stroke="${G}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const { sin, cos, max, min, abs, PI, random } = Math;
const sisa = (x, n) => ((x % n) + n) % n;

export const GAMBAR_AYAM = {
  ayamBadan: {
    kotak: [-84, -66, 150, 120],
    svg: `<path d="M-46-14C-62-20-78-34-78-52C-68-54-60-50-56-46C-58-54-56-60-50-62C-42-56-36-46-32-36C-16-34 4-40 24-38C48-34 60-14 58 8C55 34 30 48 0 48C-32 48-52 24-46-14Z" fill="${PUTIH}" ${garis}/><path d="M-44 6C-38 28-20 38 2 38C26 38 46 26 54 4C56 32 30 46 0 46C-28 46-46 30-44 6Z" fill="${KREM}"/><path d="M-60-42C-54-34-48-26-44-18M-46-50C-42-42-38-34-34-28" fill="none" stroke="${G}" stroke-width="2.600" stroke-linecap="round" opacity=".55"/><path d="M34 14C37 19 41 19 44 14M22 24C25 29 29 29 32 24M38 28C41 32 44 32 47 27" fill="none" stroke="${G}" stroke-width="2.400" stroke-linecap="round" opacity=".45"/>`,
  },
  ayamSayap: {
    kotak: [-66, -20, 84, 56],
    svg: `<path d="M12-8C6-18-14-16-28-10C-42-4-54 4-60 14C-52 16-48 15-44 14C-48 20-48 22-48 25C-40 25-34 22-30 19C-32 24-31 27-29 30C-10 28 12 14 12-8Z" fill="${PUTIH}" ${garis}/><path d="M-40 11C-30 9-22 5-16 0M-26 17C-16 14-8 9-3 3" fill="none" stroke="${G}" stroke-width="2.600" stroke-linecap="round" opacity=".5"/>`,
  },
  ayamKepala: {
    kotak: [-30, -92, 86, 110],
    svg: `<path d="M-10-66C-18-78-10-88-2-80C-2-92 12-92 13-80C20-88 30-80 26-66Z" fill="${MERAH}" ${garis}/><path d="M26-50L46-43C40-37 32-35 24-36Z" fill="${JINGGA}" ${garis}/><path d="M23-36C32-36 34-24 28-18C22-14 16-20 17-30Z" fill="${MERAH}" ${garis}/><path d="M-24 6C-26-12-18-28-15-44C-14-62-2-72 10-70C26-68 32-54 27-42C24-32 26-14 30 2C20 14-12 16-24 6Z" fill="${PUTIH}" stroke="none"/><path d="M-24 4C-25-12-18-28-15-44C-14-62-2-72 10-70C26-68 32-54 27-42C24-32 26-14 30 0" fill="none" ${garis}/><circle cx="12" cy="-50" r="4.800" fill="${G}"/><circle cx="13.800" cy="-52" r="1.700" fill="#fff"/><path d="M-4-40C0-36 6-36 10-39" fill="none" stroke="#f0a08c" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  },
  ayamMata: {
    kotak: [2, -60, 20, 18],
    svg: `<circle cx="12" cy="-50" r="7" fill="${PUTIH}"/><path d="M6-50C9-46 15-46 18-50" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round"/>`,
  },
  ayamKaki: {
    kotak: [-18, -6, 40, 44],
    svg: `<path d="M0 0V26M0 27L16 31M0 27L13 34M0 27L-10 32" fill="none" stroke="${G}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0V26M0 27L16 31M0 27L13 34M0 27L-10 32" fill="none" stroke="${JINGGA}" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  bulu: {
    kotak: [-14, -8, 28, 16],
    svg: `<path d="M-11 4C-6-6 6-7 12-3C6 3-4 6-11 4Z" fill="#fff" stroke="${G}" stroke-width="2" stroke-linejoin="round" opacity=".95"/>`,
  },
};

/* Satu ayam pada letak (X, Y) = tengah perutnya. `p`: patuk 0..1, maju: kepala maju mundur, kepak: sudut sayap */
export function gambarAyam(g, X, Y, s, hadap, p = {}) {
  // `hadap` -1 (kiri) sampai 1 (kanan). Saat berbalik, badannya menyempit dulu seperti benda yang berputar.
  const balik = hadap < 0 ? -1 : 1,
    lebar = max(0.5, abs(hadap)),
    c = p.condong || 0,
    r = c * balik,
    titik = (x, y) => [X + (x * cos(c) - y * sin(c)) * s * balik * lebar, Y + (x * sin(c) + y * cos(c)) * s],
    leher = (p.leher || 0) * balik + r,
    bagian = (n, x, y, putar) => g.taruh(n, ...titik(x, y), s, putar, balik, { lebar });
  if (p.kepak) bagian('ayamSayap', 14, -12, r + (p.kepak * 0.82 + 0.1) * balik);
  bagian('ayamBadan', 0, 0, r);
  const [lx, ly] = [24 + (p.maju || 0), -20 + (p.turun || 0)];
  bagian('ayamKepala', lx, ly, leher);
  if (p.kedip) bagian('ayamMata', lx, ly, leher);
  bagian('ayamSayap', 8, -8, r + (p.kepak || 0) * balik);
}

/* Ayam yang berkeliaran di antara x0 dan x1 */
export function Ayam({ x0, x1, j, x, s = 1, awal = 0 }, besar, lantai) {
  const S = besar(j) * s,
    Y0 = lantai(j);
  let arah = awal % 2 ? -1 : 1,
    laku = 'diam',
    sisaWaktu = 0.5 + awal * 0.6,
    t = awal * 3.1,
    langkah = 0,
    putar = arah,
    kuat = 0,
    patuk = 0,
    kepak = 0,
    kepala = 0,
    jumpa = 0,
    kedip = 1.5,
    sudahKaget = false;
  const bulu = [];
  const pilih = () => {
    const u = random();
    if (u < 0.5) {
      laku = 'jalan';
      sisaWaktu = 1.4 + random() * 2.4;
      if (x < x0 + 40) arah = 1;
      else if (x > x1 - 40) arah = -1;
      else if (random() < 0.45) arah = -arah;
    } else if (u < 0.85) {
      laku = 'patuk';
      sisaWaktu = 1.1 + random() * 1.4;
    } else {
      laku = 'diam';
      sisaWaktu = 0.7 + random();
    }
  };
  return {
    j,
    langkah(dt, fase) {
      t += dt;
      sisaWaktu -= dt;
      kedip -= dt;
      if (kedip < 0) kedip = 1.4 + random() * 3;
      // Kereta baru berhenti: kaget sebentar, mengepak sambil melompat kecil
      if (fase === 'bertemu' && !sudahKaget) {
        sudahKaget = true;
        laku = 'kepak';
        sisaWaktu = 1.25 + awal * 0.25;
        for (let n = 0; n < 5; n++)
          bulu.push({
            x: x + (random() - 0.5) * 60,
            y: -70 - random() * 40,
            u: -random() * 0.5,
            a: random() * 6,
          });
      } else if (fase !== 'bertemu') sudahKaget = false;
      if (sisaWaktu < 0) pilih();
      const jalan = laku === 'jalan' ? 1 : 0;
      kuat += (jalan - kuat) * (1 - Math.exp(-dt * 9));
      if ((arah > 0 && x > x1) || (arah < 0 && x < x0)) arah = -arah;
      x += arah * 62 * S * kuat * dt;
      langkah += dt * 9.4 * kuat;
      putar += (arah - putar) * (1 - Math.exp(-dt * 20));
      const p = laku === 'patuk' ? max(0, sin(min(1, max(0, sisa(t, 0.62) / 0.42)) * PI)) * 0.45 + 0.55 : 0;
      patuk += (p - patuk) * (1 - Math.exp(-dt * (p ? 16 : 10)));
      const k = laku === 'kepak' ? 0.75 + 0.75 * sin(t * 27) : 0;
      kepak += (k - kepak) * (1 - Math.exp(-dt * 34));
      jumpa += ((laku === 'kepak' ? abs(sin(t * 7.5)) * 30 : 0) - jumpa) * (1 - Math.exp(-dt * 20));
      // Kepala ayam diam di tempat selagi badannya maju, lalu menyusul cepat
      const q = sisa(langkah / PI, 1),
        k1 = q < 0.68 ? 7 - (q / 0.68) * 14 : -7 + ((q - 0.68) / 0.32) * 14;
      kepala += (k1 * kuat - kepala) * (1 - Math.exp(-dt * 40));
      for (const b of bulu) {
        b.u += dt;
        if (b.u > 0) b.y += (26 + 10 * sin(b.u * 4)) * dt;
      }
      while (bulu.length && bulu[0].u > 3) bulu.shift();
    },
    gambar(g) {
      const balik = putar < 0 ? -1 : 1,
        naik = abs(sin(langkah)) * 4 * kuat + jumpa,
        Y = Y0 - (62 + naik) * S;
      g.bayang(x, Y0, 62 * S * (1 - jumpa / 120), 11 * S, 0.6);
      for (const n of [1, 0]) {
        const f = langkah + n * PI,
          ayun = sin(f) * 0.5 * kuat,
          angkat = max(0, cos(f)) * 11 * kuat;
        g.taruh('ayamKaki', x + (n ? 10 : -8) * S * balik, Y + (32 - angkat) * S, S, -ayun * balik, balik, {
          tinggi: 0.94,
        });
      }
      gambarAyam(g, x, Y, S, putar, {
        condong: patuk * 0.42 + sin(langkah * 2) * 0.03 * kuat - kepak * 0.1,
        leher: patuk * 1.42 - kepak * 0.1,
        maju: kepala + patuk * 6,
        turun: patuk * 8,
        kepak,
        kedip: kedip < 0.12,
      });
      for (const b of bulu)
        if (b.u > 0)
          g.taruh(
            'bulu',
            b.x + sin(b.u * 3 + b.a) * 16 * S,
            Y0 + min(-4, b.y) * S,
            S,
            sin(b.u * 3 + b.a) * 0.8,
            1,
            {
              pudar: min(1, (3 - b.u) * 1.5),
            },
          );
    },
  };
}
