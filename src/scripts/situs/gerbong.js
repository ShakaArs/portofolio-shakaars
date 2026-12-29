import { $, diam, jepit } from './alat.js';
import { GERBONG } from './isi.js';

/* Gerbong yang bisa ditarik. Barang di raknya ikut miring melawan tarikan, lalu berayun sampai diam,
   seperti barang di kereta yang baru berangkat atau mengerem. */
let gb = 0,
  gx = 0,
  gt = 0,
  tarik = null,
  gerak = 0,
  tl = 0,
  laju = 0,
  lama = 0;
let barang = [];
const jalur = $('langsir'),
  rangkai = $('rangkai');
const pusat = (i) => {
  const m = rangkai.offsetWidth / 80;
  return jalur.clientWidth / 2 - (26.95 + 20.9 * i) * m;
};
function gerbong(i) {
  gb = i;
  gt = pusat(i);
  [...$('gerbong').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  [...$('muatan').children].forEach((b, n) => b.classList.toggle('pilih', n === i));
  // Tiap barang beratnya lain, jadi ayunannya tidak seragam
  barang = [...$('muatan').children[i].querySelectorAll('.br')].map((el, n) => ({
    el,
    x: barang[n]?.x ?? 0,
    v: barang[n]?.v ?? 0,
    kaku: 150 + ((n * 67) % 110),
    redam: 5.4 + ((n * 1.7) % 2.4),
  }));
  ayun();
}
function ayun() {
  if (!gerak) {
    tl = performance.now();
    gerak = requestAnimationFrame(langkah);
  }
}
/* Mengembalikan true kalau semua barangnya sudah diam */
function ayunkan(dt) {
  if (!dt || diam) return diam;
  const kini = (gx - lama) / dt,
    tarikan = jepit(-1, 1, (kini - laju) / dt / 16000);
  lama = gx;
  laju = kini;
  let tenang = true;
  for (const b of barang) {
    b.v += (-tarikan * 620 - b.x * b.kaku - b.v * b.redam) * dt;
    b.x = jepit(-11, 11, b.x + b.v * dt);
    if (Math.abs(b.x) + Math.abs(b.v) > 0.05) tenang = false;
    b.el.style.setProperty('--miring', b.x.toFixed(2) + 'deg');
  }
  return tenang;
}
function langkah(t) {
  gerak = 0;
  const dt = Math.min(0.05, (t - tl) / 1000);
  tl = t;
  if (!tarik) {
    gx += (gt - gx) * (diam ? 1 : 1 - Math.exp(-dt * 7));
    if (Math.abs(gt - gx) < 0.1) gx = gt;
  }
  rangkai.style.transform = `translate3d(${gx}px,0,0)`;
  const reda = ayunkan(dt);
  if (!reda || tarik || gx !== gt) gerak = requestAnimationFrame(langkah);
}
$('gerbong').onclick = (e) => {
  const i = [...$('gerbong').children].indexOf(e.target.closest('button'));
  if (i >= 0) gerbong(i);
};
jalur.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  tarik = { x: e.clientX, g: gx };
  jalur.setPointerCapture(e.pointerId);
  jalur.classList.add('tarik');
  ayun();
});
jalur.addEventListener('pointermove', (e) => {
  if (tarik) gx = tarik.g + e.clientX - tarik.x;
});
const lepas = () => {
  if (!tarik) return;
  const d = gx - tarik.g;
  tarik = null;
  jalur.classList.remove('tarik');
  const dekatnya = GERBONG.map((_, i) => i).sort(
    (a, b) => Math.abs(pusat(a) - gx) - Math.abs(pusat(b) - gx),
  )[0];
  gerbong(
    dekatnya === gb && Math.abs(d) > 44 ? jepit(0, GERBONG.length - 1, gb + (d < 0 ? 1 : -1)) : dekatnya,
  ); // tarikan pendek pun sudah cukup untuk pindah gerbong
};
jalur.addEventListener('pointerup', lepas);
jalur.addEventListener('pointercancel', lepas);
new ResizeObserver(() => {
  if (!jalur.clientWidth) return;
  gt = pusat(gb);
  if (!tarik) {
    gx = lama = gt;
    rangkai.style.transform = `translate3d(${gx}px,0,0)`;
  }
}).observe(jalur);
gerbong(0);
