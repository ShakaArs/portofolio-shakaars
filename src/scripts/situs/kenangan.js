/* Dinding kenangan: foto yang disorot berganti sendiri selama terlihat, dan berhenti begitu pengunjung memilih.
   Foto lainnya berjalan pelan di kolase bawahnya (lihat kolase.js).
   Foto yang punya alamat video tampil sebagai sampulnya, dan membuka video itu saat diklik. */
import { $, aman, diam, ikon, muat, teks } from './alat.js';
import { kini } from './isi.js';
import { Kolase } from './kolase.js';
import { perbesar } from './tumpukan.js';

const kolase = Kolase($('kn-dinding'), (i) => sorot(i)),
  besar = $('kn-besar'),
  foto = besar.querySelector('img'),
  video = $('kn-video'),
  sampul = video.querySelector('img');
let kn = [],
  ks = 0,
  jamSorot = 0,
  terlihat = false;

export function kenangan(s) {
  kn = s.kenangan;
  ks = 0;
  clearInterval(jamSorot);
  $('kenangan').hidden = !kn.length;
  if (!kn.length) return;
  besar.hidden = !!kn[0].video;
  video.hidden = !kn[0].video;
  $('kenangan').dataset.n = kn.length;
  teks('kn-judul', 'Kenangan di ' + s.pendek);
  kolase.isi(kini.fotoBoleh && kn.length > 1 ? kn : []);
  $('kn-taut').innerHTML = s.tautan
    .map(
      (t) =>
        `<a class="kn-tombol garis" href="${aman(t.url)}" target="_blank" rel="noopener">${aman(t.teks)}${ikon('luar')}</a>`,
    )
    .join('');
  sorot(0, true);
  jalanSorot();
}

function sorot(i, awal) {
  const sama = i === ks && !awal,
    f = kn[i];
  ks = i;
  teks('kn-ket', f.ket);
  besar.setAttribute('aria-label', 'Perbesar foto: ' + f.ket);
  kolase.tandai(i);
  if (sama || !kini.fotoBoleh) return;
  muat(f.besar).then(() => {
    if (kn[ks] !== f) return;
    const g = f.video ? sampul : foto;
    g.src = f.besar;
    g.alt = f.video ? '' : f.ket;
    besar.hidden = !!f.video;
    video.hidden = !f.video;
    if (f.video) {
      video.href = f.video;
      video.setAttribute('aria-label', 'Tonton video: ' + f.ket);
    }
    if (!awal && !diam)
      g.closest('button, a').animate(
        [
          { opacity: 0.25, transform: 'scale(.975)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' },
      );
  });
}

function jalanSorot() {
  clearInterval(jamSorot);
  if (terlihat && !diam && kn.length > 1)
    jamSorot = setInterval(() => {
      if (!document.hidden && !document.querySelector('dialog[open]')) sorot((ks + 1) % kn.length);
    }, 4200);
}
new IntersectionObserver(
  (e) => {
    terlihat = e[e.length - 1].isIntersecting;
    jalanSorot();
  },
  { threshold: 0.35 },
).observe($('kenangan'));
$('kenangan').addEventListener('pointerdown', () => clearInterval(jamSorot));
$('kenangan').addEventListener('focusin', () => clearInterval(jamSorot));

/* Pembesar hanya berisi foto, videonya dilewati */
besar.addEventListener('click', () => {
  const hanya = kn.filter((f) => !f.video);
  perbesar(hanya, hanya.indexOf(kn[ks]), foto, (i) => sorot(kn.indexOf(hanya[i])));
});
