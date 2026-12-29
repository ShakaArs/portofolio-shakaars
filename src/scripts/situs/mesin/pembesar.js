/* Pembesar foto: cubit atau putar roda tetikus untuk memperbesar, seret untuk melihat bagian lain,
   ketuk dua kali untuk masuk dan keluar, geser atau tekan panah untuk ganti foto, Esc untuk menutup. */

const jepit = (a, b, x) => Math.max(a, Math.min(b, x)),
  MAKS = 5;

export const Pembesar = function (kotak, ganti) {
  const diam = matchMedia('(prefers-reduced-motion: reduce)'),
    q = (n) => kotak.querySelector('[data-z=' + n + ']'),
    panggung = q('panggung'),
    gambar = q('gambar');
  let daftar = [],
    i = 0,
    s = 1,
    x = 0,
    y = 0,
    asal = null,
    jari = new Map(),
    g = null,
    ketuk = { t: 0, x: 0, y: 0 },
    antre = 0;

  /* Ukuran foto saat pas di layar, lalu batas geserannya untuk perbesaran saat ini */
  function pas() {
    const W = panggung.clientWidth,
      H = panggung.clientHeight,
      r = (gambar.naturalWidth || 3) / (gambar.naturalHeight || 2),
      w = Math.min(W, H * r);
    return { W, H, w, h: w / r };
  }
  function batasi() {
    const { W, H, w, h } = pas(),
      a = Math.max(0, (w * s - W) / 2),
      b = Math.max(0, (h * s - H) / 2);
    x = jepit(-a, a, x);
    y = jepit(-b, b, y);
  }
  function pasang(halus) {
    gambar.classList.toggle('halus', !!halus && !diam.matches);
    gambar.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
    q('kurang').disabled = s <= 1.01;
    q('tambah').disabled = s >= MAKS - 0.01;
    panggung.classList.toggle('besar', s > 1.01);
  }
  /* Memperbesar dengan titik yang ditunjuk tetap di tempatnya */
  function zum(baru, px, py, halus) {
    const r = panggung.getBoundingClientRect(),
      cx = (px === undefined ? r.left + r.width / 2 : px) - r.left - r.width / 2,
      cy = (py === undefined ? r.top + r.height / 2 : py) - r.top - r.height / 2,
      t = jepit(1, MAKS, baru),
      k = t / s;
    x = cx - (cx - x) * k;
    y = cy - (cy - y) * k;
    s = t;
    batasi();
    pasang(halus);
  }
  function isi(n, arah) {
    i = (n + daftar.length) % daftar.length;
    s = 1;
    x = y = 0;
    const f = daftar[i],
      ini = i;
    gambar.src = f.kecil;
    gambar.alt = f.ket; // yang kecil dulu karena sudah ada, lalu yang tajam menyusul
    const besar = new Image();
    besar.src = f.besar;
    besar.decode().then(
      () => {
        if (ini === i && kotak.open && daftar[i] === f) gambar.src = besar.src;
      },
      () => {},
    );
    q('ket').textContent = f.ket;
    q('hitung').textContent = i + 1 + ' dari ' + daftar.length;
    q('mundur').hidden = q('maju').hidden = q('hitung').hidden = daftar.length < 2;
    pasang();
    if (arah && !diam.matches)
      gambar.animate(
        [
          { transform: `translate3d(${arah * 14}%,0,0)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
    ganti(i);
  }
  const pindah = (arah) => {
    if (daftar.length > 1) isi(i + arah, arah);
  };

  async function buka(d, n, dari) {
    daftar = d;
    asal = document.activeElement;
    kotak.showModal();
    document.documentElement.classList.add('terkunci');
    isi(n);
    panggung.focus({ preventScroll: true });
    try {
      await gambar.decode();
    } catch (e) {
      /* ukurannya memakai perkiraan */
    }
    if (diam.matches || !dari) return;
    const a = dari.getBoundingClientRect(),
      { w } = pas(),
      r = panggung.getBoundingClientRect();
    gambar.animate(
      [
        {
          transform: `translate3d(${a.left + a.width / 2 - r.left - r.width / 2}px,${a.top + a.height / 2 - r.top - r.height / 2}px,0) scale(${a.width / w})`,
        },
        { transform: 'none' },
      ],
      { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }
  function tutup() {
    if (kotak.open) kotak.close();
  }
  kotak.addEventListener('close', () => {
    document.documentElement.classList.remove('terkunci');
    jari.clear();
    g = null;
    gambar.removeAttribute('src');
    if (asal && asal.focus) asal.focus({ preventScroll: true });
  });

  q('tutup').onclick = tutup;
  q('mundur').onclick = () => pindah(-1);
  q('maju').onclick = () => pindah(1);
  q('tambah').onclick = () => zum(s * 1.6, undefined, undefined, true);
  q('kurang').onclick = () => zum(s / 1.6, undefined, undefined, true);
  kotak.addEventListener('keydown', (e) => {
    const a = {
      ArrowLeft: () => pindah(-1),
      ArrowRight: () => pindah(1),
      '+': () => zum(s * 1.6, undefined, undefined, true),
      '=': () => zum(s * 1.6, undefined, undefined, true),
      '-': () => zum(s / 1.6, undefined, undefined, true),
    }[e.key];
    if (a) {
      e.preventDefault();
      a();
    }
  });
  panggung.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zum(s * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0022)), e.clientX, e.clientY);
    },
    { passive: false },
  );

  /* Satu jari menyeret atau berganti foto, dua jari mencubit */
  const tengah = () => {
    const [a, b] = [...jari.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  };
  panggung.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    panggung.setPointerCapture(e.pointerId);
    jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
    g =
      jari.size === 2
        ? { cubit: true, ...tengah(), s }
        : { x: e.clientX, y: e.clientY, x0: x, y0: y, t: e.timeStamp, dx: 0, dy: 0, bekas: !!g && g.cubit };
  });
  panggung.addEventListener('pointermove', (e) => {
    if (!jari.has(e.pointerId) || !g) return;
    jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.cubit) {
      if (jari.size < 2) return;
      const m = tengah();
      x += m.x - g.x;
      y += m.y - g.y;
      zum((g.s * m.d) / g.d, m.x, m.y);
      g.x = m.x;
      g.y = m.y;
      return;
    }
    g.dx = e.clientX - g.x;
    g.dy = e.clientY - g.y;
    if (s > 1.01) {
      x = g.x0 + g.dx;
      y = g.y0 + g.dy;
      batasi();
    } else {
      x = g.dx;
      y = Math.max(0, g.dy) * 0.9;
    }
    if (!antre)
      antre = requestAnimationFrame(() => {
        antre = 0;
        pasang();
      });
  });
  const lepas = (e) => {
    if (!jari.delete(e.pointerId) || !g) return;
    const h = g;
    if (h.cubit) {
      g = jari.size ? { ...[...jari.values()][0], x0: x, y0: y, t: 0, dx: 0, dy: 0, bekas: true } : null;
      if (s < 1.02) zum(1, undefined, undefined, true);
      return;
    }
    g = null;
    const diamnya = Math.hypot(h.dx, h.dy) < 8;
    if (s <= 1.01) {
      const arah = h.dx < 0 ? 1 : -1;
      x = y = 0;
      if (
        e.type !== 'pointercancel' &&
        !h.bekas &&
        Math.abs(h.dx) > 60 &&
        Math.abs(h.dx) > Math.abs(h.dy) &&
        daftar.length > 1
      ) {
        pindah(arah);
        return;
      }
      if (e.type !== 'pointercancel' && !h.bekas && h.dy > 110 && h.dy > Math.abs(h.dx)) {
        tutup();
        return;
      }
      pasang(true);
    }
    if (!diamnya || h.bekas || e.type === 'pointercancel') return;
    if (e.timeStamp - ketuk.t < 320 && Math.hypot(e.clientX - ketuk.x, e.clientY - ketuk.y) < 40) {
      ketuk.t = 0;
      zum(s > 1.01 ? 1 : 2.5, e.clientX, e.clientY, true);
    } else ketuk = { t: e.timeStamp, x: e.clientX, y: e.clientY };
  };
  panggung.addEventListener('pointerup', lepas);
  panggung.addEventListener('pointercancel', lepas);
  addEventListener('resize', () => {
    if (kotak.open) {
      batasi();
      pasang();
    }
  });

  return {
    buka,
    tutup,
    get keadaan() {
      return { buka: kotak.open, i, s, x, y, src: gambar.getAttribute('src') };
    },
  };
};
