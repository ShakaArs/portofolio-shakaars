/* Lampu sorot di bawah papan nama, menyala di stasiun senja dan malam.
   Kap lampu dan cahayanya digambar sekali jadi satu tekstur, lalu dipasang tiga kali berjajar.
   Ukurannya memakai satuan gambar latar: 0 = sisi bawah papan. */
const LEBAR = 400,
  TINGGI = 470,
  TAJAM = 1.6,
  MULUT = 40; // tinggi mulut kap lampu

export const SOROT = [676, 893, 1110];
export const HANGAT = [1, 0.84, 0.56];
/* Dua bohlam tiang lampu di gambar latar: [x, y, jari-jari pendarnya] */
export const TIANG_LAMPU = [
  [541, 352, 190],
  [507, 398, 130],
];
export const letakSorot = (x, bawahPapan) => [x - LEBAR / 2, bawahPapan - 4, LEBAR, TINGGI];

export function gambarLampu() {
  const k = document.createElement('canvas'),
    w = (k.width = LEBAR * TAJAM),
    h = (k.height = TINGGI * TAJAM),
    c = k.getContext('2d');
  /* Cahaya: melebar ke bawah, pinggirnya lembut, dan memudar sebelum lantai */
  const d = c.createImageData(w, h);
  for (let y = MULUT * TAJAM; y < h; y++) {
    const t = (y / TAJAM - MULUT) / (TINGGI - MULUT),
      separuh = (26 + 168 * t) * TAJAM,
      turun = (1 - t) ** 1.25 * 0.62 + 0.1 * (1 - t);
    for (let x = 0; x < w; x++) {
      const q = 1 - Math.abs(x - w / 2) / separuh;
      if (q <= 0) continue;
      const i = (y * w + x) * 4;
      d.data[i] = 255;
      d.data[i + 1] = 226;
      d.data[i + 2] = 168;
      d.data[i + 3] = 255 * turun * q * q * (3 - 2 * q);
    }
  }
  c.putImageData(d, 0, 0);
  c.scale(TAJAM, TAJAM);
  c.translate(LEBAR / 2, 0);

  const pendar = c.createRadialGradient(0, MULUT, 0, 0, MULUT, 78);
  pendar.addColorStop(0, 'rgba(255,238,200,.85)');
  pendar.addColorStop(0.3, 'rgba(255,226,170,.32)');
  pendar.addColorStop(1, 'rgba(255,214,150,0)');
  c.fillStyle = pendar;
  c.fillRect(-80, 0, 160, 120);

  const besi = c.createLinearGradient(-34, 0, 34, 0);
  besi.addColorStop(0, '#14141f');
  besi.addColorStop(0.35, '#4b4b60');
  besi.addColorStop(0.6, '#26263a');
  besi.addColorStop(1, '#0f0f18');
  c.fillStyle = besi;
  c.fillRect(-4, 0, 8, 16);
  c.beginPath();
  c.moveTo(-9, 13);
  c.quadraticCurveTo(0, 9, 9, 13);
  c.bezierCurveTo(14, 25, 32, 27, 34, MULUT);
  c.lineTo(-34, MULUT);
  c.bezierCurveTo(-32, 27, -14, 25, -9, 13);
  c.fill();
  c.fillStyle = '#fff6e0';
  c.beginPath();
  c.ellipse(0, MULUT, 29, 6.5, 0, 0, Math.PI * 2);
  c.fill();
  return k;
}
