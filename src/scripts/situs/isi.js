/* Isi dari database. Server menaruhnya di halaman sebagai JSON, lihat src/pages/index.astro */
const isi = JSON.parse(document.getElementById('isi').textContent);

export const STASIUN = isi.stasiun,
  PROYEK = isi.proyek,
  GERBONG = isi.gerbong,
  UCAPAN = isi.ucapan,
  PROFIL = isi.profil;
export const nomorStasiun = (id) => STASIUN.findIndex((s) => s.id === id);

/* Keadaan halaman yang dibaca beberapa bagian sekaligus */
export const kini = {
  st: 0, // stasiun yang sedang dipilih
  diPeron: true, // karakter masih berdiri di samping kereta pembuka
  ngebut: false, // kereta pembuka terlalu kencang
  bagian: '', // bagian halaman yang sedang dilihat
  fotoBoleh: false, // foto baru diunduh setelah bagiannya hampir terlihat
};
