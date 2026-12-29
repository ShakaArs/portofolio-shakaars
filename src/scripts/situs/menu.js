import { $, diam, jepit } from './alat.js';

/* Menu bawah di HP menandai bagian yang sedang dilihat */
const dok = [...$('dok').querySelectorAll('a')],
  isiDok = ['pembuka', 'rute', 'proyek', 'keahlian', 'kontak'];
export function tandai(i) {
  $('dok').style.setProperty('--d', i);
  dok.forEach((a, n) => {
    if (n === i) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
const lihatDok = new IntersectionObserver(
  (e) =>
    e.forEach((x) => {
      if (x.isIntersecting) tandai(isiDok.indexOf(x.target.id));
    }),
  { rootMargin: '-42% 0px -46% 0px' },
);
isiDok.forEach((id) => lihatDok.observe($(id)));
tandai(0);
document.querySelectorAll('a[href="#atas"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    if ($('beranda').hidden) return;
    e.preventDefault();
    scrollTo({ top: 0, behavior: diam ? 'instant' : 'smooth' });
  }),
);

/* Kereta kecil di kepala halaman mengikuti gulir */
let antre = 0;
export function gulir() {
  antre = 0;
  const d = document.documentElement,
    q = jepit(0, 1, d.scrollTop / Math.max(1, d.scrollHeight - innerHeight));
  $('maju').style.transform = `scaleX(${q})`;
  $('kecil').style.transform = `translate3d(${q * 100}%,0,0)`;
}
const mintaGulir = () => {
  antre = antre || requestAnimationFrame(gulir);
};
addEventListener('scroll', mintaGulir, { passive: true });
addEventListener('resize', mintaGulir);
