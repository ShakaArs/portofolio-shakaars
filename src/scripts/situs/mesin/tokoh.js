/* Tokoh: karikatur Shaka berseragam PPKA, atau berjubah wisuda di stasiun kuliah.
   Tokoh(el) menggambar tokohnya di dalam el, lalu mengembalikan { pose(nama), hidup(ya), wisuda(ya) }.
   Pose: santai, sapa, arah, raih, angkat (topi), turun, peluit, kaget, dan awas (peluit dan tongkat merah).
   Lengannya digerakkan pegas, dan berhenti menggambar begitu pegasnya tenang. */

const G = '#26140f',
  K = '#e4b08a',
  KG = '#c48760',
  KT = '#f3cdab',
  KP = '#fae0c8',
  KM = '#d28a6a',
  GH = '#74402b',
  PUTIH = '#f6f7fb',
  ABU = '#d3d7e6',
  BIRU = '#2b2f63',
  BIRUG = '#1d2049',
  EMAS = '#f6c22d';
const kanvas = (kelas, isi) =>
  `<svg class="${kelas}" viewBox="-220 -190 440 562" aria-hidden="true">${isi}</svg>`;

/* Topi: pita-pita melengkung di antara tepi bawah (0) dan tepi atas (1) */
const lengkung = (t) => [107 + 11 * t, -106 - 80 * t, -150 - 114 * t];
const pita = (a, b, warna) => {
  const [x, y, c] = lengkung(a),
    [X, Y, C] = lengkung(b);
  return `<path fill="${warna}" d="M${-x} ${y}Q0 ${c} ${x} ${y}L${X} ${Y}Q0 ${C} ${-X} ${Y}Z"/>`;
};
const tepiTopi = (() => {
  const [x, y, c] = lengkung(0),
    [X, Y, C] = lengkung(1);
  return `M${-x} ${y}Q0 ${c} ${x} ${y}L${X} ${Y}Q0 ${C} ${-X} ${Y}Z`;
})();
const bulu = (s) =>
  `<g transform="scale(${s} 1)"><path d="M8-3C16-13 26-15 33-13C31-8 26-5 21-4C24-3 27-3 29-2C26 2 21 3 17 2C19 4 20 5 21 7C16 8 11 6 8 3Z"/></g>`;
const lambang = `<g transform="translate(0 -176) scale(.94)"><path d="M0-31C15-31 31-20 35-1C37 15 27 24 0 25C-27 24-37 15-35-1C-31-20-15-31 0-31Z" fill="#17130f" stroke="${G}" stroke-width="3"/><path d="M0-26C13-26 26-16 30-1C31 12 23 19 0 20C-23 19-31 12-30-1C-26-16-13-26 0-26Z" fill="none" stroke="${EMAS}" stroke-width="1.600"/><g fill="${EMAS}" transform="scale(.82)">${bulu(1)}${bulu(-1)}</g><circle r="8.500" fill="#17130f" stroke="${EMAS}" stroke-width="3"/><path d="M0-7V7M-7 0H7M-5-5L5 5M5-5L-5 5" stroke="${EMAS}" stroke-width="1.300"/></g>`;
const TOGA = `<g class="tk-toga" stroke-linejoin="round"><path d="M-192-188L0-287L190-188L107-80C60-104-54-104-103-80Z" fill="#191920" stroke="#0b0b0f" stroke-width="5"/><path d="M-192-188L0-287L190-188L0-243Z" fill="#2c2c38"/>
  <path d="M-105-82C-110-120-108-158-100-184C-54-212 58-212 104-184C112-158 114-120 109-82C64-138-58-138-105-82Z" fill="#24242e" stroke="#0b0b0f" stroke-width="5"/><path d="M-94-170C-50-196 50-196 98-172" fill="none" stroke="#474758" stroke-width="3" opacity=".8"/>
  <path d="M-4-262C-70-250-122-226-142-204C-152-186-148-140-150-112" fill="none" stroke="#0b0b0f" stroke-width="8" stroke-linecap="round"/><path d="M-4-262C-70-250-122-226-142-204C-152-186-148-140-150-112" fill="none" stroke="#55556a" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 7"/>
  <circle cy="-262" r="8" fill="#2c2c38" stroke="#0b0b0f" stroke-width="4"/><path d="M-160-112H-140L-134-46C-142-40-158-40-166-46Z" fill="#24242e" stroke="#0b0b0f" stroke-width="4"/><path d="M-160-101H-140" stroke="${EMAS}" stroke-width="6"/><path d="M-157-90L-160-48M-150-90V-44M-143-90L-140-48" stroke="#55556a" stroke-width="2.200"/></g>`;
