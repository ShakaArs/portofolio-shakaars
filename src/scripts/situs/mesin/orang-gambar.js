/* Gambar orang-orang di peron, bagian demi bagian: paha, betis, sepatu, badan, kepala, mata, alis, mulut, lengan, dan tangan.
   Satuannya sendiri: telapak kaki di titik nol, ke atas negatif, tinggi orang kira-kira 390.
   Setiap bagian punya poros, titik tempat ia berputar. Yang menggerakkannya ada di orang-tulang.js. */

const G = '#26140f',
  TEBAL = 4.2,
  EMAS = '#f6c22d',
  PUTIH = '#f6f7fb';
/* [kulit, bayangannya, pipi] */
export const KULIT = [
  ['#f1c9a5', '#d79f79', '#ec9f88'],
  ['#e2ad84', '#c4865c', '#d98468'],
  ['#c99168', '#a8714a', '#bd6b4e'],
];
const garis = `stroke="${G}" stroke-width="${TEBAL}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---- Kepala, titik nolnya di tengah wajah ---- */
const WAJAH =
  'M-58-12C-60 12-57 34-43 48C-29 62-13 67 0 67C13 67 29 62 43 48C57 34 60 12 58-12C56-52 32-68 0-68C-32-68-56-52-58-12Z';
const RAMBUT = {
  pendek:
    'M-61 4C-74-36-58-84-6-86C16-90 40-82 50-70C68-56 70-20 61 4C58-6 57-16 52-26C40-28 30-34 22-44C6-30-24-28-46-34C-54-24-58-10-61 4Z',
  belah:
    'M-61 8C-76-34-60-86 0-86C60-86 76-34 61 8C58-6 58-18 50-28C28-30 10-42 2-60C-8-42-28-30-50-28C-58-18-58-6-61 8Z',
  jambul:
    'M-61 4C-72-30-66-66-44-78C-28-94 14-98 38-86C64-76 72-30 61 4C59-8 57-20 50-30C44-46 30-52 10-50C-14-48-34-52-46-40C-54-28-58-12-61 4Z',
  cepak: 'M-60 0C-70-34-52-80 0-81C52-80 70-34 60 0C58-12 56-24 48-36C30-50-30-50-48-36C-56-24-58-12-60 0Z',
};
const ikal = () => {
  const b = [
    [-58, -14, 13],
    [-60, -36, 15],
    [-48, -58, 17],
    [-28, -74, 17],
    [-4, -80, 18],
    [22, -76, 17],
    [44, -62, 17],
    [58, -40, 15],
    [58, -16, 13],
    [-34, -46, 14],
    [-12, -52, 14],
    [12, -52, 14],
    [36, -46, 14],
  ];
  const bulat = (t) => b.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + t}"/>`).join('');
  return `<g fill="${G}">${bulat(2.6)}</g><g fill="#2a1a14">${bulat(-1.4)}</g>`;
};
function rambut(o) {
  if (o.hijab) {
    return `<path d="M0-88C50-88 74-50 71-6C70 26 66 46 84 78C66 106 24 118 0 118C-24 118-66 106-84 78C-66 46-70 26-71-6C-74-50-50-88 0-88ZM0-55C-32-55-49-42-50-8C-50 24-31 58 0 60C31 58 50 24 50-8C49-42 32-55 0-55Z" fill="${o.hijab}" fill-rule="evenodd" ${garis}/>
    <path d="M-52 44C-34 72 26 78 60 64M-66 74C-34 98 26 100 66 84" fill="none" stroke="${G}" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M-40-66C-20-78 14-80 34-70" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".28"/>`;
  }
  if (o.rambut === 'ikal') return ikal();
  if (o.rambut === 'panjang')
    return `<path d="${RAMBUT.belah}" fill="#2a1a14" ${garis}/><path d="M-34-62C-22-74 0-78 14-76" fill="none" stroke="#6b4a3c" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  return `<path d="${RAMBUT[o.rambut] || RAMBUT.pendek}" fill="#1f1512" ${garis}/><path d="M-40-64C-26-76-6-80 10-78" fill="none" stroke="#5d453b" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
}
const PECI = `<path d="M-56-34C-58-66-50-92-46-96C-18-104 18-104 46-96C50-92 58-66 56-34C24-46-24-46-56-34Z" fill="#1c1c24" ${garis}/><path d="M-44-88C-18-95 14-95 34-91" fill="none" stroke="#4a4a5a" stroke-width="4" stroke-linecap="round"/>`;
const CAPING = `<path d="M-104-34C-60-62-20-98 0-112C20-98 60-62 104-34C60-22-60-22-104-34Z" fill="#e3bd76" ${garis}/><path d="M0-108L-60-32M0-108L-20-27M0-108L22-27M0-108L62-32" stroke="#b98f4a" stroke-width="3" fill="none"/>`;

