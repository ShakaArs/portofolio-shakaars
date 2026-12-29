import { $, aman, diam, jepit } from './alat.js';
import { GERBONG } from './isi.js';

/* Gerbong keahlian yang bisa ditarik */
let gb = 0,
  gx = 0,
  gt = 0,
  tarik = null,
  gerak = 0,
  tl = 0;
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
  $('jenis').innerHTML = `<b>${aman(GERBONG[i].kereta)}</b> ${aman(GERBONG[i].keterangan)}`;
  $('muatan').innerHTML = GERBONG[i].isi
    .map((x) => `<div><b>${aman(x.nama)}</b><span>${aman(x.dipakai)}</span></div>`)
    .join('');
  ayun();
}
function ayun() {
  if (!gerak) {
    tl = performance.now();
    gerak = requestAnimationFrame(langkah);
  }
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
  if (tarik || gx !== gt) gerak = requestAnimationFrame(langkah);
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
    gx = gt;
    rangkai.style.transform = `translate3d(${gx}px,0,0)`;
  }
}).observe(jalur);
gerbong(0);