const TOPI = `<g class="tk-topi">${TOGA}<g class="tk-ppka"><g clip-path="url(#tk-cap)">${pita(0, 1, '#d9262c')}${pita(0.29, 0.36, EMAS)}${pita(0.41, 0.66, '#bdbccb')}${pita(0.71, 0.78, EMAS)}${pita(0, 0.17, '#a81a20')}
    <path d="M56-250H140V-96H70C80-140 76-206 56-250Z" fill="#5b0a12" opacity=".22"/><path d="M-102-250H-76C-88-204-90-150-85-100H-101Z" fill="#fff" opacity=".22"/></g>
  <path d="${tepiTopi}" fill="none" stroke="${G}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M${-lengkung(0.17)[0]} ${lengkung(0.17)[1]}Q0 ${lengkung(0.17)[2]} ${lengkung(0.17)[0]} ${lengkung(0.17)[1]}" fill="none" stroke="${G}" stroke-width="4"/>${lambang}</g></g>`;

/* Wajah: titik-titiknya mengikuti ukuran dari foto, termasuk arah menoleh yang sedikit ke kanan */
const WAJAH =
  'M-101-70C-103-40-102 0-99 30C-97 52-91 72-80 89C-66 106-42 117-12 119C4 121 20 121 34 118C58 113 76 99 86 80C95 64 98 46 100 26C103 0 102-42 98-70C88-118 48-152 0-152C-48-152-92-118-101-70Z';
