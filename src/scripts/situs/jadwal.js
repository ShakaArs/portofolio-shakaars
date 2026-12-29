/* Monitor jadwal: jamnya berjalan, lamanya dihitung lagi di perangkat pengunjung,
   dan barisnya membawa ke stasiunnya. */
import { lama } from '../../lib/jadwal.ts';
import { $, caraGulir, dekat, diam, teks } from './alat.js';
import { STASIUN } from './isi.js';
import { pilihStasiun } from './stasiun.js';

const monitor = $('jadwal');
if (monitor) {
  const tanggal = new Intl.DateTimeFormat('id', { timeZone: 'Asia/Jakarta', dateStyle: 'full' }),
    jam = new Intl.DateTimeFormat('id', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
  const detak = () => {
    const d = new Date();
    teks('mn-tanggal', tanggal.format(d));
    teks('mn-jam', jam.format(d).replaceAll('.', ':'));
  };
  detak();
  setInterval(() => {
    if (!document.hidden) detak();
  }, 1000);

  monitor.querySelectorAll('.kini button').forEach((b) => {
    // Halamannya bisa tersimpan beberapa lama, jadi bulan yang terus bertambah dihitung ulang di sini
    const hasil = lama(STASIUN[b.dataset.ke]);
    if (hasil) b.querySelector('.mn-lama').textContent = hasil;
  });
  monitor.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    pilihStasiun(+b.dataset.ke);
    $('peta').scrollIntoView({ block: 'start', behavior: caraGulir });
  });

  if (!diam) {
    monitor.classList.add('mati');
    dekat(monitor.querySelector('ol'), '0px 0px -22% 0px', () => monitor.classList.replace('mati', 'nyala'));
  }
}
