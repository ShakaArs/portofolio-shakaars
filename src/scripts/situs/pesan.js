import { actions, isInputError } from 'astro:actions';
import { $, getar, hp, teks, caraGulir } from './alat.js';
import { PROFIL } from './isi.js';

/* Tiket pesan. Tombolnya mengirim pesan ke admin, lalu tiketnya tercetak kalau sudah sampai. */
const form = $('form'),
  tombol = $('cetak'),
  kabar = $('kabar-pesan'),
  tujuan = $('k-tujuan').textContent;
const isian = { nama: $('nama'), kontak: $('kontakmu'), isi: $('pesan') };
const isi = () => Object.fromEntries(Object.entries(isian).map(([k, el]) => [k, el.value.trim()]));

function katakan(kata, salah = false) {
  kabar.textContent = kata;
  kabar.classList.toggle('salah', salah);
}
function tandai(kolom, kata = '') {
  teks('g-' + kolom, kata);
  if (kata) isian[kolom].setAttribute('aria-invalid', 'true');
  else isian[kolom].removeAttribute('aria-invalid');
}
function cetak(jadi) {
  $('kertas').classList.toggle('tercetak', jadi);
  teks('k-tujuan', jadi ? 'Terkirim' : tujuan);
  tombol.hidden = jadi;
}
function tulis() {
  const { nama, isi: pesan } = isi();
  teks('k-nama', nama || 'Nama Anda');
  teks('k-pesan', pesan || 'Pesan Anda tercetak di sini.');
}
for (const [kolom, el] of Object.entries(isian))
  el.addEventListener('input', () => {
    tulis();
    tandai(kolom);
    katakan('');
    $('kirim').hidden = true;
    cetak(false);
  });

/* Kalau pesannya tidak bisa terkirim dari sini, pengunjung masih bisa mengirimnya lewat email */
function gagal(kata) {
  const { nama, isi: pesan } = isi();
  katakan(kata, true);
  $('kirim').href =
    'mailto:' +
    PROFIL.email +
    '?subject=' +
    encodeURIComponent('Pesan dari ' + (nama || 'pengunjung')) +
    '&body=' +
    encodeURIComponent(pesan);
  $('kirim').hidden = false;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (tombol.disabled) return;
  const kiriman = { ...isi(), jebakan: form.jebakan.value };
  tombol.disabled = true;
  $('kirim').hidden = true;
  katakan('Mengirim');
  const { error } = await actions.kirimPesan(kiriman).catch((error) => ({ error }));
  tombol.disabled = false;

  if (isInputError(error)) {
    katakan('');
    const salah = Object.keys(isian).filter((k) => error.fields[k]);
    salah.forEach((k) => tandai(k, error.fields[k][0]));
    if (salah.length) return isian[salah[0]].focus();
  }
  if (error) {
    const beruntun = error.code === 'TOO_MANY_REQUESTS';
    return gagal(
      beruntun ? error.message : 'Pesannya belum terkirim. Coba sekali lagi, atau kirim lewat email.',
    );
  }
  katakan(
    `Pesan Anda sudah sampai. Saya balas lewat ${kiriman.kontak.includes('@') ? 'email' : 'WhatsApp'}.`,
  );
  cetak(true);
  getar([10, 60, 10, 60, 30]);
  if (hp.matches) kabar.scrollIntoView({ block: 'start', behavior: caraGulir });
});