const KEPALA = `
  <defs><clipPath id="tk-wajah"><path d="${WAJAH}"/></clipPath><clipPath id="tk-mki"><path d="M-62-39C-55-48-48-51-41-51C-32-51-25-46-19-40C-29-37-50-36-62-39Z"/></clipPath><clipPath id="tk-mka"><path d="M31-40C38-47 45-51 53-51C61-51 69-47 75-38C63-36 42-36 31-40Z"/></clipPath><clipPath id="tk-cap"><path d="${tepiTopi}"/></clipPath></defs>
  <g stroke-linejoin="round" stroke-linecap="round">
  <path d="M-96-14C-106-28-123-24-125-4C-126 14-118 30-112 42C-108 52-99 57-95 46Z" fill="${K}" stroke="${G}" stroke-width="4.500"/><path d="M-103-10C-113-16-117-4-114 8C-112 17-106 20-105 32C-101 22-101 4-103-10Z" fill="${KM}"/>
  <path d="M97-14C106-28 119-24 120-6C121 12 113 28 109 40C106 52 99 56 95 46Z" fill="${K}" stroke="${G}" stroke-width="4.500"/><path d="M103-10C110-17 114-6 112 6C110 16 105 20 104 32C100 20 101 2 103-10Z" fill="${KM}"/>
  <path d="${WAJAH}" fill="${K}"/>
  <g clip-path="url(#tk-wajah)" stroke="none">
    <path d="M112-90C88-62 96-20 86 16C80 44 74 66 58 84C34 104-22 108-58 88C-78 76-88 50-94 20L-116 20L-110 132H120Z" fill="${KG}" opacity=".42"/>
    <path d="M-112-160H112V-92C92-110 52-124 0-124C-52-124-92-110-112-92Z" fill="${KG}" opacity=".6"/>
    <path d="M-28-98C-10-112 34-112 50-98C40-84 24-90 8-88C-6-86-22-86-28-98Z" fill="${KT}" opacity=".75"/>
    <path d="M-88-14C-78-26-46-22-32-10C-34 8-52 14-68 12C-82 10-90 0-88-14ZM54-10C66-22 86-20 92-10C92 6 82 14 70 12C60 10 54 2 54-10Z" fill="${KT}" opacity=".42"/>
    <path d="M-14 92C-2 85 24 85 34 92C26 103-6 103-14 92Z" fill="${KT}" opacity=".6"/>
    <path d="M-20-40C-14-24-16-14-24-6C-34 2-34 14-22 12L40 12C54 14 52 0 44-6C36-14 34-24 34-40C28-26 26-12 26-6H-6C-8-12-12-26-20-40Z" fill="${KG}" opacity=".4"/>
  </g>
  <path d="${WAJAH}" fill="none" stroke="${G}" stroke-width="5"/>
  <path class="tk-rambut" d="M-101-16C-104-22-110-26-113-32C-120-44-126-58-126-74L-131-76L-125-88C-126-98-121-106-115-110L-119-114L-105-121C-105-136-100-146-90-153C-76-170-62-184-48-191C-36-202-14-209 8-208C28-208 44-200 58-190C78-180 92-164 99-142C106-124 108-104 108-84C108-60 106-40 101-18C99-34 98-52 95-68C90-82 82-98 70-110C56-124 44-134 24-142C4-146-14-150-34-147C-48-142-56-134-62-122C-72-108-80-96-88-84C-96-72-99-46-101-16Z" fill="#191210"/>
  <path d="M-118-84C-119-70-114-56-108-44M-108-104C-112-92-112-80-108-66M-98-108C-101-98-102-88-101-78M100-104C102-90 102-76 101-62" fill="none" stroke="#57463f" stroke-width="2.600"/>
  <path class="tk-helai" d="M-92-138C-70-160-40-176-6-180M-78-134C-54-156-20-168 20-166M-46-160C-10-170 40-164 70-140M20-190C50-184 74-168 86-144" fill="none" stroke="#4a3b35" stroke-width="3"/>
  ${TOPI}
  <g class="tk-alis"><g fill="#33231d"><path d="M-79-59C-70-72-57-81-44-83C-32-84-20-81-11-76C-9-74-10-71-13-70.500C-25-73-40-74.500-52-72C-62-70-71-65-79-59Z"/><path d="M85-58C77-69 66-78.500 53-81C42-82 31-80 23-75C21-73 22-70 25-69.500C37-72 48-73.500 59-71C69-69 78-64 85-58Z"/></g></g>
  <g class="tk-buka">
    <path d="M-62-39C-55-48-48-51-41-51C-32-51-25-46-19-40C-29-37-50-36-62-39Z" fill="#fffaf5"/><g clip-path="url(#tk-mki)"><circle cx="-41" cy="-45" r="9" fill="#2a1712"/><circle cx="-37.500" cy="-47" r="2.500" fill="#fff"/></g>
    <path d="M-68-37C-59-47-51-52-41-52C-31-52-24-47-18-39.500" fill="none" stroke="${G}" stroke-width="4.400"/><path d="M-60-38C-48-35.500-32-35.500-21-39" fill="none" stroke="${GH}" stroke-width="2"/>
    <path d="M-62-52C-54-61-34-64-22-52" fill="none" stroke="${KG}" stroke-width="2.600"/><path d="M-57-29C-48-25-34-25-25-30" fill="none" stroke="${KM}" stroke-width="2.600" opacity=".75"/>
    <path d="M31-40C38-47 45-51 53-51C61-51 69-47 75-38C63-36 42-36 31-40Z" fill="#fffaf5"/><g clip-path="url(#tk-mka)"><circle cx="51" cy="-45" r="9" fill="#2a1712"/><circle cx="54.500" cy="-47" r="2.500" fill="#fff"/></g>
    <path d="M30-40.500C36-47 43-52 53-52C63-52 72-47 81-36.500" fill="none" stroke="${G}" stroke-width="4.400"/><path d="M33-39C44-35.500 60-35.500 73-38" fill="none" stroke="${GH}" stroke-width="2"/>
    <path d="M34-52C46-64 66-61 74-52" fill="none" stroke="${KG}" stroke-width="2.600"/><path d="M37-30C46-25 60-25 69-29" fill="none" stroke="${KM}" stroke-width="2.600" opacity=".75"/></g>
  <g class="tk-pejam" fill="none" stroke="${G}" stroke-width="4.600"><path d="M-66-41C-54-34-32-33-19-41"/><path d="M31-41C44-33 66-34 79-40"/></g>
  <g class="tk-belalak"><ellipse cx="-41" cy="-44" rx="20" ry="15.500" fill="#fffaf5" stroke="${G}" stroke-width="4"/><circle cx="-39" cy="-44" r="8" fill="#2a1712"/><circle cx="-36" cy="-47" r="2.500" fill="#fff"/><ellipse cx="53" cy="-44" rx="20" ry="15.500" fill="#fffaf5" stroke="${G}" stroke-width="4"/><circle cx="53" cy="-44" r="8" fill="#2a1712"/><circle cx="56" cy="-47" r="2.500" fill="#fff"/></g>
  <path d="M6-46C8-34 7-24 3-14C-1-3 21-3 18-14C14-24 13-34 14-46C12-50 8-50 6-46Z" fill="${KP}" opacity=".55"/><ellipse cx="10.500" cy="-11" rx="6.500" ry="4.500" fill="#fff" opacity=".5"/>
  <g fill="none" stroke="${GH}" stroke-width="3.200"><path d="M-14 7C-26 7-27-9-16-13M34 7C46 7 47-9 36-13"/><path d="M-10 6C-6 2 0 4 4 8C8 11 13 11 17 8C21 4 26 2 30 6"/></g><path d="M-9 6C-5 2-1 4 2 7C-2 9-7 9-9 6ZM29 6C25 2 21 4 18 7C22 9 27 9 29 6Z" fill="${GH}"/>
  <g class="tk-senyum"><path d="M-26-2C-38 8-47 20-49 40M47-2C57 8 65 20 67 40" fill="none" stroke="${KG}" stroke-width="3.400"/>
    <path d="M-42 39C-28 31-12 25 0 25C5 25 8 27 11 27C14 27 17 25 22 25C34 26 47 32 59 39C51 60 32 72 9 72C-14 72-33 60-42 39Z" fill="#bd7561"/>
    <path d="M-42 39C-28 31-12 25 0 25C5 25 8 27 11 27C14 27 17 25 22 25C34 26 47 32 59 39C44 43 26 44 9 44C-8 44-26 43-42 39Z" fill="#96594a"/>
    <path d="M-39 40.500C-24 43-8 43.500 9 43.500C26 43.500 42 43 56 40.500C47 54 30 61 9 61C-12 61-30 54-39 40.500Z" fill="#3d1512"/>
    <path d="M-29 42C-16 43.300-4 43.500 9 43.500C22 43.500 33 43.300 46 42C39 52 26 57 9 57C-8 57-22 52-29 42Z" fill="#fffdf8"/><path d="M9 44V56.500M-3 44V56M21 44V56M-14 43.500V53.500M32 43.500V53.500" stroke="#ddd0c6" stroke-width="1.500"/>
    <path d="M-42 39C-26 43-8 43.500 9 43.500C26 43.500 43 43 59 39" fill="none" stroke="#4a221a" stroke-width="2.600"/><path d="M-48 34C-49 38-47 42-43 44M65 34C66 38 64 42 60 44" fill="none" stroke="${GH}" stroke-width="2.800"/><path d="M-6 80C4 83 14 83 24 80" fill="none" stroke="${KG}" stroke-width="3"/></g>
  <g class="tk-kaget"><path d="M-12 44C-12 32-3 28 9 28C21 28 30 32 30 44C30 62 22 74 9 74C-4 74-12 62-12 44Z" fill="#3d1512" stroke="${G}" stroke-width="4"/><path d="M-7 39C-2 32 20 32 25 39C20 43-2 43-7 39Z" fill="#fffdf8"/><path d="M-4 64C1 56 17 56 22 64C18 73 0 73-4 64Z" fill="#c65a55"/></g>
  <g class="tk-tiup"><path d="M-74 18C-86 34-80 58-58 60M90 18C102 34 96 58 76 60" fill="none" stroke="${KG}" stroke-width="3.600"/><path d="M-72 22C-62 14-44 18-42 30C-46 44-66 46-72 22ZM86 22C78 14 62 18 60 30C64 44 82 46 86 22Z" fill="#e58a6b" opacity=".5"/><path d="M-6 46C-4 38 2 36 9 36C16 36 22 38 24 46C22 54 16 56 9 56C2 56-4 54-6 46Z" fill="#a85c4f" stroke="${GH}" stroke-width="3"/></g>
  </g>`;

