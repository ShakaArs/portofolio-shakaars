import { $, diam, getar, hp, teks } from './alat.js';
import { PROFIL } from './isi.js';

/* Tiket pesan */
const nama = $('nama'),
  pesan = $('pesan');
function cetak(jadi) {
  $('kertas').classList.toggle('tercetak', jadi);
  $('cetak').hidden = jadi;
  $('kirim').hidden = !jadi;
}
function tulis() {
  const n = nama.value.trim(),
    p = pesan.value.trim();
  teks('k-nama', n || 'Nama Anda');
  teks('k-pesan', p || 'Pesan Anda tercetak di sini.');
  $('kirim').href =
    'mailto:' +
    PROFIL.email +
    '?subject=' +
    encodeURIComponent('Pesan dari ' + (n || 'pengunjung')) +
    '&body=' +
    encodeURIComponent(p);
  cetak(false);
}
nama.addEventListener('input', tulis);
pesan.addEventListener('input', tulis);
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  cetak(true);
  $('kirim').focus({ preventScroll: true });
  getar([10, 60, 10, 60, 30]);
  if (hp.matches) $('kirim').scrollIntoView({ block: 'start', behavior: diam ? 'instant' : 'smooth' });
});
