/* Jam tangan di rak barang menunjukkan waktu di perangkat pengunjung. */
const waktu = () => {
  const d = new Date(),
    s = d.getSeconds(),
    m = d.getMinutes() + s / 60,
    j = (d.getHours() % 12) + m / 60,
    gaya = document.documentElement.style;
  gaya.setProperty('--jam', j * 30 + 'deg');
  gaya.setProperty('--menit', m * 6 + 'deg');
  gaya.setProperty('--detik', s * 6 + 'deg');
};
waktu();
setInterval(() => {
  if (!document.hidden) waktu();
}, 1000);