const pundak = (s) =>
  `<g transform="scale(${s} 1)"><path d="M46 143L96 156C101 158 102 163 99 168L95 172L42 157Z" fill="${BIRU}" stroke="${G}" stroke-width="3.600" stroke-linejoin="round"/><path d="M80 154L77 165M87 156L84 167M73 152L70 163" stroke="${EMAS}" stroke-width="3.200"/></g>`;
const saku = (x) =>
  `<g transform="translate(${x} 222)" fill="${PUTIH}" stroke="${G}" stroke-width="2.800" stroke-linejoin="round"><path d="M-21 4H21V40C21 45 18 47 14 47H-14C-18 47-21 45-21 40Z"/><path d="M-24 0H24V11C24 15 21 17 17 17H-17C-21 17-24 15-24 11Z"/></g>`;
const BADAN = `<g class="tk-seragam">
  <path d="M-86 330C-90 350-92 366-92 390V450H92V390C92 366 90 350 86 330Z" fill="${BIRU}" stroke="${G}" stroke-width="4.500"/><path d="M0 346V450" stroke="${G}" stroke-width="3"/>
  <path d="M-34 96V146L0 176L34 146V96Z" fill="${KG}" stroke="${G}" stroke-width="4.500"/>
  <path d="M-36 136C-58 146-84 148-99 160C-106 168-100 196-93 222C-90 262-91 300-89 336H89C91 300 90 262 93 222C100 196 106 168 99 160C84 148 58 146 36 136L0 172Z" fill="${PUTIH}" stroke="${G}" stroke-width="4.500" stroke-linejoin="round"/>
  <path d="M91 226C76 262 80 300 58 334H87C89 300 89 262 91 226ZM-91 226C-86 262-88 300-86 334H-78C-80 296-80 260-91 226ZM16 176L30 330L22 334L8 200Z" fill="${ABU}"/>
  <path d="M-60 146C-30 168 30 168 60 146L40 138L0 172L-40 138Z" fill="${ABU}"/>
  ${pundak(1)}${pundak(-1)}${saku(-52)}${saku(52)}
  <g transform="translate(-52 207)"><rect x="-29" y="-7" width="58" height="13" rx="2" fill="#1b1d2e"/><text y="3" text-anchor="middle" font-size="7.600" font-weight="700" textLength="52" lengthAdjust="spacingAndGlyphs" fill="#fff">SHAKA ARISYA</text></g>
  <g transform="translate(52 192) scale(.72)" fill="${EMAS}" stroke="${G}" stroke-width="1.600">${bulu(1)}${bulu(-1)}<circle r="7.500" fill="#2f8f4e"/></g>
  <image href="/img/logo-kai.webp" x="35" y="201" width="34" height="14.500"/>
  <path d="M-10 164L10 164L15 178L22 306L0 326L-22 306L-15 178Z" fill="${BIRU}" stroke="${G}" stroke-width="4" stroke-linejoin="round"/><path d="M3 184L18 306L2 321Z" fill="${BIRUG}" opacity=".7"/>
  <path d="M-15 262H15" stroke="#e9ecf6" stroke-width="4"/>
  <path d="M-13 156H13L10 180H-10Z" fill="${BIRU}" stroke="${G}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-36 126L-46 142L-27 184L0 160L27 184L46 142L36 126L0 158Z" fill="${PUTIH}" stroke="${G}" stroke-width="4.500" stroke-linejoin="round"/>
  <path d="M-90 326H90V345H-90Z" fill="#22222b" stroke="${G}" stroke-width="4"/><rect x="-16" y="324" width="32" height="23" rx="3" fill="${EMAS}" stroke="${G}" stroke-width="3.600"/><rect x="-8" y="331" width="16" height="9" rx="1.500" fill="#22222b"/></g>`;