const helm = (w) =>
  `<path d="M-64-30C-68-74-42-108 0-108C42-108 68-74 64-30Z" fill="${w}" ${garis}/><path d="M-11-107C-14-84-14-60-12-36H12C14-60 14-84 11-107Z" fill="#fff" fill-opacity=".45" stroke="${G}" stroke-width="3"/><path d="M-76-28C-50-44 50-44 76-28C78-20 72-16 66-18C30-28-30-28-66-18C-72-16-78-20-76-28Z" fill="${w}" ${garis}/><path d="M-46-66C-42-82-34-90-26-95" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;

/* Alis dan mata terpisah dari wajahnya, supaya bisa melirik, berkedip, dan mengangkat alis */
const ALIS = `<path d="M-40-14C-34-21-20-22-13-17M13-17C20-22 34-21 40-14" fill="none" stroke="#33231d" stroke-width="5.400" stroke-linecap="round"/>`;
const MATA = `<g fill="#2a1712"><ellipse cx="-25" cy="0" rx="6.800" ry="8.600"/><ellipse cx="25" cy="0" rx="6.800" ry="8.600"/></g><g fill="#fff"><circle cx="-22.500" cy="-3.500" r="2.700"/><circle cx="27.500" cy="-3.500" r="2.700"/></g>`;
const wajah = (o) => {
  const [, gelap, pipi] = KULIT[o.kulit];
  return `<path d="M-5 17C-3 21 4 21 6 17" fill="none" stroke="${gelap}" stroke-width="4" stroke-linecap="round"/><g fill="${pipi}" opacity=".5"><ellipse cx="-38" cy="23" rx="10" ry="6"/><ellipse cx="38" cy="23" rx="10" ry="6"/></g>
  ${o.kacamata ? `<g fill="#fff" fill-opacity=".16" stroke="#1d1d25" stroke-width="4"><rect x="-43" y="-9" width="35" height="28" rx="11"/><rect x="8" y="-9" width="35" height="28" rx="11"/></g><path d="M-8 3C-3-1 3-1 8 3M-43 2L-56-2M43 2L56-2" fill="none" stroke="#1d1d25" stroke-width="4"/>` : ''}`;
};
const kepala = (o) => {
  const [k, gelap] = KULIT[o.kulit];
  const telinga = o.hijab
    ? ''
    : `<path d="M-57-6C-70-14-74 6-66 18C-63 24-57 22-56 16ZM57-6C70-14 74 6 66 18C63 24 57 22 56 16Z" fill="${k}" ${garis}/>`;
  return `${telinga}<path d="${WAJAH}" fill="${k}" ${garis}/><path d="M56-18C58 20 48 52 8 65C44 58 57 34 57 6Z" fill="${gelap}" opacity=".5"/>${o.kepala === 'peci' ? rambut({ rambut: 'cepak' }) + PECI : rambut(o)}${o.kepala === 'caping' ? CAPING : o.helm ? helm(o.helm) : ''}`;
};

/* ---- Kaki ---- */
/* Pangkal paha dihitung dari pinggang, dan mata kakinya setinggi ini dari lantai */
export const KAKI = { pangkal: [26, 8], paha: 46, betis: 46, tumit: 13.5 };
const sepatu = (w) => ({
  sepatu: {
    kotak: [-26, -14, 64, 32],
    svg: `<path d="M-17-8C-22 2-23 13-19 13.500H28C35 13.500 34 5 25 1C18-2 14-5 12-9Z" fill="${w}" ${garis}/><path d="M-18 8.500H30" stroke="${G}" stroke-width="2.600" opacity=".45"/>`,
  },
});
const tepiKain = (d) =>
  `<path d="${d}" fill="${G}" stroke="${G}" stroke-width="8.200" stroke-linejoin="round"/>`;
/* Celana: paha dan betis terpisah supaya lututnya menekuk, panggulnya menutupi sambungannya */
const celana = (w, w2) => {
  const paha =
      'M-24 0C-24 16-22 32-20.500 46A20.500 20.500 0 0 0 20.500 46C22 32 24 16 24 0A24 24 0 0 0-24 0Z',
    betis = 'M-20.500 0C-20 16-19 30-18.500 45H18.500C19 30 20 16 20.500 0A20.500 20.500 0 0 0-20.500 0Z',
    kP = [-30, -30, 60, 104],
    kB = [-27, -26, 54, 78];
  return {
    paha0: { kotak: kP, svg: tepiKain(paha) },
    paha1: {
      kotak: kP,
      svg: `<path d="${paha}" fill="${w}"/><path d="M15 2C15 18 14 30 12.500 44" fill="none" stroke="${G}" stroke-width="10" opacity=".13"/>`,
    },
    betis0: { kotak: kB, svg: tepiKain(betis) },
    betis1: {
      kotak: kB,
      svg: `<path d="${betis}" fill="${w}"/><path d="M13 2L11.500 43" stroke="${G}" stroke-width="9" opacity=".13"/><path d="M-11 1C-4 5.500 4 5.500 11 1M-10 38C-4 35 3 36 8 39" fill="none" stroke="${G}" stroke-width="2.600" stroke-linecap="round" opacity=".32"/>`,
    },
    panggul: {
      kotak: [-60, -18, 120, 50],
      svg: `<path d="M-53-14L-51.500 9C-44 16-13 17 0 25C13 17 44 16 51.500 9L53-14Z" fill="${w}"/><path d="M-53-14L-51.500 9M53-14L51.500 9" ${garis}/><path d="M46-12L45 11L30 14L32-12Z" fill="${G}" opacity=".13"/>`,
    },
    ...sepatu(w2),
  };
};
/* Rok: pinggirannya mengikuti langkah dan sedikit tertinggal */
const rok = (w, w2) => ({
  rok: {
    kotak: [-84, -20, 168, 134],
    pusat: [0, 0, 400, 800],
    svg: `<path d="M-52-14L-64 102C-30 110 30 110 64 102L52-14Z" fill="${w}" ${garis}/><path d="M-22 0L-28 100M18 0L24 100" stroke="${G}" stroke-width="3" opacity=".35"/><path d="M50-10L61 100C52 103 44 104 38 104.500L36-10Z" fill="${G}" opacity=".12"/>`,
  },
  ...sepatu(w2),
});

/* ---- Badan ---- */
const TORSO =
  'M-28-244C-50-240-62-230-64-206L-58-112C-30-104 30-104 58-112L64-206C62-230 50-240 28-244C14-232-14-232-28-244Z';
const torso = (w, isi = '') =>
  `<path d="${TORSO}" fill="${w}" ${garis}/><path d="M62-206L57-113C48-110 40-109 32-108L42-226Z" fill="${G}" opacity=".15"/>${isi}`;
/* Kalung tanda pengenal, berporos di leher supaya bisa terayun */
const kalung = (w) =>
  `<path d="M-24 0L0 78L24 0" fill="none" stroke="${w}" stroke-width="7" stroke-linejoin="round"/><rect x="-15" y="76" width="30" height="38" rx="4" fill="#fff" stroke="${G}" stroke-width="3"/><circle cy="89" r="6" fill="${w}"/><path d="M-9 103H9M-6 109H6" stroke="#8b8fb0" stroke-width="2.600"/>`;
const kancing = `<path d="M0-232V-108" stroke="${G}" stroke-width="3"/>`;
const kerah = (w) =>
  `<path d="M-30-246L-36-222L-12-212L0-230L12-212L36-222L30-246L0-226Z" fill="${w}" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/>`;
const saku = (x) =>
  `<g transform="translate(${x} -182)" stroke="${G}" stroke-width="3" stroke-linejoin="round"><path d="M-17 4V36C-17 39-15 40-12 40H12C15 40 17 39 17 36V4" fill="#fff" fill-opacity=".05"/><path d="M-19 0H19V10L0 17L-19 10Z" fill="#fff" fill-opacity=".1"/></g>`;
let nomor = 0;
const batik = (dasar, motif) => {
  const n = 'ob' + nomor++;
  let m = '';
  for (let y = -238; y < -96; y += 23)
    for (let x = -66 + ((y / 23) & 1 ? 13 : 0); x < 72; x += 26)
      m += `<path d="M${x}-${-y - 9}C${x + 8}-${-y - 4} ${x + 8}-${-y + 4} ${x}-${-y + 9}C${x - 8}-${-y + 4} ${x - 8}-${-y - 4} ${x}-${-y - 9}Z"/>`;
  return torso(
    dasar,
    `<clipPath id="${n}"><path d="${TORSO}"/></clipPath><g clip-path="url(#${n})" fill="none" stroke="${motif}" stroke-width="3">${m}</g><path d="${TORSO}" fill="none" ${garis}/>${kancing}${kerah(dasar)}`,
  );
};
const TOGA = `<path d="M-30-244C-58-238-68-224-68-198C-68-140-78-80-86-22C-50-6 50-6 86-22C78-80 68-140 68-198C68-224 58-238 30-244L0-214Z" fill="#23232c" ${garis}/>
  <path d="M-48-150C-50-100-56-60-60-20M48-150C50-100 56-60 60-20M0-150V-12" fill="none" stroke="#0d0d12" stroke-width="3.400" stroke-linecap="round"/><path d="M-22-240L0-198L22-240L0-222Z" fill="${PUTIH}" stroke="${G}" stroke-width="3"/>
  <g stroke="${G}" stroke-width="3.400" stroke-linejoin="round"><path d="M-30-246C-48-240-56-228-54-214L-26-112L-4-118L-12-190Z" fill="#4450e0"/><path d="M30-246C48-240 56-228 54-214L26-112L4-118L12-190Z" fill="#4450e0"/></g><path d="M-40-226L-16-124M40-226L16-124" stroke="#252a86" stroke-width="7"/>`;
const CUMLAUDE = `<path d="M-60-222L-44-236L66-96L58-72Z" fill="#17171d" stroke="${EMAS}" stroke-width="4.600" stroke-linejoin="round"/>`;
const MEDALI = `<circle cy="-122" r="14" fill="${EMAS}" stroke="${G}" stroke-width="3.400"/><circle cy="-122" r="7.500" fill="none" stroke="#a97412" stroke-width="2.600"/>`;
const PAKAIAN = {
  toga: (o) => [sepatu('#17171d'), TOGA + (o.pita ? CUMLAUDE : '') + MEDALI],
  jaket: (o) => [
    o.rok ? rok(o.rok, '#17171d') : celana(o.celana || '#23232c', '#17171d'),
    torso(
      o.baju,
      `${kancing}<path d="M-46-150H-22M22-150H46" stroke="${G}" stroke-width="3" opacity=".5"/>${kerah(o.baju)}<circle cx="32" cy="-190" r="7" fill="#fff" stroke="${G}" stroke-width="2.600"/>`,
    ),
  ],
  kaos: (o) => [
    o.rok ? rok(o.rok, '#4a4a58') : celana(o.celana || '#3a4468', '#eceef5'),
    torso(
      o.baju,
      `<path d="M-26-242C-14-224 14-224 26-242" fill="none" stroke="${G}" stroke-width="3.400"/>`,
    ),
  ],
  kemeja: (o) => [
    o.rok ? rok(o.rok, '#17171d') : celana(o.celana || '#2b2f45', '#17171d'),
    torso(o.baju, `${kancing}${kerah(o.baju)}`),
  ],
  // Kemeja lapangan: dua saku berpenutup, lambang lonjong polos di dada
  seragam: (o) => [
    celana(o.celana, '#2a211d'),
    torso(
      o.baju,
      `${kancing}<g fill="${G}"><circle cx="5" cy="-196" r="2.600"/><circle cx="5" cy="-168" r="2.600"/><circle cx="5" cy="-140" r="2.600"/></g>${saku(-31)}${saku(33)}<ellipse cx="33" cy="-201" rx="15" ry="8.600" fill="#fff" stroke="${G}" stroke-width="2.600"/>${kerah(o.baju)}`,
    ),
  ],
  // Rompi proyek dengan pita pemantul cahaya
  rompi: (o) => [
    o.rok ? rok(o.rok, '#17171d') : celana(o.celana || '#3a4468', '#6b4a2e'),
    torso(
      o.baju,
      `<path d="M-27-243C-50-239-61-229-63-206L-58-112C-42-107-26-106-12-105L-9-190ZM27-243C50-239 61-229 63-206L58-112C42-107 26-106 12-105L9-190Z" fill="#f47b20" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/><path d="M-59-142C-42-137-26-136-12-135M59-142C42-137 26-136 12-135M-40-236L-36-140M40-236L36-140" fill="none" stroke="#f4f1a6" stroke-width="8"/>`,
    ),
  ],
  jas: (o) => [
    o.rok ? rok(o.rok, '#17171d') : celana(o.celana || o.baju, '#17171d'),
    torso(
      o.baju,
      `<path d="M-24-243L0-150L24-243L0-224Z" fill="${o.dalam || PUTIH}" stroke="${G}" stroke-width="3"/><path d="M0-150V-108" stroke="${G}" stroke-width="3"/><path d="M-26-244L-42-214L-22-200L0-150L22-200L42-214L26-244" fill="none" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/>`,
    ),
  ],
  batik: (o) => [
    o.rok ? rok(o.rok, '#17171d') : celana(o.celana || '#2b2f45', '#17171d'),
    batik(o.baju, o.motif),
  ],
  gamis: (o) => [
    sepatu('#4a3a34'),
    `<path d="M-28-244C-52-240-64-228-64-204L-76-14C-40-2 40-2 76-14L64-204C64-228 52-240 28-244C14-232-14-232-28-244Z" fill="${o.baju}" ${garis}/><path d="M-30-150L-38-16M28-150L36-16" stroke="${G}" stroke-width="3" opacity=".35"/><path d="M-60-120C-30-112 30-112 60-120" fill="none" stroke="${o.motif || '#fff'}" stroke-width="5" opacity=".7"/>`,
  ],
};
const LEHER = (k) =>
  `<path d="M-15-262V-236C-8-226 8-226 15-236V-262Z" fill="${KULIT[k][1]}" stroke="${G}" stroke-width="3.400"/>`;
/* Letak tengah wajah dan pangkal leher. Kepala berputar di lehernya. */
export const WAJAH_DI = -302,
  LEHER_DI = -244,
  PINGGANG = -112;

/* Toga dan gamis jatuh sampai mata kaki, jadi badannya satu gambar dengan bawahannya */
export const jubah = (o) => o.pakai === 'toga' || o.pakai === 'gamis';
export const tinggiBadan = (o) => (jubah(o) ? 276 : 170);

/* Semua bagian badan satu orang. Badan berporos di pinggang, isi kepala di tengah wajah, kaki di pangkal dan lututnya.
   pusat: titik yang diam dan jangkauannya saat bagian itu menoleh atau melengkung */
const GERAI = `<path d="M-60-14C-78 52-74 88-62 106H62C74 88 78 52 60-14Z" fill="#2a1a14" ${garis}/>`;
export const badan = (o) => {
  const [k] = KULIT[o.kulit],
    [bawah, atas] = PAKAIAN[o.pakai](o),
    kelopak = `<g fill="${k}"><ellipse cx="-25" cy="0" rx="10" ry="10.500"/><ellipse cx="25" cy="0" rx="10" ry="10.500"/></g>`,
    kM = [-40, -13, 80, 26];
  return {
    ...bawah,
    badan: {
      kotak: [-92, -270 - PINGGANG, 184, tinggiBadan(o)],
      pusat: [0, 0, 74, 900],
      svg: `<g transform="translate(0 ${-PINGGANG})">${LEHER(o.kulit)}${atas}</g>`,
      ...(o.pakai === 'jaket' && { cap: [39, -186 - PINGGANG, 18] }),
    },
    ...(o.kalung && { kalung: { kotak: [-32, -6, 64, 124], svg: kalung(o.kalung) } }),
    kepala: { kotak: [-110, -118, 220, 242], pusat: [0, 0, 78, 92], svg: kepala(o) },
    alis: { kotak: [-46, -26, 92, 18], svg: ALIS },
    mata: { kotak: kM, svg: MATA },
    wajah: { kotak: [-62, -30, 124, 66], svg: wajah(o) },
    ...(o.rambut === 'panjang' && {
      gerai: { kotak: [-84, -20, 168, 132], pusat: [0, 0, 400, 800], svg: GERAI },
    }),
    /* Mata terpejam untuk berkedip, dan mata menyipit untuk tertawa */
    kedip: {
      kotak: kM,
      svg: `${kelopak}<path d="M-34 1C-29 5-21 5-16 1M16 1C21 5 29 5 34 1" fill="none" stroke="${G}" stroke-width="4.400" stroke-linecap="round"/>`,
    },
    tawa: {
      kotak: kM,
      svg: `${kelopak}<path d="M-35 4C-31-8-19-8-15 4M15 4C19-8 31-8 35 4" fill="none" stroke="${G}" stroke-width="4.800" stroke-linecap="round"/>`,
    },
  };
};
/* Mulut berporos di bibir atasnya, jadi bisa terbuka dan menutup */
export const MULUT = {
  kotak: [-26, -4, 52, 40],
  svg: `<path d="M-22 0C-8 4 8 4 22 0C22 20 12 31 0 31C-12 31-22 20-22 0Z" fill="#5a1f1a" stroke="${G}" stroke-width="3.400" stroke-linejoin="round"/><path d="M-18 2.500C-6 6 6 6 18 2.500C17 9 8 11 0 11C-8 11-17 9-18 2.500Z" fill="#fffdf8"/><path d="M-10 25C-6 18 6 18 10 25C6 29-6 29-10 25Z" fill="#d9705f"/>`,
};

/* Mukanya saja, untuk gambar rel. Titik nolnya di tengah wajah. */
export const muka = (o) =>
  (o.rambut === 'panjang' ? GERAI : '') +
  kepala(o) +
  `<g transform="translate(0 5)"><g class="mt">${MATA}</g></g>` +
  wajah(o) +
  ALIS +
  mulut(0.62, 0.9);
export const mulut = (tinggi = 1, lebar = 1) =>
  `<g transform="translate(0 28) scale(${lebar} ${tinggi})">${MULUT.svg}</g>`;

/* ---- Benda. Yang dipegang porosnya di telapak, yang berdiri porosnya di lantai. ---- */
const layarBerdiri = (dalam, bingkai) =>
  `<path d="M-66-60L-92 0M66-60L92 0" stroke="${G}" stroke-width="13" stroke-linecap="round"/><path d="M-66-60L-92 0M66-60L92 0" stroke="#565b78" stroke-width="6" stroke-linecap="round"/><rect x="-146" y="-268" width="292" height="196" rx="12" fill="${bingkai}" ${garis}/><rect x="-134" y="-256" width="268" height="172" rx="6" fill="${dalam}"/>`;
export const BENDA = {
  topiToga: {
    kotak: [-92, -72, 184, 96],
    svg: `<path d="M-54-8C-54 8-50 16-47 18C-20 6 20 6 47 18C50 16 54 8 54-8Z" fill="#17171d" ${garis}/><path d="M-84-26L0-58L84-26L0 6Z" fill="#2a2a35" ${garis}/><path d="M-84-26L0-58L20-50L-62-18Z" fill="#fff" opacity=".12"/><path d="M0-28C-30-22-56-16-64-8V12" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/><path d="M0-28C-30-22-56-16-64-8V12" fill="none" stroke="${EMAS}" stroke-width="3.600" stroke-linecap="round"/><path d="M-69 8H-59V20H-69Z" fill="${EMAS}" stroke="${G}" stroke-width="2.600"/>`,
  },
  ijazah: {
    kotak: [-40, -34, 80, 68],
    svg: `<rect x="-34" y="-27" width="68" height="54" rx="4" fill="#28349a" ${garis}/><circle r="11" fill="none" stroke="${EMAS}" stroke-width="3"/><path d="M-20 19H20M-22-20H22" stroke="${EMAS}" stroke-width="3" stroke-linecap="round"/>`,
  },
  hape: {
    kotak: [-18, -30, 36, 60],
    svg: `<rect x="-13" y="-25" width="26" height="50" rx="5" fill="#20222e" ${garis}/><circle cx="-5" cy="-16" r="3.600" fill="#8d9ac9"/><circle cx="5" cy="-16" r="3.600" fill="#8d9ac9"/>`,
  },
  hapeNyala: {
    kotak: [-18, -30, 36, 60],
    svg: `<rect x="-13" y="-25" width="26" height="50" rx="5" fill="#20222e" ${garis}/><rect x="-9" y="-20" width="18" height="40" rx="2" fill="#e8fff0"/><rect x="-9" y="-20" width="18" height="10" fill="#37b56b"/><path d="M-5-3H5M-5 4H3M-5 11H5" stroke="#37b56b" stroke-width="3"/>`,
  },
  toa: {
    kotak: [-44, -52, 144, 74],
    svg: `<path d="M-30-30L-16-38V-12L-30-20Z" fill="#3a3f5e" ${garis}/><path d="M-18-38H18V-12H-18Z" fill="#eef0f7" ${garis}/><path d="M16-39L78-58C90-48 90-2 78 8L16-11Z" transform="translate(0 0) scale(1 .84) translate(0 -4)" fill="#f06b24" ${garis}/><path d="M-8-12H8L6 18H-6Z" fill="#3a3f5e" ${garis}/>`,
  },
  bunyi: {
    kotak: [-46, -40, 92, 50],
    svg: `<g fill="none" stroke="#f06b24" stroke-width="7" stroke-linecap="round"><path d="M-16 0C-8-7 8-7 16 0"/><path d="M-27-13C-12-24 12-24 27-13"/><path d="M-38-26C-18-41 18-41 38-26"/></g>`,
  },
  tiang: {
    kotak: [-8, -300, 16, 330],
    svg: `<path d="M0-292V24" stroke="${G}" stroke-width="12" stroke-linecap="round"/><path d="M0-292V24" stroke="#d8c9a8" stroke-width="5" stroke-linecap="round"/><circle cy="-292" r="6" fill="${EMAS}"/>`,
  },
  bendera: {
    kotak: [0, -52, 170, 104],
    cap: [83, -4, 38],
    svg: `<rect x="0" y="-48" width="166" height="96" fill="#2b5a9b"/><path d="M0 39H166V48H0Z" fill="#ffd21f"/><path d="M0-48H166V48H0Z" fill="none" stroke="${G}" stroke-width="${TEBAL}"/>`,
  },
  denah: {
    kotak: [-66, -52, 132, 100],
    svg: `<path d="M-58-42H58V38H-58Z" fill="#2f62c9" ${garis}/><path d="M-46-30H46V26H-46ZM-46 0H-8M-8-30V10M-8 26V20M14-30V-6M14 4V26M14 4H46" fill="none" stroke="#dbe8ff" stroke-width="3.400"/><path d="M-8 10A10 10 0 0 1 2 20" fill="none" stroke="#dbe8ff" stroke-width="2.600"/><path d="M-62-44C-68-20-68 16-62 40M62-44C68-20 68 16 62 40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  },
  gulungan: {
    kotak: [-14, -72, 28, 124],
    svg: `<rect x="-9" y="-66" width="18" height="112" rx="8" fill="#e8f0ff" ${garis}/><path d="M-9-34H9M-9 20H9" stroke="#2f62c9" stroke-width="5"/><ellipse cy="-62" rx="9" ry="4.600" fill="#b9cdf5" stroke="${G}" stroke-width="3"/>`,
  },
  tablet: {
    kotak: [-64, -48, 128, 96],
    svg: `<rect x="-58" y="-42" width="116" height="84" rx="10" fill="#17171d" ${garis}/><rect x="-50" y="-34" width="100" height="68" rx="3" fill="#1b2a55"/><rect x="-50" y="-34" width="100" height="10" fill="#f4f5fa"/><path d="M-44-29H-30M12-29H20M26-29H34" stroke="#8b8fb0" stroke-width="3" stroke-linecap="round"/><path d="M-42-12H-4M-42-1H-14" stroke="#fff" stroke-width="5.600" stroke-linecap="round"/><path d="M-9-1H4" stroke="#f6a21b" stroke-width="5.600" stroke-linecap="round"/><rect x="-42" y="11" width="30" height="11" rx="5.500" fill="#e0a63c"/><rect x="12" y="-6" width="30" height="28" rx="4" fill="#fff"/><path d="M18 3H34M18 12H28" stroke="#1b2a55" stroke-width="3.600" stroke-linecap="round"/>`,
  },
  merahPutih: {
    kotak: [0, -58, 190, 116],
    svg: `<rect x="0" y="-54" width="186" height="54" fill="#d8232a"/><rect x="0" y="0" width="186" height="54" fill="#fff"/><path d="M0-54H186V54H0Z" fill="none" stroke="${G}" stroke-width="6"/>`,
  },
  undak: {
    kotak: [-250, -44, 500, 48],
    svg: `<rect x="-244" y="-40" width="488" height="40" rx="5" fill="#8d93ad" ${garis}/><path d="M-240-36H240V-22H-240Z" fill="#b9bfd6"/><path d="M-90-22V-3M90-22V-3" stroke="${G}" stroke-width="3" opacity=".4"/>`,
  },
  berkas: {
    kotak: [-36, -46, 72, 88],
    svg: `<rect x="-30" y="-36" width="60" height="74" rx="5" fill="#b0793f" ${garis}/><rect x="-23" y="-27" width="46" height="59" fill="#fff" stroke="${G}" stroke-width="2.600"/><path d="M-15-14H15M-15-3H15M-15 8H9M-15 19H12" stroke="#8b8fb0" stroke-width="3.600" stroke-linecap="round"/><rect x="-11" y="-43" width="22" height="13" rx="3" fill="#c9cddd" stroke="${G}" stroke-width="3"/>`,
  },
  map: {
    kotak: [-42, -32, 84, 64],
    svg: `<path d="M-36-22H-10L-4-14H36V24H-36Z" fill="#f2b632" ${garis}/><path d="M-30-8H30V-14H-26Z" fill="#fff" opacity=".7"/>`,
  },
  tumpukan: {
    kotak: [-54, -84, 108, 94],
    svg: ['#3f63d8', '#f2b632', '#e8eaf3', '#2f9e6a', '#e8eaf3']
      .map(
        (w, i) =>
          `<rect x="${-46 + ((i * 7) % 9)}" y="${-16 - i * 15}" width="86" height="15" rx="3" fill="${w}" stroke="${G}" stroke-width="3.400"/>`,
      )
      .join(''),
  },
  tong: {
    kotak: [-66, -150, 132, 156],
    svg: `<path d="M-52-120L-42-6C-40 0-36 2-32 2H32C36 2 40 0 42-6L52-120Z" fill="#2f9e5b" ${garis}/><path d="M36-116L30-2H18L24-116Z" fill="${G}" opacity=".16"/><rect x="-60" y="-136" width="120" height="20" rx="7" fill="#37b56b" ${garis}/><g fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"><path d="M-8-88L0-101L15-78"/><path d="M22-66L29-52L3-50"/><path d="M-12-49H-29L-17-74"/></g><path d="M22-86L11-68L3-82ZM-2-60V-40L-13-50ZM-27-84L-6-80L-18-66Z" fill="#fff"/>`,
  },
  botol: {
    kotak: [-13, -30, 26, 60],
    svg: `<path d="M-5-18V-25H5V-18C10-14 10-10 10-6V20C10 24 8 25 5 25H-5C-8 25-10 24-10 20V-6C-10-10-10-14-5-18Z" fill="#a9dcf5" ${garis}/><rect x="-10" y="-2" width="20" height="12" fill="#3f86d8"/>`,
  },
  karung: {
    kotak: [-46, -20, 92, 88],
    svg: `<g transform="translate(0 50)"><path d="M-14-48C-36-36-44 0-34 10C-20 17 20 17 34 10C44 0 36-36 14-48Z" fill="#e9e2cf" ${garis}/><path d="M-16-50C-10-58-14-62-18-65H18C14-62 10-58 16-50C6-46-6-46-16-50Z" fill="#e9e2cf" ${garis}/><path d="M-16-49H16" stroke="#2f9e5b" stroke-width="6"/><path d="M-18-20C-14-6-14 2-16 8M10-26C16-10 16 0 14 8" fill="none" stroke="#b7ab8b" stroke-width="3.400" stroke-linecap="round"/></g>`,
  },
  bibit: {
    kotak: [-36, -76, 72, 90],
    svg: `<path d="M0-16V-48" stroke="#2f7d3c" stroke-width="6" stroke-linecap="round"/><path d="M0-34C-26-36-32-52-30-60C-12-62 0-50 0-34ZM0-44C22-46 30-60 28-70C10-70 0-60 0-44Z" fill="#53b04c" ${garis}/><path d="M-22-18H22L16 8H-16Z" fill="#b8643a" ${garis}/><rect x="-26" y="-24" width="52" height="11" rx="3" fill="#d07a4c" ${garis}/>`,
  },
  layar: { kotak: [-152, -274, 304, 282], svg: layarBerdiri('#1b1f45', '#2c3160') },
  papanTulis: { kotak: [-152, -274, 304, 282], svg: layarBerdiri('#fbfaf5', '#b9bfd6') },
  tajuk: {
    kotak: [-134, -10, 268, 20],
    svg: `<path d="M-128-9H128V9H-128Z" fill="#2c3160"/><circle cx="-118" r="5" fill="#ff7a66"/><circle cx="-102" r="5" fill="#ffc94d"/><circle cx="-86" r="5" fill="#57d08a"/>`,
  },
  /* Putih polos: warnanya diberikan saat digambar */
  polos: { kotak: [-20, -20, 40, 40], svg: '<rect x="-20" y="-20" width="40" height="40" fill="#fff"/>' },
  baris: { kotak: [0, -5, 100, 10], svg: '<rect x="1" y="-4" width="98" height="8" rx="4" fill="#fff"/>' },
  kertas: {
    kotak: [-18, -18, 36, 36],
    svg: '<path d="M-15-15H15V9L9 15H-15Z" fill="#fff" stroke="rgba(38,20,15,.35)" stroke-width="2"/><path d="M-9-5H9M-9 3H4" stroke="rgba(38,20,15,.45)" stroke-width="3"/>',
  },
  meja: {
    kotak: [-112, -134, 224, 140],
    svg: `<path d="M-90-96V0M90-96V0" stroke="${G}" stroke-width="15" stroke-linecap="round"/><path d="M-90-96V0M90-96V0" stroke="#c9ccdb" stroke-width="7" stroke-linecap="round"/><rect x="-106" y="-112" width="212" height="18" rx="6" fill="#e7bd86" ${garis}/>`,
  },
  laptop: {
    kotak: [-54, -70, 108, 76],
    svg: `<path d="M-40-64H40C44-64 46-62 46-58V-8H-46V-58C-46-62-44-64-40-64Z" fill="#c9cddd" ${garis}/><circle cy="-36" r="7" fill="#8b90ab"/><rect x="-50" y="-9" width="100" height="10" rx="4" fill="#e6e8f1" ${garis}/>`,
  },
  /* Sebundel catatan tempel di tangan */
  bundel: {
    kotak: [-24, -24, 48, 48],
    svg: `<path d="M-18-16H18V14L12 20H-18Z" fill="#e8b93a" ${garis}/><path d="M-18-20H18V9L11 16H-18Z" fill="#ffd84d" ${garis}/><path d="M18 9H11V16" fill="none" stroke="${G}" stroke-width="3" stroke-linejoin="round"/>`,
  },
  lampu: {
    kotak: [-32, -46, 64, 76],
    svg: `<path d="M-14 12C-30-4-28-40 0-40C28-40 30-4 14 12Z" fill="#ffd84d" ${garis}/><path d="M-12 14H12V22C12 27-12 27-12 22Z" fill="#c9cddd" ${garis}/><path d="M-8-6L-3-14L3-6L8-14" fill="none" stroke="#c07a10" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/><path d="M-14-22C-12-29-6-32-1-33" fill="none" stroke="#fff" stroke-width="4.600" stroke-linecap="round"/>`,
  },
  panah: {
    kotak: [-90, -60, 190, 116],
    svg: `<path d="M-80 40L-34 8L6 22L72-34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M46-40L80-44L74-12" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
};
