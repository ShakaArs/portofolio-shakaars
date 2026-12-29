import { $, diam, lebar } from './alat.js';
import { STASIUN, UCAPAN, kini } from './isi.js';
import { Tokoh } from './mesin/tokoh.js';

/* Pemandu: berdiri di kartu pembuka, lalu muncul di pojok layar dan menyapa di tiap bagian.
   Di layar lebar ia tetap berdiri di tepi, di layar sempit ia turun lagi supaya tidak menutupi isi. */
export const tokoh = Tokoh($('tokoh')),
  pemandu = $('pemandu'),
  peron = $('peron'),
  pojok = $('pojok');
let jamSapa = 0,
  jamPindah = 0,
  jamBagian = 0;
const ucap = (s, merah) => {
  const u = $('ucap');
  if (s) u.textContent = s;
  u.classList.toggle('bicara', !!s);
  if (s) u.classList.toggle('merah', !!merah);
};
function naik(ya) {
  pemandu.classList.toggle('naik', ya);
  tokoh.hidup(ya);
  if (!ya) {
    ucap('');
    tokoh.pose('santai');
  }
}
/* Satu lakon adalah urutan [pose, lama dalam milidetik, ucapan]. Ucapan yang kosong berarti yang tadi diteruskan. */
/* Di stasiun kuliah ia memakai jubah wisuda. Gantinya di balik layar: turun dulu, lalu naik lagi. */
const perluJubah = () => !kini.diPeron && kini.bagian === 'rute' && !!STASIUN[kini.st].wisuda;
export function main(lakon, merah) {
  clearTimeout(jamSapa);
  const jubah = perluJubah();
  if (jubah !== tokoh.jubah) {
    if (pemandu.classList.contains('naik')) {
      naik(false);
      jamSapa = setTimeout(() => main(lakon, merah), 320);
      return;
    }
    tokoh.wisuda(jubah);
  }
  naik(true);
  if (lakon[0][2] === undefined) ucap('');
  let i = 0;
  (function lanjut() {
    const l = lakon[i++];
    if (!l) {
      ucap('');
      tokoh.pose('santai');
      if (!kini.diPeron && !lebar.matches) jamSapa = setTimeout(() => naik(false), 450);
      return;
    }
    tokoh.pose(l[0]);
    if (l[2] !== undefined) ucap(l[2], merah);
    if (l[1]) jamSapa = setTimeout(lanjut, l[1]);
  })();
}
export const topi = (s, lama) => [
  ['raih', 420],
  ['angkat', lama, s],
  ['turun', 420],
];
const LAKON = {
  halo: () => [...topi(UCAPAN.selamat, 1300), ['sapa', 2100, UCAPAN.halo], ['arah', 2000, UCAPAN.geser]],
  berangkat: () => [
    ['peluit', 1500, UCAPAN.peluit],
    ['arah', 1700, UCAPAN.berangkat],
  ],
  aman: () => [['sapa', 2200, UCAPAN.aman]],
  rute: () => [
    ['arah', 1900, UCAPAN.rute],
    ['sapa', 1300],
  ],
  proyek: () => [
    ['sapa', 1500, UCAPAN.proyek],
    ['arah', 1500],
  ],
  keahlian: () => [
    ['arah', 1900, UCAPAN.keahlian],
    ['sapa', 1300],
  ],
  kontak: () => [...topi(UCAPAN.kontak, 1500), ['sapa', 1400]],
  cerita: (nama) => [
    ['sapa', 1500, UCAPAN.cerita.replace('{nama}', nama)],
    ['arah', 1500],
  ],
};
export const sapa = (n, nama) => main(LAKON[n](nama));
export function kencang(ya) {
  if (ya === kini.ngebut) return;
  kini.ngebut = ya;
  if (!kini.diPeron) return;
  if (ya)
    main(
      [
        ['kaget', 1000, UCAPAN.awas],
        ['awas', 0],
      ],
      true,
    );
  else sapa('aman');
}
function pindah(kePeron) {
  if (kePeron === kini.diPeron) return;
  kini.diPeron = kePeron;
  clearTimeout(jamSapa);
  clearTimeout(jamPindah);
  naik(false);
  jamPindah = setTimeout(
    () => {
      (kini.diPeron ? peron : pojok).append(pemandu);
      pemandu.getBoundingClientRect(); // tata letak barunya dihitung dulu supaya ia naik dari bawah
      if (kini.diPeron) {
        if (kini.ngebut) {
          kini.ngebut = false;
          kencang(true);
        } else sapa('halo');
      } else if (kini.bagian) sapa(kini.bagian);
    },
    kePeron ? 300 : 0,
  );
}
new IntersectionObserver(
  (e) => {
    const r = e[e.length - 1].intersectionRatio;
    if (r > 0.4) pindah(true);
    else if (r < 0.12) pindah(false);
  },
  { threshold: [0, 0.12, 0.4, 0.6], rootMargin: '-78px 0px 0px 0px' },
).observe(peron);
const lihatBagian = new IntersectionObserver(
  (e) =>
    e.forEach((x) => {
      if (!x.isIntersecting) return;
      const id = x.target.id;
      if (id === kini.bagian) return;
      kini.bagian = id;
      clearTimeout(jamBagian);
      jamBagian = setTimeout(() => {
        if (kini.bagian === id && !(kini.diPeron && kini.ngebut)) sapa(id);
      }, 220);
    }),
  { rootMargin: '-42% 0px -46% 0px' },
);
['rute', 'proyek', 'keahlian', 'kontak'].forEach((id) => lihatBagian.observe($(id)));
peron.onclick = () => {
  if (kini.diPeron && !kini.ngebut) sapa('halo');
};
/* Tuas dinaikkan: tiup peluit, lalu arahkan kereta. Tidak diulang selama tuasnya masih terus digeser. */
const tuas = $('tuas-nilai');
let tuasLama = diam ? 0 : +tuas.value,
  peluitLagi = 0;
tuas.addEventListener('input', () => {
  const kini = +tuas.value,
    saat = performance.now(),
    maju = kini > tuasLama;
  tuasLama = kini;
  if (!maju || !kini.diPeron || kini.ngebut) return;
  if (saat > peluitLagi) sapa('berangkat');
  peluitLagi = saat + 5000;
});
jamSapa = setTimeout(() => {
  if (kini.diPeron && !kini.ngebut) sapa('halo');
}, 1100);

/* Di layar sempit, ketukan di mana saja membuat pemandu turun supaya tidak menghalangi */
addEventListener(
  'click',
  () => {
    if (!kini.diPeron && !lebar.matches && pemandu.classList.contains('naik')) {
      clearTimeout(jamSapa);
      naik(false);
    }
  },
  true,
);