const HITAM = '#1d1d25',
  TINTA = '#0a0a0e',
  LILA = '#3f4bdc',
  LILAG = '#1f2657';
const kerah = (s) =>
  `<g transform="scale(${s} 1)"><path d="M30 128C54 144 88 148 110 166L119 192C84 184 58 194 34 216L2 186Z" fill="${LILAG}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><path d="M114 179C82 172 54 182 30 205" fill="none" stroke="${LILA}" stroke-width="11"/></g>`;
const selempang = (s) =>
  `<g transform="scale(${s} 1)"><path d="M26 140C40 144 50 148 58 154C54 200 52 262 53 312H13C14 262 16 206 12 168Z" fill="${LILA}" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><path d="M38 146C33 200 32 262 33 311" fill="none" stroke="${LILAG}" stroke-width="12"/><path d="M15 316V336M21 316V338M27 316V337M33 316V338M39 316V337M45 316V338M51 316V336" stroke="${LILA}" stroke-width="3.800" stroke-linecap="round"/></g>`;
const GAUN = `<g class="tk-gaun">
  <path d="M-34 96V146L0 176L34 146V96Z" fill="${KG}" stroke="${G}" stroke-width="4.500"/>
  <path d="M-36 134C-60 146-92 148-108 164C-118 176-112 210-106 238C-108 300-114 380-118 452H118C114 380 108 300 106 238C112 210 118 176 108 164C92 148 60 146 36 134L0 174Z" fill="${HITAM}" stroke="${TINTA}" stroke-width="4.500" stroke-linejoin="round"/>
  <path d="M-88 232C-84 290-90 350-94 440M88 232C84 290 90 350 94 440M66 330C62 370 64 410 68 446M-64 340C-62 380-64 410-66 446" fill="none" stroke="#3a3a48" stroke-width="4" stroke-linecap="round"/><path d="M0 200V450" stroke="${TINTA}" stroke-width="3"/>
  <path d="M-26 150L0 206L26 150L0 170Z" fill="${LILAG}" stroke="${TINTA}" stroke-width="3"/>
  ${kerah(1)}${kerah(-1)}${selempang(1)}${selempang(-1)}
  <g><path d="M-107 170C-98 158-84 152-66 149L112 292L108 338Z" fill="${HITAM}" stroke="${EMAS}" stroke-width="5.500" stroke-linejoin="round"/><text transform="translate(18 252) rotate(39.500)" text-anchor="middle" font-size="26" font-weight="700" textLength="142" lengthAdjust="spacingAndGlyphs" fill="${EMAS}" dy="4">CUMLAUDE</text></g>
  <g transform="translate(-22 300)"><circle r="25" fill="#d99a1c" stroke="${TINTA}" stroke-width="4"/><circle r="19" fill="${EMAS}" stroke="#b57a10" stroke-width="2"/><path d="M-13-2L0-9L13-2L0 5ZM-7 3V9C-3 13 3 13 7 9V3" fill="none" stroke="#7a5208" stroke-width="2.600" stroke-linejoin="round"/><path d="M-15-12C-10-18-2-20 5-19" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/></g>
  <path d="M-36 124L-44 138L-26 176L0 158L26 176L44 138L36 124L0 156Z" fill="${PUTIH}" stroke="${G}" stroke-width="4.500" stroke-linejoin="round"/><circle cx="-13" cy="163" r="3" fill="#2a2a34"/></g>`;

/* Tangan digambar menghadap ke atas, dengan pergelangan di titik nol */
const jari = [
  [-13, -34, -21, -58, 10.5],
  [-4.5, -38, -8, -69, 11.5],
  [5, -38, 6, -72, 11.5],
  [14, -34, 20, -65, 11],
  [11, -14, 31, -35, 12.5],
];
const garis = (w, tebal) =>
  jari
    .map((j) => `<path d="M${j[0]} ${j[1]}L${j[2]} ${j[3]}" stroke="${w}" stroke-width="${j[4] + tebal}"/>`)
    .join('');
