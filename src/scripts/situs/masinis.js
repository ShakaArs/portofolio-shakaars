/* Kartu pembuka: adegan kereta, tuas masinis, lampu, dan klakson. */
import { $, diam, getar, teks } from './alat.js';
import { GERBONG, STASIUN, UCAPAN, kini } from './isi.js';
import { AdeganKereta } from './mesin/adegan-kereta.js';
import { kencang, main } from './pemandu.js';

export const adegan = AdeganKereta($('kartu'), $('kanvas'), $('sorot'), {
  laju: (n) => {
    teks('kmj', n);
    if (n >= 100) kencang(true);
    else if (n <= 92) kencang(false);
  },
  jumlah: STASIUN.length,
  tujuan: (i) => teks('menuju', STASIUN[i].pendek + ', ' + STASIUN[i].th),
  gerbong: (i) => {
    getar(8);
    if (kini.diPeron && !kini.ngebut)
      main(i < 0 ? [['sapa', 1600, UCAPAN.lokomotif]] : [['arah', 2600, GERBONG[i].ucapan]]);
  },
});
const tuas = $('tuas-nilai');
function geserTuas() {
  const n = +tuas.value;
  $('tuas').style.setProperty('--p', n / 8);
  teks('tuas-teks', n ? 'Posisi ' + n : 'Berhenti');
  tuas.setAttribute('aria-valuetext', n ? 'Posisi ' + n + ', ' + n * 15 + ' km/jam' : 'Berhenti');
  adegan.tuas(n);
}
if (diam) tuas.value = 0;
tuas.addEventListener('input', () => {
  geserTuas();
  getar(8);
});
geserTuas();

$('lampu').onclick = () => {
  const nyala = $('kartu').classList.toggle('malam');
  $('lampu').setAttribute('aria-pressed', nyala);
  $('lampu').lastElementChild.textContent = nyala ? 'Lampu menyala' : 'Nyalakan lampu';
  adegan.malam(nyala);
};

let suara;
$('klakson').onclick = () => {
  const g = document.createElement('i');
  g.className = 'gema';
  g.onanimationend = () => g.remove();
  $('sorot').append(g);
  adegan.gema();
  getar([60, 50, 140]);
  try {
    const A = suara || (suara = new (window.AudioContext || window.webkitAudioContext)());
    A.resume();
    const t = A.currentTime,
      kuat = A.createGain(),
      saring = A.createBiquadFilter();
    saring.type = 'lowpass';
    saring.frequency.value = 1500;
    kuat.gain.setValueAtTime(0, t);
    kuat.gain.linearRampToValueAtTime(0.13, t + 0.07);
    kuat.gain.setValueAtTime(0.13, t + 0.95);
    kuat.gain.exponentialRampToValueAtTime(0.0008, t + 1.6);
    saring.connect(kuat);
    kuat.connect(A.destination);
    [277, 329, 415, 494].forEach((h, i) => {
      const o = A.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(h * 0.97, t);
      o.frequency.linearRampToValueAtTime(h, t + 0.09);
      o.detune.value = i * 4 - 6;
      o.connect(saring);
      o.start(t);
      o.stop(t + 1.65);
    });
  } catch (e) {
    /* suara tidak tersedia, gelombangnya tetap terlihat */
  }
};
