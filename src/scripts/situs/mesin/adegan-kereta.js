/* Adegan kereta.
   Langit, awan, gunung, sawah, rel, dan kereta digambar mesin.js di satu kanvas,
   dengan ketajaman penuh sesuai layar.
   Satuan k = lebar satu meter di layar, dalam piksel CSS. */
import { Mesin } from './mesin.js';

const { jepit, sisa, warna, campur, muat, PANJANG } = Mesin;

const SIANG = ['#d9e0fb', '#e9ebfa', '#ffe9da'].map(warna),
  MALAM = ['#46427e', '#7768ab', '#f0b3b0'].map(warna),
  BATAS = [0, 0.43, 0.81];
const RUMPUT = warna('#7d9a3f'),
  GELAP_ALAM = warna('#54518a'),
  GELAP_REL = warna('#5a5790'),
  PUTIH = [1, 1, 1];
const PANTUL = [
  [warna('#cfe0f6'), warna('#f0b9b4')],
  [warna('#5d7a3c'), warna('#3a3f66')],
];
const METER = 6.5 / 40; // meter di layar untuk tiap satuan jarak

export const AdeganKereta = function (kartu, kanvas, sorot, lapor) {
  const kurang = matchMedia('(prefers-reduced-motion: reduce)'),
    hp = matchMedia('(max-width:719.98px)');
  let mesin = Mesin.buat(kanvas);
  const kereta = Mesin.Rangkaian(-1);
  if (!mesin) {
    const baru = kanvas.cloneNode();
    kanvas.replaceWith(baru);
    kanvas = baru;
    mesin = Mesin.cadangan(kanvas);
  }

  const tx = {},
    muncul = {};
  let w = 0,
    h = 0,
    k = 40,
    rem = 1,
    pw = 0,
    ph = 0;
  let tuas = 2,
    v = 0,
    jarak = 0,
    malam = 0,
    keMalam = 0,
    tujuan = -1,
    kmj = -1;
  let pan = 0,
    panKe = 0,
    buka = 0,
    henti = -1,
    seret = null; // kamera menyusuri rangkaian, dalam meter: 0 = lokomotif
  let angin = 0,
    berasap = false;
  let terlihat = true,
    kotor = true,
    jalan = 0,
    t0 = 0,
    gema = 0,
    sorotLama = '',
    paket = '';

  const penjaga = Mesin.Penjaga(() => ukur());

  /* Gambar 4K hanya diunduh oleh layar yang memang membutuhkannya */
  async function ambil() {
    const besar = k * Math.min(3, devicePixelRatio || 1) > 58 && mesin.maks >= 8000,
      p = besar ? '-4k' : '';
    if (paket === '-4k' || paket === (p || 'biasa')) return;
    paket = p || 'biasa';
    await Promise.all(
      [
        ['gunung', 1, p],
        ['sawah', 1, p],
        ['rel', 1, p],
        ['kabur', 1, ''],
        ['awan', 1, ''],
        ['roda', 0, ''],
        ['jendela', 0, p],
        ['boge', 0, p],
        ['badan', 0, p],
      ].map(async ([n, ulang, akhir]) => {
        const dari = mesin;
        let img;
        try {
          img = await muat('/img/' + n + akhir + '.webp');
        } catch (e) {
          console.warn('Gambar tidak termuat:', n);
          return;
        }
        try {
          const t = await dari.tekstur(img, ulang);
          if (dari !== mesin) return;
          tx[n] = t;
          if (muncul[n] === undefined) muncul[n] = 0;
          kotor = true;
          nyala();
        } catch (e) {
          if (dari === mesin && dari.gpu) pakai2D();
        }
      }),
    );
  }

  /* Kalau GPU menolak gambarnya (misalnya halaman dibuka langsung dari file), pindah ke kanvas 2D */
  function pakai2D() {
    const baru = kanvas.cloneNode();
    kanvas.replaceWith(baru);
    pengamat.disconnect();
    kanvas = baru;
    mesin = Mesin.cadangan(kanvas);
    Object.keys(tx).forEach((n) => delete tx[n]);
    paket = '';
    pw = ph = 0;
    amati();
    ukur();
  }

  function ukur() {
    const s = getComputedStyle(document.documentElement);
    rem = parseFloat(s.fontSize) / 16;
    w = kartu.clientWidth;
    h = kartu.clientHeight;
    if (!w || !h) return;
    k = jepit(16 * rem, 40 * rem, hp.matches ? Math.min(h / 27, w / 19.5) : Math.min(w / 28, h / 15));
    const d = Math.min(3, devicePixelRatio || 1),
      pas = (asli, hitung) => Math.round((Math.abs(asli - hitung) < 2 ? asli : hitung) * penjaga.skala);
    const a = pas(pw, w * d),
      b = pas(ph, h * d); // ukuran piksel asli layar, supaya satu titik gambar jatuh tepat di satu piksel
    if (kanvas.width !== a || kanvas.height !== b) {
      kanvas.width = a;
      kanvas.height = b;
    }
    Object.assign(sorot.style, {
      left: kiri() + 'px',
      bottom: 0.77 * k + 'px',
      width: PANJANG * k + 'px',
      height: 4.7 * k + 'px',
    });
    if (!buka)
      pan = titik(2); // siap di gerbong belakang sebelum gambar kereta termuat
    else if (!seret) {
      const p = panKe;
      panKe = titik(henti);
      if (pan === p) pan = panKe;
    }
    kotor = true;
    gambar(performance.now() / 1000);
    ambil();
    nyala();
  }
  const kiri = () => (hp.matches ? 1.2 : 3.4) * k;

  /* Tempat kamera berhenti: lokomotif (-1), lalu tiap gerbong di tengah kartu */
  const titik = (i) => (i < 0 ? 0 : 26.95 + 20.9 * i - (w / 2 - kiri()) / k + (hp.matches ? 0 : 2.6));
  function ke(i) {
    henti = i;
    panKe = titik(i);
    if (kurang.matches) pan = panKe;
    nyala();
  }
  const pulang = () => {
    if (buka < 1 || henti >= 0) {
      buka = 1;
      ke(-1);
    }
  };

  function gambar(t) {
    if (!w) return;
    const m = Mesin.halus(malam),
      g = k / 40,
      H = hp.matches,
      laju = v * METER;
    const alam = campur(PUTIH, GELAP_ALAM, m),
      besi = campur(PUTIH, GELAP_REL, m);
    const lapis = (n, geser, lebar, bawah, tinggi, o) => {
      const pudar = (o.pudar === undefined ? 1 : o.pudar) * muncul[n];
      if (tx[n] && pudar > 0.004)
        mesin.gambar(tx[n], 0, h - bawah - tinggi, w, tinggi, {
          ...o,
          pudar,
          petak: [-sisa(geser, lebar) / lebar, w / lebar],
        });
    };
    mesin.mulai(w, h);
    mesin.langit(
      w,
      h,
      SIANG.map((c, i) => campur(c, MALAM[i], m).map((x, q) => x * alam[q])),
      BATAS,
      alam,
    );
    lapis('awan', angin * k + jarak * 0.02 * g - pan * k * 0.006, 52 * k, h - 9.5 * k, 9.5 * k, {
      celup: alam,
      pudar: 0.9 - 0.45 * m,
    });
    lapis('gunung', jarak * 0.07 * g - pan * k * 0.011 + (H ? -2 : 7) * k, 35 * k, 6.6 * k, 7 * k, {
      celup: alam,
    });
    mesin.blok(
      0,
      h - 4.7 * k,
      w,
      4.7 * k,
      RUMPUT.map((x, q) => x * alam[q]),
      alam,
    );
    lapis('sawah', jarak * 0.95 * g - pan * k * 0.146, 36 * k, (H ? 0.9 : 0.35) * k, 10.8 * k, {
      celup: alam,
    });
    mesin.rata(0, 0, w, h, alam);
    lapis('rel', jarak * METER * k - pan * k, 18 * k, 0, k, { celup: besi });
    lapis('kabur', jarak * METER * k - pan * k, 18 * k, 0, k, {
      pudar: jepit(0, 1, (v - 25) / 45),
      celup: besi,
    });
    mesin.rata(0, h - k, w, k, besi);

    const x = kiri() - pan * k,
      goyang = kereta.ayun * k;
    if (tx.badan && x < w)
      kereta.gambar(mesin, tx, x, h - 0.77 * k, k, w, {
        terang: 1 - 0.28 * m,
        pekat: 1 - 0.05 * m,
        pudar: muncul.badan,
        nyala: m,
        siang: 1 - 0.8 * m,
        laju,
        lewat: -jarak * METER,
        pantul: [campur(...PANTUL[0], m), campur(...PANTUL[1], m)],
      });
    if (m > 0 || gema > 0) {
      const s = `translate3d(${(-pan * k).toFixed(1)}px,${goyang.toFixed(2)}px,0)`;
      if (s !== sorotLama) sorot.style.transform = sorotLama = s;
    }
  }

  /* Saat halaman dibuka, kamera menyusuri rangkaian dari gerbong paling belakang sampai lokomotif */
  function kameraJalan(dt) {
    if (seret) return;
    if (buka < 1) {
      buka = Math.min(1, buka + dt / 5.4);
      pan = titik(2) * (1 - buka * buka * (3 - 2 * buka));
      return;
    }
    pan += (panKe - pan) * (1 - Math.exp(-dt * 5));
    if (Math.abs(panKe - pan) < 0.004) pan = panKe;
  }

  /* Rangkaian bisa digeser dengan jari atau tetikus, lalu berhenti di gerbong terdekat */
  kartu.addEventListener('pointerdown', (e) => {
    if (!e.button && e.isPrimary)
      seret = { x: e.clientX, mulai: pan, laju: 0, lx: e.clientX, lt: e.timeStamp, jalan: false };
  });
  kartu.addEventListener('pointermove', (e) => {
    const s = seret;
    if (!s || !e.isPrimary) return;
    if (!s.jalan) {
      if (Math.abs(e.clientX - s.x) < 6) return;
      s.jalan = true;
      s.x = e.clientX;
      s.mulai = pan;
      buka = 1;
      kartu.setPointerCapture(e.pointerId);
      kartu.classList.add('tarik');
    }
    const p = s.mulai - (e.clientX - s.x) / k,
      b = titik(2);
    pan = p < 0 ? p * 0.3 : p > b ? b + (p - b) * 0.3 : p;
    const lama = e.timeStamp - s.lt;
    if (lama > 0) {
      s.laju = s.laju * 0.6 + ((s.lx - e.clientX) / k / lama) * 0.4;
      s.lx = e.clientX;
      s.lt = e.timeStamp;
    }
    nyala();
  });
  const lepas = (e) => {
    const s = seret;
    seret = null;
    if (!s) return;
    if (!s.jalan) {
      nyala();
      return;
    }
    kartu.classList.remove('tarik');
    const arah = pan + (e.timeStamp - s.lt < 80 ? s.laju * 260 : 0),
      dekat = [-1, 0, 1, 2].sort((a, b) => Math.abs(titik(a) - arah) - Math.abs(titik(b) - arah))[0],
      jauh = pan - s.mulai,
      lama = henti;
    ke(dekat === henti && Math.abs(jauh) * k > 44 ? jepit(-1, 2, henti + Math.sign(jauh)) : dekat); // tarikan pendek pun sudah cukup
    if (henti !== lama && lapor.gerbong) lapor.gerbong(henti);
  };
  kartu.addEventListener('pointerup', lepas);
  kartu.addEventListener('pointercancel', lepas);

  function langkah(ms) {
    jalan = 0;
    if (!terlihat) return;
    const lama = ms - t0,
      dt = Math.min(0.05, lama / 1000);
    t0 = ms;
    const ke = tuas * 15;
    v += (ke - v) * Math.min(1, dt * (ke < v ? 1.5 : 0.85));
    if (Math.abs(ke - v) < 0.15) v = ke;
    jarak += v * dt;
    angin += dt * 0.22;
    if (tx.badan) kameraJalan(dt);
    berasap =
      kereta.maju(dt, v * METER * dt, v * METER, tuas ? 0.25 + tuas / 11 : 0, ms / 1000, kurang.matches) &&
      tx.badan;
    malam += jepit(-dt / 0.8, dt / 0.8, keMalam - malam);
    gema = Math.max(0, gema - dt);
    let naik = false;
    for (const n in muncul)
      if (muncul[n] < 1) {
        muncul[n] = Math.min(1, muncul[n] + dt / 0.35);
        naik = true;
      }
    gambar(ms / 1000);
    kotor = false;
    const b = Math.round(v);
    if (b !== kmj) lapor.laju((kmj = b));
    const q = Math.floor(jarak / 900) % lapor.jumlah;
    if (q !== tujuan) lapor.tujuan((tujuan = q));
    if (v > 0) penjaga.catat(lama);
    if (
      v > 0 ||
      ke > 0 ||
      berasap ||
      (tx.badan && !seret && (buka < 1 || pan !== panKe)) ||
      malam !== keMalam ||
      naik ||
      gema > 0
    )
      nyala(true);
  }
  /* Saat kereta berhenti atau adegan tidak terlihat, tidak ada yang digambar */
  function nyala(lanjut) {
    if (jalan || !terlihat) return;
    if (!lanjut) t0 = performance.now();
    jalan = requestAnimationFrame(langkah);
  }

  new IntersectionObserver((e) => {
    terlihat = e[e.length - 1].isIntersecting;
    penjaga.ulang();
    if (terlihat) nyala();
    else if (w) {
      buka = henti < 0 && !pan ? buka : 1;
      henti = -1;
      pan = panKe = 0;
    }
  }).observe(kartu);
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
  kanvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  kanvas.addEventListener('webglcontextrestored', () => {
    mesin = Mesin.buat(kanvas);
    paket = '';
    Object.keys(tx).forEach((n) => delete tx[n]);
    ukur();
  });

  if (kurang.matches) {
    buka = 1;
    tuas = 0;
  }
  ukur();
  return {
    tuas(n) {
      if (n !== tuas) pulang();
      tuas = n;
      nyala();
    },
    malam(b) {
      keMalam = b ? 1 : 0;
      nyala();
    },
    gema() {
      pulang();
      gema = 1.1;
      sorotLama = '';
      nyala();
    },
    diam: kurang.matches,
    get keadaan() {
      return {
        mesin: mesin.gpu ? 'gpu' : '2d',
        v,
        jarak,
        skala: penjaga.skala,
        pan,
        henti,
        buka,
        lebar: kanvas.width,
        tinggi: kanvas.height,
        k,
        paket,
      };
    },
  };
};
