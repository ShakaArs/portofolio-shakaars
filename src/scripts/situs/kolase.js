/* Kolase foto yang berjalan sendiri. Isinya diulang secukupnya supaya sambungannya tidak terlihat.
   Bisa digeser dengan jari atau tetikus, melambat saat diarahkan, dan memanggil pilih(i) saat fotonya diklik. */
import { aman, diam, jepit } from './alat.js';

const LAJU = 34; // piksel per detik

export function Kolase(el, pilih) {
  let jalur = [],
    raf = 0,
    lalu = 0,
    laju = 1,
    terlihat = false,
    ditunjuk = false,
    fokus = false,
    tarik = null,
    luncur = 0;

  const tombol = (f, i, salinan) =>
    `<button type="button" data-i="${i}"${f.video ? ' class="video"' : ''} aria-label="Sorot ${f.video ? 'video' : 'foto'}: ${aman(f.ket)}"${salinan ? ' tabindex="-1"' : ''}><img alt="" src="${aman(f.kecil)}" decoding="async" draggable="false"></button>`;

  function isi(foto) {
    ukuran.disconnect();
    // Lima foto atau lebih dibagi dua baris yang berjalan berlawanan arah
    const nomor = foto.map((_, i) => i),
      dua = foto.length > 4,
      baris = dua
        ? [nomor.filter((i) => i % 2 === 0), nomor.filter((i) => i % 2)]
        : foto.length
          ? [nomor]
          : [];
    el.classList.toggle('dua', dua);
    el.innerHTML = baris
      .map(
        (b) =>
          `<div class="kn-jalur"><div class="kn-seri">${b.map((i) => tombol(foto[i], i)).join('')}</div></div>`,
      )
      .join('');
    jalur = [...el.children].map((d, n) => ({
      el: d,
      seri: d.firstElementChild,
      arah: n ? 1 : -1,
      x: 0,
      lebar: 0,
      salinan: baris[n].map((i) => tombol(foto[i], i, true)).join(''),
    }));
    jalur.forEach((j) => ukuran.observe(j.seri));
    if (jalur.length) ukuran.observe(el);
  }

  /* Lebarnya baru pasti setelah gambarnya masuk, jadi jumlah salinan dihitung ulang tiap kali berubah */
  const ukuran = new ResizeObserver(() => {
    for (const j of jalur) {
      j.lebar = j.seri.getBoundingClientRect().width;
      if (!j.lebar) continue;
      const perlu = Math.ceil(el.clientWidth / j.lebar) + 1;
      while (j.el.children.length > perlu) j.el.lastElementChild.remove();
      while (j.el.children.length < perlu)
        j.el.insertAdjacentHTML('beforeend', `<div class="kn-seri" aria-hidden="true">${j.salinan}</div>`);
    }
    tandai(kini);
    letak();
    nyala();
  });

  let kini = 0;
  function tandai(i) {
    kini = i;
    for (const b of el.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.i === i);
  }

  function letak() {
    for (const j of jalur) {
      if (!j.lebar) continue;
      if (!fokus) j.x = ((j.x % j.lebar) - j.lebar) % j.lebar;
      j.el.style.transform = `translate3d(${j.x.toFixed(2)}px,0,0)`;
    }
  }
  function langkah(t) {
    raf = 0;
    // Waktunya diukur antar gambar saja. Di browser yang sedang berat, cap waktunya bisa jauh di belakang jam.
    const dt = lalu ? jepit(0, 0.05, (t - lalu) / 1000) : 1 / 60;
    lalu = t;
    const tuju = tarik || fokus || diam ? 0 : ditunjuk ? 0.25 : 1;
    laju += (tuju - laju) * Math.min(1, dt * 5);
    if (!tarik) luncur *= Math.exp(-dt * 3.2);
    for (const j of jalur) j.x += (j.arah * LAJU * laju + (tarik ? 0 : luncur)) * dt;
    letak();
    nyala();
  }
  function nyala() {
    if (raf) return;
    if (!terlihat || !jalur.length || (diam && !tarik && Math.abs(luncur) < 2)) {
      lalu = 0;
      return;
    }
    raf = requestAnimationFrame(langkah);
  }
  new IntersectionObserver((e) => {
    terlihat = e[e.length - 1].isIntersecting;
    nyala();
  }).observe(el);

  /* Digeser: pointer baru ditangkap setelah jelas mendatar, supaya klik dan gulir halaman tetap normal */
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    fokus = false;
    tarik = { id: e.pointerId, x: e.clientX, mulai: e.clientX, t: e.timeStamp, geser: false };
    luncur = 0;
  });
  el.addEventListener('pointermove', (e) => {
    if (!tarik || e.pointerId !== tarik.id) return;
    if (!tarik.geser) {
      if (Math.abs(e.clientX - tarik.mulai) < 6) return;
      tarik.geser = true;
      el.setPointerCapture(e.pointerId);
    }
    const dx = e.clientX - tarik.x,
      dt = Math.max(1, e.timeStamp - tarik.t) / 1000;
    luncur = luncur * 0.6 + jepit(-2600, 2600, dx / dt) * 0.4;
    for (const j of jalur) j.x += dx;
    tarik.x = e.clientX;
    tarik.t = e.timeStamp;
    letak();
  });
  let baruGeser = false;
  const lepas = (e) => {
    if (!tarik || e.pointerId !== tarik.id) return;
    baruGeser = tarik.geser;
    if (e.timeStamp - tarik.t > 90) luncur = 0;
    tarik = null;
    setTimeout(() => (baruGeser = false));
    nyala();
  };
  // Didengar dari seluruh halaman, karena tetikusnya bisa saja dilepas di luar kolase
  addEventListener('pointerup', lepas);
  addEventListener('pointercancel', lepas);
  el.addEventListener('pointerenter', (e) => (ditunjuk = e.pointerType === 'mouse'));
  el.addEventListener('pointerleave', () => (ditunjuk = false));
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && !baruGeser) pilih(+b.dataset.i);
  });

  /* Dengan papan ketik: kolasenya berhenti dan foto yang dipilih dibawa ke tengah */
  el.addEventListener('focusin', (e) => {
    const b = e.target.closest('button');
    if (!b.matches(':focus-visible')) return;
    fokus = true;
    const j = jalur.find((x) => x.el.contains(b));
    j.x = (el.clientWidth - b.offsetWidth) / 2 - b.offsetLeft;
    el.scrollLeft = 0;
    letak();
  });
  el.addEventListener('focusout', () => (fokus = false));

  return { isi, tandai };
}