const telapak = 'M-13 4C-19-8-21-26-18-38C-10-47 12-47 19-37C21-24 18-8 13 4Z';
const TERBUKA = `<g fill="none" stroke-linecap="round">${garis(G, 8)}</g><path d="${telapak}" fill="${G}" stroke="${G}" stroke-width="8"/><g fill="none" stroke-linecap="round">${garis(K, 0)}</g><path d="${telapak}" fill="${K}"/><path d="M-11-24C-2-31 8-30 14-24M12-10C5-12 1-19 3-26" fill="none" stroke="${KG}" stroke-width="2.800" stroke-linecap="round"/>`;
const LEMAS = `<path d="M-12 3C-19-8-20-22-15-34C-10-44 8-46 14-37C20-26 18-8 12 3Z" fill="${K}" stroke="${G}" stroke-width="4"/><path d="M-6-41L-7-24M1-43V-24M8-41L7-25" stroke="${G}" stroke-width="2.800" stroke-linecap="round"/><path d="M12-2C22-8 23-20 17-28" fill="${K}" stroke="${G}" stroke-width="4" stroke-linecap="round"/>`;
const TONGKAT = `<path d="M0 14V-78" stroke="${G}" stroke-width="14" stroke-linecap="round"/><path d="M0 14V-78" stroke="#f1e6d6" stroke-width="7" stroke-linecap="round"/>
  <circle cy="-112" r="46" fill="${G}"/><circle cy="-112" r="41.500" fill="#fff"/><circle cy="-112" r="34" fill="#e0232b"/><path d="M-22-124C-18-134-8-139 2-138" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>
  <path d="M-12 3C-17-4-17-10-16-16H15C17-8 15-2 12 3Z" fill="${K}" stroke="${G}" stroke-width="4"/>${[-10, -19.5, -29, -38].map((y, i) => `<rect x="${-16 + i}" y="${y - 5}" width="${32 - i * 2}" height="11" rx="5.500" fill="${K}" stroke="${G}" stroke-width="3.400"/>`).join('')}`;
const PELUIT = `<g transform="translate(0 -52)"><path d="M-9 15C-15 9-14-1-7-4L-6-17H5L6-4C14 0 15 10 9 15C4 20-4 20-9 15Z" fill="#e9edf5" stroke="${G}" stroke-width="3.600" stroke-linejoin="round"/><circle cy="6" r="4.200" fill="#8b93a8" stroke="${G}" stroke-width="2.200"/><path d="M-3-14V-7" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></g>`;
const kulit = `<path class="tk-kulit" fill="${K}"/><path class="tk-bayang" fill="none" stroke="${KG}" stroke-width="6" stroke-linecap="round" opacity=".5"/><path class="tk-tepi" fill="none" stroke="${G}" stroke-width="4.500" stroke-linejoin="round"/>`;
const tangan = `<g class="tk-tangan"><g class="tk-p">${PELUIT}</g><g class="tk-a">${LEMAS}</g><g class="tk-b">${TERBUKA}</g></g>`;
const baju = `<path class="tk-baju" fill="${PUTIH}" stroke="${G}" stroke-width="4.500" stroke-linejoin="round"/><path class="tk-kelim" fill="none" stroke="${G}" stroke-width="2.400"/><path class="tk-ujung" fill="#f7b91a" stroke="${G}" stroke-width="4" stroke-linejoin="round"/>`;
const KIRI = `<g class="tk-kiri">${kulit}${baju}${tangan}</g>`;
const KANAN = `<g class="tk-kanan">${kulit}${baju}<g class="tk-tangan"><g class="tk-a"><g transform="scale(-1 1)">${LEMAS}</g></g><g class="tk-t" transform="scale(1.120)">${TONGKAT}</g></g></g>`;
const BUNYI = `<g class="tk-bunyi" fill="none" stroke="#f06b24" stroke-width="6" stroke-linecap="round"><path d="M-128 40C-134 56-134 74-128 90"/><path d="M-146 30C-154 54-154 78-146 100"/><path d="M-164 20C-174 52-174 82-164 110"/></g>`;

/* Lengan lentur: garis tengah bahu, siku, pergelangan dilunakkan di siku lalu diberi tebal */
const RAD = Math.PI / 180,
  BAHU = [84, 176],
  N = 30;
const f = (n) => n.toFixed(1),
  titik = (p) => f(p[0]) + ' ' + f(p[1]);
