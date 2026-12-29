/* Dinding kenangan: foto yang disorot berganti sendiri selama terlihat, dan berhenti begitu pengunjung memilih.
   Foto yang punya alamat video tampil sebagai sampulnya, dan membuka video itu saat diklik. */
import { $, aman, diam, ikon, muat, teks } from './alat.js';
import { kini } from './isi.js';
import { perbesar } from './tumpukan.js';

const dinding = $('kn-dinding'),
  besar = $('kn-besar'),
  foto = besar.firstElementChild,
  video = $('kn-video'),
  sampul = video.firstElementChild;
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
  dinding.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  besar.hidden = !!kn[0].video;
  video.hidden = !kn[0].video;
  $('kenangan').dataset.n = kn.length;
  teks('kn-judul', 'Kenangan di ' + s.pendek);
  dinding.innerHTML =
    kn.length < 2
      ? ''
      : kn
          .map(
            (f) =>
              `<button type="button"${f.video ? ' class="video"' : ''} aria-label="Sorot ${f.video ? 'video' : 'foto'}: ${aman(f.ket)}"><img alt="" ${kini.fotoBoleh ? '' : 'data-'}src="${aman(f.kecil)}" width="600" height="400" decoding="async" draggable="false"></button>`,
          )
          .join('');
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
  [...dinding.children].forEach((b, n) => {
    b.setAttribute('aria-pressed', n === i);
    if (n !== i || awal) return;
    const behavior = diam ? 'auto' : 'smooth';
    if (dinding.scrollWidth > dinding.clientWidth + 2)
      dinding.scrollTo({ left: b.offsetLeft - (dinding.clientWidth - b.offsetWidth) / 2, behavior });
    else if (dinding.scrollHeight > dinding.clientHeight + 2)
      dinding.scrollTo({ top: b.offsetTop - (dinding.clientHeight - b.offsetHeight) / 2, behavior });
  });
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
      g.parentElement.animate(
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
    terlihat = e[0].isIntersecting;
    jalanSorot();
  },
  { threshold: 0.35 },
).observe($('kenangan'));
$('kenangan').addEventListener('pointerdown', () => clearInterval(jamSorot));
$('kenangan').addEventListener('focusin', () => clearInterval(jamSorot));
dinding.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) sorot([...dinding.children].indexOf(b));
});

/* Pembesar hanya berisi foto, videonya dilewati */
besar.addEventListener('click', () => {
  const hanya = kn.filter((f) => !f.video);
  perbesar(hanya, hanya.indexOf(kn[ks]), foto, (i) => sorot(kn.indexOf(hanya[i])));
});
