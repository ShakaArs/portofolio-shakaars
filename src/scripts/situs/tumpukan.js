import { $, aman, diam, getar } from './alat.js';
import { kini } from './isi.js';
import { Pembesar } from './mesin/pembesar.js';

/* Tumpukan foto: yang teratas digeser atau diketuk panahnya untuk pindah ke bawah tumpukan */
const LETAK = [
  'none',
  'translate(3.2%,2.4%) rotate(3deg) scale(.975)',
  'translate(-2.6%,3.6%) rotate(-3.4deg) scale(.955)',
  'translate(1%,5.6%) rotate(1.6deg) scale(.935)',
];
let foto = [],
  ft = 0,
  fotoDi = '';
export function tumpukan(s) {
  if (fotoDi === s.id) return;
  fotoDi = s.id;
  foto = s.foto || [];
  ft = 0;
  $('tumpuk').parentElement.hidden = !foto.length;
  $('tumpuk').innerHTML = foto
    .map(
      (f, i) =>
        `<button type="button" class="kartu-foto" aria-label="Perbesar foto: ${aman(f.ket)}"><img alt="${aman(f.ket)}" ${i < 2 ? '' : 'loading="lazy" '}${kini.fotoBoleh ? '' : 'data-'}src="${aman(f.kecil)}" width="1200" height="800" decoding="async" draggable="false"></button>`,
    )
    .join('');
  $('foto-mundur').hidden = $('foto-maju').hidden = foto.length < 2;
  susun();
}
function susun() {
  [...$('tumpuk').children].forEach((k, i) => {
    const n = (i - ft + foto.length) % foto.length;
    k.style.transform = LETAK[Math.min(n, 3)];
    k.style.zIndex = foto.length - n;
    k.style.opacity = n > 3 ? 0 : 1;
    k.tabIndex = n ? -1 : 0;
    k.toggleAttribute('inert', n > 0);
  });
  if (foto.length)
    $('foto-ket').innerHTML =
      aman(foto[ft].ket) + (foto.length > 1 ? `<span>${ft + 1} dari ${foto.length}</span>` : '');
}
function gantiFoto(arah, dari) {
  if (foto.length < 2) return;
  const k = $('tumpuk').children[arah > 0 ? ft : (ft - 1 + foto.length) % foto.length];
  ft = (ft + arah + foto.length) % foto.length;
  susun();
  if (diam) return;
  /* Kartunya melewati sisi tumpukan dulu, baru masuk ke bawah atau naik ke atas */
  const sisi = dari ? Math.sign(dari.x) : -1,
    jauh = `translate(${sisi * 58}%,1%) rotate(${sisi * 7}deg)`,
    akhir = k.style.transform,
    awal = dari ? dari.t : arah > 0 ? 'none' : LETAK[Math.min(foto.length - 1, 3)],
    atas = foto.length + 1;
  k.animate(
    arah > 0
      ? [
          { transform: awal, zIndex: atas },
          { transform: jauh, zIndex: atas, offset: 0.45, easing: 'cubic-bezier(.4,0,.3,1)' },
          { transform: jauh, zIndex: 0, offset: 0.46, easing: 'cubic-bezier(.3,0,.2,1)' },
          { transform: akhir, zIndex: 0 },
        ]
      : [
          { transform: awal, zIndex: 0 },
          { transform: jauh, zIndex: 0, offset: 0.45, easing: 'cubic-bezier(.4,0,.3,1)' },
          { transform: jauh, zIndex: atas, offset: 0.46, easing: 'cubic-bezier(.3,0,.2,1)' },
          { transform: akhir, zIndex: atas },
        ],
    { duration: 520 },
  );
}
$('foto-maju').onclick = () => gantiFoto(1);
$('foto-mundur').onclick = () => gantiFoto(-1);
let tarikFoto = null,
  habisTarik = 0;
$('tumpuk').addEventListener('pointerdown', (e) => {
  const k = e.target.closest('.kartu-foto');
  if (k && !e.button && e.isPrimary && foto.length > 1)
    tarikFoto = { k, x: e.clientX, y: e.clientY, t: e.timeStamp, d: 0, ya: false };
});
$('tumpuk').addEventListener('pointermove', (e) => {
  const g = tarikFoto;
  if (!g || !e.isPrimary) return;
  g.d = e.clientX - g.x;
  if (!g.ya) {
    if (Math.abs(g.d) < 8) return;
    if (Math.abs(g.d) < Math.abs(e.clientY - g.y)) {
      tarikFoto = null;
      return;
    }
    g.ya = true;
    g.k.setPointerCapture(e.pointerId);
    g.k.classList.add('tarik');
  }
  g.k.style.transform = `translate3d(${g.d.toFixed(1)}px,${(Math.abs(g.d) * 0.04).toFixed(1)}px,0) rotate(${(g.d * 0.02).toFixed(2)}deg)`;
});
const lepasFoto = (e) => {
  const g = tarikFoto;
  tarikFoto = null;
  if (!g || !g.ya) return;
  habisTarik = performance.now();
  g.k.classList.remove('tarik');
  const t = g.k.style.transform;
  if (
    e.type === 'pointercancel' ||
    (Math.abs(g.d) < 70 && !(Math.abs(g.d) > 22 && Math.abs(g.d) / (e.timeStamp - g.t) > 0.45))
  ) {
    susun();
    return;
  }
  getar(8);
  gantiFoto(1, { x: g.d, t });
};
$('tumpuk').addEventListener('pointerup', lepasFoto);
$('tumpuk').addEventListener('pointercancel', lepasFoto);
$('tumpuk').addEventListener('click', (e) => {
  if (performance.now() - habisTarik < 80) return;
  const k = e.target.closest('.kartu-foto');
  if (k)
    perbesar(foto, ft, k.firstElementChild, (i) => {
      ft = i;
      susun();
    });
});

/* Pembesar foto dipakai dua tempat: tumpukan ini dan dinding kenangan. Yang membukanya diberi tahu foto mana yang sedang dilihat. */
let pindahFoto = () => {};
const zum = Pembesar($('zum'), (i) => pindahFoto(i));
export function perbesar(daftar, i, dari, saatPindah) {
  pindahFoto = saatPindah;
  zum.buka(daftar, i, dari);
}
export { zum };