const camp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
function sisi(P, tebal, a, b) {
  const ki = [],
    ka = [];
  for (let i = a; i <= b; i++) {
    const p = P[i],
      q = P[Math.min(N, i + 1)],
      o = P[Math.max(0, i - 1)],
      dx = q[0] - o[0],
      dy = q[1] - o[1],
      l = Math.hypot(dx, dy) || 1,
      t = tebal(i / N);
    ki.push([p[0] - (dy / l) * t, p[1] + (dx / l) * t]);
    ka.push([p[0] + (dy / l) * t, p[1] - (dx / l) * t]);
  }
  return [ki, ka];
}
const garisan = (a) => a.map(titik).join('L');
function pergelangan(s, a1, a2, l1, l2) {
  const S = [BAHU[0] * s + Math.sin(a1 * RAD) * l1 * s, BAHU[1] + Math.cos(a1 * RAD) * l1];
  return [S, [S[0] + Math.sin(a2 * RAD) * l2 * s, S[1] + Math.cos(a2 * RAD) * l2]];
}
function lengan(g, s, a1, a2, l1, l2, lentik, depan, jubah) {
  const B = [BAHU[0] * s, BAHU[1]],
    [S, T] = pergelangan(s, a1, a2, l1, l2),
    P = [],
    a = camp(B, S, 0.58),
    b = camp(S, T, 0.42);
  for (let i = 0; i <= 8; i++) P.push(camp(B, a, i / 8));
  for (let i = 1; i <= 13; i++) {
    const t = i / 13;
    P.push(camp(camp(a, S, t), camp(S, b, t), t));
  }
  for (let i = 1; i <= N - 21; i++) P.push(camp(b, T, i / (N - 21)));
  const [k1, k2] = sisi(P, (t) => 23 - 10.5 * t, depan ? 14 : 0, N),
    by = sisi(P, (t) => (s > 0 ? -1 : 1) * (15 - 9 * t), depan ? 15 : 11, N - 1)[0],
    putar = `translate(${titik(T)}) rotate(${f((180 - a2) * s + lentik)})`;
  g.kulit.setAttribute('d', 'M' + garisan(k1) + 'L' + garisan(k2.slice().reverse()) + 'Z');
  g.tepi.setAttribute('d', 'M' + garisan(k1) + 'M' + garisan(k2));
  g.bayang.setAttribute('d', 'M' + garisan(by));
  g.tangan.setAttribute('transform', putar);
  if (jubah || g.ujung.hasAttribute('d')) {
    // lengan panjang jubah, dengan ujung kuning di pergelangan
    const [c1, c2] = sisi(P, (t) => 26 + 7 * t, depan ? 14 : 0, 26),
      [u1, u2] = sisi(P, (t) => 27.5 + 7 * t, 23, 27),
      gelap = (a, b) => (jubah ? 'M' + garisan(a) + 'L' + garisan(b.slice().reverse()) + 'Z' : '');
    g.baju.setAttribute('d', gelap(c1, c2));
    g.ujung.setAttribute('d', gelap(u1, u2));
    g.kelim.setAttribute('d', '');
    if (!jubah) g.ujung.removeAttribute('d');
  }
  if (jubah || depan) return;
  const [c1, c2] = sisi(P, (t) => 25 + 9 * t, 0, 10),
    [h1, h2] = sisi(P, (t) => 24.5 + 9 * t, 8, 8),
    luar = (m, o) => {
      const l = Math.hypot(m[0] - o[0], m[1] - o[1]) || 1;
      return titik([m[0] + ((m[0] - o[0]) / l) * 11, m[1] + ((m[1] - o[1]) / l) * 11]);
    };
  g.baju.setAttribute('d', 'M' + garisan(c1) + 'Q' + luar(P[10], P[9]) + ' ' + garisan(c2.reverse()) + 'Z');
  g.kelim.setAttribute('d', 'M' + titik(h1[0]) + 'Q' + luar(P[8], P[7]) + ' ' + titik(h2[0]));
}

/* Pose lengan. a = lengan yang melambai, b = lengan tongkat. Sudut diukur dari arah lurus ke bawah
   dan membuka ke luar; l = panjang ruasnya. Kepala dan badan sengaja diam. */
const DIAM = { a1: 12, a2: 3, al: 80, am: 82, b1: 12, b2: 3, bl: 80, bm: 82, pegang: 0 };
const PELUITAN = { a1: 114.4, a2: 237.6, al: 58, am: 100 },
  MERAH = { b1: 101, b2: 167, bl: 76, bm: 80 };
const RAIH = { a1: 154, a2: 190, al: 112, am: 117 };
const POSE = {
  santai: DIAM,
  sapa: { ...DIAM, a1: 66, a2: 168 },
  arah: { ...DIAM, a1: 78, a2: 106, al: 72, am: 72 },
  raih: { ...DIAM, ...RAIH },
  angkat: { ...DIAM, a1: 157, a2: 178, al: 136, am: 136, pegang: 1 },
  turun: { ...DIAM, ...RAIH, pegang: 1 },
  peluit: { ...DIAM, ...PELUITAN },
  kaget: { ...DIAM, ...MERAH },
  awas: { ...DIAM, ...PELUITAN, ...MERAH },
};
const KERAS = { a1: 95, a2: 66, al: 90, am: 90, b1: 105, b2: 85, bl: 90, bm: 90, pegang: 400 };
const GAGANG = pergelangan(-1, RAIH.a1, RAIH.a2, RAIH.al, RAIH.am)[1];

