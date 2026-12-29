import { $, aman, diam, getar, ikon, muat, teks } from './alat.js';
import { PROYEK, STASIUN, nomorStasiun } from './isi.js';

/* Tiket proyek */
let pr = PROYEK[0].id;
const baris = [...$('daftar').children];
function sobek(ya) {
  $('bon').classList.toggle('lepas', ya);
  $('pasang').hidden = !ya;
}
export function pilih(id) {
  const p = PROYEK.find((x) => x.id === id),
    n = nomorStasiun(p.stasiunId),
    ke = STASIUN[n],
    asal = n ? STASIUN[n - 1] : { kode: 'AWL', pendek: 'Titik awal', th: ke.th },
    g = $('t-gambar'),
    url = p.gambar;
  pr = id;
  baris.forEach((b) => {
    const ini = b.dataset.id === id;
    b.setAttribute('aria-pressed', ini);
    const d = $('daftar');
    if (ini && d.scrollWidth > d.clientWidth)
      d.scrollTo({
        left: b.offsetLeft - (d.clientWidth - b.offsetWidth) / 2,
        behavior: diam ? 'auto' : 'smooth',
      });
  });
  teks('t-nama', p.nama);
  teks('t-jenis', p.jenis);
  teks('t-isi', p.isi);
  teks('t-peran', p.peran);
  teks('t-tek', p.teknologi);
  teks('t-status', p.status);
  teks('t-a1', asal.kode);
  teks('t-a2', asal.pendek);
  teks('t-a3', asal.th);
  teks('t-b1', ke.kode);
  teks('t-b2', ke.pendek);
  teks('t-b3', p.tahun);
  $('tautan').innerHTML =
    (p.cerita ? `<a class="pil" href="#cerita-${p.id}">Baca ceritanya</a>` : '') +
    p.tautan
      .map((t) => `<a class="pil garis" href="${aman(t.url)}">${aman(t.teks)}${ikon('luar', 1)}</a>`)
      .join('');
  sobek(false);
  if (g.src || dimuat)
    muat(url).then(() => {
      if (pr === id) {
        g.src = url;
        g.alt = 'Tampilan ' + p.nama;
      }
    });
}
export function saring(x) {
  [...$('saring').children].forEach((b) => b.setAttribute('aria-pressed', b.textContent === x));
  const cocok = PROYEK.filter((p) => x === 'Semua' || p.jenis === x);
  baris.forEach((b) => {
    b.hidden = !cocok.some((p) => p.id === b.dataset.id);
  });
  return cocok;
}
let dimuat = false;
$('saring').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const c = saring(b.textContent);
  pilih(c.some((p) => p.id === pr) ? pr : c[0].id);
};
$('daftar').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) pilih(b.dataset.id);
};
$('sobek').onclick = () => {
  sobek(true);
  getar([12, 40, 12, 40, 24]);
  $('pasang').focus({ preventScroll: true });
};
$('pasang').onclick = () => {
  sobek(false);
  $('sobek').focus({ preventScroll: true });
};
saring('Semua');
pilih(pr);

/* Layar sentuh: tiket digeser ke samping untuk berganti proyek */
const tiket = $('tiket');
let geser = null,
  habisGeser = 0;
const pasangGeser = (x) => {
  tiket.style.transform = x ? `translate3d(${x.toFixed(1)}px,0,0) rotate(${(x * 0.012).toFixed(2)}deg)` : '';
};
const tetangga = (arah) => {
  const a = baris.filter((b) => !b.hidden),
    b = a[a.findIndex((b) => b.dataset.id === pr) + arah];
  return b && b.dataset.id;
};
tiket.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' && e.isPrimary && !tiket.getAnimations().length)
    geser = { x: e.clientX, y: e.clientY, t: e.timeStamp, d: 0, ya: false };
});
tiket.addEventListener('pointermove', (e) => {
  if (!geser || !e.isPrimary) return;
  const d = e.clientX - geser.x;
  if (!geser.ya) {
    if (Math.abs(d) < 10) return;
    if (Math.abs(d) < Math.abs(e.clientY - geser.y)) {
      geser = null;
      return;
    }
    geser.ya = true;
    tiket.setPointerCapture(e.pointerId);
  }
  geser.d = tetangga(d < 0 ? 1 : -1) ? d : d * 0.25;
  pasangGeser(geser.d);
});
function lepasTiket(e) {
  const g = geser;
  geser = null;
  if (!g || !g.ya) return;
  habisGeser = performance.now();
  const arah = g.d < 0 ? 1 : -1,
    id = tetangga(arah),
    jauh = Math.abs(g.d),
    dari = tiket.style.transform;
  pasangGeser(0);
  if (e.type === 'pointercancel' || !id || (jauh < 80 && !(jauh > 24 && jauh / (e.timeStamp - g.t) > 0.45))) {
    if (!diam)
      tiket.animate([{ transform: dari }, { transform: 'none' }], {
        duration: 260,
        easing: 'cubic-bezier(.2,.8,.3,1)',
      });
    return;
  }
  getar(8);
  if (diam) {
    pilih(id);
    return;
  }
  tiket.animate(
    [
      { transform: dari, opacity: 1 },
      { transform: `translate3d(${-arah * 105}%,0,0) rotate(${-arah * 5}deg)`, opacity: 0.4 },
    ],
    { duration: 170, easing: 'ease-in' },
  ).onfinish = () => {
    pilih(id);
    tiket.animate(
      [
        { transform: `translate3d(${arah * 60}%,0,0)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' },
    );
  };
}
tiket.addEventListener('pointerup', lepasTiket);
tiket.addEventListener('pointercancel', lepasTiket);
tiket.addEventListener(
  'click',
  (e) => {
    if (performance.now() - habisGeser < 80) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true,
);

/* Dipanggil saat bagiannya hampir terlihat: gambar tiket ini dulu, lalu sisanya menyusul */
export async function muatGambar() {
  dimuat = true;
  pilih(pr);
  for (const p of PROYEK) await muat(p.gambar);
}
