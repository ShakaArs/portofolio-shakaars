/* Pembantu kecil yang dipakai semua bagian halaman. */
import { tenang } from './mesin/tenang.js';

export const $ = (id) => document.getElementById(id);
export const aman = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const jepit = (a, b, x) => Math.max(a, Math.min(b, x));
export const teks = (id, s) => {
  $(id).textContent = s;
};
export const ikon = (n, kecil) =>
  `<svg class="ik${kecil ? ' kc' : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export { diam } from './mesin/tenang.js';
/** Cara menggulir halaman ke suatu bagian. */
export const caraGulir = tenang ? 'instant' : 'smooth';
export const hp = matchMedia('(max-width:719.98px)');
export const lebar = matchMedia('(min-width:1400px)');
export const getar = (ms) => {
  if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive)
    navigator.vibrate(ms);
};

/* Gambar yang sudah diunduh dan diurai disimpan, supaya pergantian tidak tersendat */
const siap = {};
export const muat = (url) =>
  siap[url] ||
  (siap[url] = new Promise((ya) => {
    const i = new Image();
    i.src = url;
    i.decode().then(
      () => ya(i),
      () => ya(i),
    );
  }));

/* Menjalankan fn sekali saja, begitu el hampir terlihat */
export const dekat = (el, jarak, fn) => {
  const o = new IntersectionObserver(
    (e) => {
      if (e.some((x) => x.isIntersecting)) {
        o.disconnect();
        fn();
      }
    },
    { rootMargin: jarak },
  );
  o.observe(el);
};