export const Tokoh = function (el) {
  const tenang = matchMedia('(prefers-reduced-motion: reduce)');
  el.innerHTML =
    kanvas('tk-l', KIRI + KANAN) +
    kanvas('tk-d', BADAN + GAUN + `<g transform="translate(-6 22) scale(.840)">${KEPALA}</g>`) +
    kanvas('tk-f', `<g class="tk-kiri">${kulit}${baju}${tangan}</g>${BUNYI}`);
  const bagian = (g) =>
    Object.fromEntries(
      ['kulit', 'bayang', 'tepi', 'baju', 'kelim', 'ujung', 'tangan'].map((n) => [
        n,
        g.querySelector('.tk-' + n),
      ]),
    );
  const A = bagian(el.querySelector('.tk-l .tk-kiri')),
    B = bagian(el.querySelector('.tk-kanan')),
    D = bagian(el.querySelector('.tk-f .tk-kiri')),
    topi = el.querySelector('.tk-topi');
  const x = { ...DIAM },
    v = Object.fromEntries(Object.keys(x).map((n) => [n, 0])),
    kelas = {};
  let nama = 'santai',
    sejak = 0,
    minta = 0,
    t0 = 0,
    kedip = 0,
    terbuka = false,
    topiLama = '',
    jubah = false;
  const tanda = (n, ya) => {
    if (kelas[n] !== ya) el.classList.toggle(n, (kelas[n] = ya));
  };

  function gambar() {
    const T = pergelangan(-1, x.a1, x.a2, x.al, x.am)[1],
      depan = T[1] < 130;
    if (nama === 'sapa' || nama === 'arah') terbuka = true;
    else if (x.a2 < 60 || nama !== 'santai') terbuka = false;
    tanda('tk-depan', depan);
    tanda('tk-terbuka', terbuka && x.a2 > 60);
    tanda('tk-berpeluit', x.a2 > 205);
    tanda('tk-bertongkat', nama === 'awas' || nama === 'kaget' || x.b2 > 30);
    lengan(A, -1, x.a1, x.a2, x.al, x.am, -v.a2 * 0.05, false, jubah);
    lengan(B, 1, x.b1, x.b2, x.bl, x.bm, v.b2 * 0.025, false, jubah);
    if (depan) lengan(D, -1, x.a1, x.a2, x.al, x.am, -v.a2 * 0.05, true, jubah);
    /* Topi menempel di tangan selama dipegang */
    const p = Math.max(0, Math.min(1, x.pegang)),
      dx = ((T[0] - GAGANG[0]) * p) / 0.84,
      dy = ((T[1] - GAGANG[1]) * p) / 0.84,
      s = p < 0.01 ? '' : `translate(${f(dx)} ${f(dy)}) rotate(${f(Math.min(0, dy) * 0.3)} -107 -100)`;
    if (s !== topiLama) topi.setAttribute('transform', (topiLama = s));
  }
  function langkah(ms) {
    minta = 0;
    let sisa = Math.min(0.05, (ms - t0) / 1000),
      sibuk = false;
    t0 = ms;
    const t = (ms - sejak) / 1000,
      mulai = Math.min(1, t * 2.5),
      p = { ...POSE[nama] };
    if (nama === 'sapa') {
      const g = Math.sin(t * 9) * mulai;
      p.a2 += g * 19;
      p.a1 += g * 3;
      sibuk = true;
    }
    if (nama === 'arah') {
      const g = Math.sin(t * 5.2) * mulai;
      p.a2 += g * 15;
      p.a1 += g * 5;
      sibuk = true;
    }
    if (nama === 'awas' || nama === 'kaget') {
      const g = Math.sin(t * 5) * mulai;
      p.b2 += g * 5;
      p.b1 += g * 3;
      sibuk = true;
    }
    while (sisa > 0) {
      const d = Math.min(sisa, 1 / 120);
      sisa -= d;
      for (const n in x) {
        v[n] += ((p[n] - x[n]) * KERAS[n] - v[n] * Math.sqrt(KERAS[n]) * 1.35) * d;
        x[n] += v[n] * d;
      }
    }
    for (const n in x) if (Math.abs(v[n]) > 0.05 || Math.abs(p[n] - x[n]) > 0.02) sibuk = true;
    if (!sibuk)
      for (const n in x) {
        x[n] = p[n];
        v[n] = 0;
      }
    gambar();
    if (sibuk) minta = requestAnimationFrame(langkah);
  }
  function pose(n) {
    if (n === nama) return;
    nama = n;
    el.dataset.pose = n;
    sejak = performance.now();
    if (tenang.matches) {
      Object.assign(x, POSE[n]);
      gambar();
      return;
    }
    if (!minta) {
      t0 = sejak;
      minta = requestAnimationFrame(langkah);
    }
  }
  function berkedip() {
    clearTimeout(kedip);
    kedip = setTimeout(
      () => {
        el.classList.add('tk-kedip');
        setTimeout(() => el.classList.remove('tk-kedip'), 130);
        berkedip();
      },
      2400 + Math.random() * 3200,
    );
  }
  el.dataset.pose = nama;
  gambar();
  return {
    pose,
    wisuda(ya) {
      if (ya === jubah) return;
      jubah = ya;
      el.classList.toggle('tk-wisuda', ya);
      gambar();
    },
    get jubah() {
      return jubah;
    },
    get nama() {
      return nama;
    },
    hidup(ya) {
      clearTimeout(kedip);
      if (ya && !tenang.matches) berkedip();
    },
  };
};
