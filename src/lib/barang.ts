import { logoUntuk } from './merek.ts';

/* Barang bawaan: gambar yang menemani tiap keahlian, dipilih dari yang biasa dibawa naik kereta.
   Semua gambar 120 x 120 dan berdiri di garis y = 112, supaya sejajar di rak.
   Menambah barang cukup di sini. Pilihannya otomatis muncul di halaman admin.

   `stiker` adalah tempat logo keahliannya (lihat merek.ts): titik tengah dan ukuran paling besar.
   Kalau `langsung`, logonya dicetak di barangnya tanpa kertas stiker putih.
   `polos` adalah hiasan yang tampil kalau keahliannya tidak punya logo. */
type Stiker = { x: number; y: number; w: number; h: number; putar?: number; langsung?: boolean };
type Barang = { label: string; svg: string; polos?: string; stiker: Stiker };
const T = '#26140f';
const g = (tebal = 3.6, warna = T) =>
  `stroke="${warna}" stroke-width="${tebal}" stroke-linejoin="round" stroke-linecap="round"`;
const tipis = (tebal = 2.6, warna = T) => `fill="none" ${g(tebal, warna)}`;

export const BARANG = {
  ransel: {
    label: 'Tas ransel',
    svg: `<path d="M48 27C46 9 74 9 72 27" fill="none" ${g(5)}/>
<path d="M29 66C14 68 14 104 30 106ZM91 66C106 68 106 104 90 106Z" fill="#1b195c" ${g()}/>
<path d="M27 112V60C27 36 42 25 60 25S93 36 93 60V112Z" fill="#33309a" ${g()}/>
<path d="M81 32C90 39 93 48 93 60V112H80C86 88 86 52 81 32Z" fill="#17154f" opacity=".45"/>
<path d="M29 56C44 64 76 64 91 56" ${tipis()}/>
<path d="M54 60V74H66V60" fill="#f06b24" ${g(3)}/>
<rect x="38" y="80" width="44" height="25" rx="7" fill="#4a46b8" ${g()}/>
<path d="M37 47C40 39 46 35 53 34" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>`,
    polos: `<path d="M44 88H76" ${tipis()}/><circle cx="70" cy="93" r="2.600" fill="#f2b233" stroke="${T}" stroke-width="1.600"/>`,
    stiker: { x: 60, y: 91, w: 33, h: 33, putar: -5 },
  },
  koper: {
    label: 'Koper',
    svg: `<path d="M46 40V20C46 14 74 14 74 20V40" fill="none" ${g(9)}/><path d="M46 40V20C46 14 74 14 74 20V40" fill="none" stroke="#aab2cc" stroke-width="3.400"/>
<path d="M27 104H40V112H27ZM80 104H93V112H80Z" fill="#3a3f5e" ${g()}/>
<rect x="17" y="38" width="86" height="68" rx="11" fill="#f06b24" ${g()}/>
<path d="M88 39H92C99 39 103 43 103 49V95C103 102 99 106 92 106H84C89 86 90 58 88 39Z" fill="#a83d0a" opacity=".4"/>
<path d="M36 40V104M84 40V104" ${tipis()}/>
<path d="M25 50C25 47 27 46 29 46" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>`,
    polos: `<rect x="46" y="58" width="28" height="20" rx="4" fill="#fff" ${g(3)}/><path d="M52 65H68M52 71H62" stroke="#252272" stroke-width="2.800" stroke-linecap="round"/>`,
    stiker: { x: 60, y: 72, w: 37, h: 37, putar: 6 },
  },
  jam: {
    label: 'Jam tangan',
    svg: `<path d="M46 40L49 9H71L74 40ZM46 80L49 111H71L74 80Z" fill="#8a4b2a" ${g()}/>
<path d="M54 18H66M54 25H66M54 95H66M54 102H66" ${tipis()} opacity=".55"/>
<rect x="93" y="55" width="7" height="10" rx="2" fill="#aab2cc" ${g(3)}/>
<circle cx="60" cy="60" r="34" fill="#f2b233" ${g()}/><circle cx="60" cy="60" r="27" fill="#fff" ${g(2.6)}/>
<path d="M60 37V42M60 78V83M37 60H42M78 60H83" ${tipis(3)}/>
<g class="jam-pendek"><path d="M60 62V47" stroke="#252272" stroke-width="5" stroke-linecap="round"/></g>
<g class="jam-panjang"><path d="M60 63V41" stroke="#252272" stroke-width="3.400" stroke-linecap="round"/></g>
<g class="jam-detik"><path d="M60 67V39" stroke="#f06b24" stroke-width="1.800" stroke-linecap="round"/></g>
<circle cx="60" cy="60" r="3" fill="#252272"/>`,
    stiker: { x: 60, y: 60, w: 26, h: 26, langsung: true },
  },
  tiket: {
    label: 'Tiket',
    svg: `<g transform="rotate(-9 60 78)"><path d="M10 50C10 46 12 44 16 44H72A6 6 0 0 0 84 44H104C108 44 110 46 110 50V104C110 108 108 110 104 110H84A6 6 0 0 0 72 110H16C12 110 10 108 10 104Z" fill="#fff" ${g()}/>
<path d="M11.800 60V50C11.800 47 13 45.800 16 45.800H70.500C72 51 84 51 85.500 45.800H104C107 45.800 108.200 47 108.200 50V60Z" fill="#f06b24"/>
<path d="M78 55V100" ${tipis()} stroke-dasharray="1 6"/>
<path d="M88 69V100M92 69V100M97 69V100M102 69V100" stroke="${T}" stroke-width="2.600"/></g>`,
    polos: `<path d="M20 72H42M20 82H34" stroke="#252272" stroke-width="4" stroke-linecap="round"/><path d="M47 77H62M57 72L62 77L57 82" ${tipis(2.6, '#252272')}/>
<path d="M20 97H64" stroke="#c9c8dc" stroke-width="4" stroke-linecap="round"/>`,
    stiker: { x: 45, y: 86, w: 53, h: 26, putar: -9, langsung: true },
  },
  powerbank: {
    label: 'Power bank',
    svg: `<path d="M74 36C74 6 112 14 104 44C98 66 98 74 106 86" fill="none" ${g(8)}/><path d="M74 36C74 6 112 14 104 44C98 66 98 74 106 86" fill="none" stroke="#fff" stroke-width="3"/>
<path d="M99 84H113V98H99ZM102.500 98H109.500V105H102.500Z" fill="#aab2cc" ${g(3)}/>
<rect x="66" y="28" width="16" height="10" rx="2" fill="#aab2cc" ${g(3)}/>
<rect x="24" y="35" width="66" height="77" rx="11" fill="#1f9aa8" ${g()}/>
<path d="M76 37H80C86 37 88 41 88 46V101C88 107 85 110 79 110H72C78 86 79 58 76 37Z" fill="#0d5661" opacity=".45"/>
<g fill="#d9fff0" stroke="${T}" stroke-width="1.600"><circle cx="35" cy="98" r="3"/><circle cx="35" cy="88" r="3"/><circle cx="35" cy="78" r="3"/><circle cx="35" cy="68" r="3"/></g>`,
    polos: `<path d="M60 54L46 76H56L52 94L68 70H58Z" fill="#f2b233" ${g(3)}/>`,
    stiker: { x: 63, y: 74, w: 34, h: 56 },
  },
  earphone: {
    label: 'Earphone',
    svg: `<g><path d="M42 72V44C42 28 28 24 23 34C19 44 28 50 34 47V72Z" fill="#fff" ${g()}/><path d="M78 72V44C78 28 92 24 97 34C101 44 92 50 86 47V72Z" fill="#fff" ${g()}/>
<path d="M27 36C28 33 31 32 34 34M93 36C92 33 89 32 86 34" ${tipis()}/></g>
<path d="M20 76C20 64 100 64 100 76Z" fill="#c9c8dc" ${g()}/>
<path d="M18 76H102V92C102 105 94 112 82 112H38C26 112 18 105 18 92Z" fill="#fff" ${g()}/>
<path d="M90 78H100V92C100 103 94 110 82 110H72C84 104 90 94 90 78Z" fill="#c9c8dc" opacity=".7"/>`,
    polos: `<circle cx="60" cy="92" r="4" fill="#37b56b" stroke="${T}" stroke-width="1.800"/>`,
    stiker: { x: 60, y: 95, w: 26, h: 26, langsung: true },
  },
  bantal: {
    label: 'Bantal leher',
    svg: `<path d="M35 94C12 58 26 29 60 29S108 58 85 94" fill="none" stroke="${T}" stroke-width="39" stroke-linecap="round"/><path d="M35 94C12 58 26 29 60 29S108 58 85 94" fill="none" stroke="#7321c0" stroke-width="32" stroke-linecap="round"/>
<path d="M97 92C110 58 96 24 66 18" fill="none" stroke="#45127a" stroke-width="6" stroke-linecap="round" opacity=".5"/>
<path d="M24 88C10 58 22 28 52 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>
<path d="M30 27L46 47M90 27L74 47" ${tipis()} opacity=".45"/>`,
    stiker: { x: 60, y: 30, w: 27, h: 27 },
  },
  buku: {
    label: 'Buku catatan',
    svg: `<rect x="22" y="22" width="72" height="90" rx="7" fill="#252272" ${g()}/><path d="M32 28H86C88 28 89 29 89 31V103C89 105 88 106 86 106H32Z" fill="#fff" ${g(2.6)}/>
<g stroke="${T}" stroke-width="3.400" stroke-linecap="round"><path d="M17 34H31M17 48H31M17 62H31M17 76H31M17 90H31M17 101H31"/></g>
<path d="M42 70H78M42 79H66" stroke="#c9c8dc" stroke-width="4" stroke-linecap="round"/><rect x="42" y="88" width="22" height="9" rx="4.500" fill="#f06b24" stroke="${T}" stroke-width="2.200"/>
<g><path d="M106 34L113 39L83 87L74 92L76 82Z" fill="#f2b233" ${g(3)}/><path d="M76 82L83 87L74 92Z" fill="#ffe6cf" ${g(2.6)}/><path d="M106 34L113 39L116 34C117 31 111 27 109 29Z" fill="#ec8f8f" ${g(2.6)}/></g>`,
    polos: `<rect x="42" y="38" width="38" height="22" rx="3" fill="#ffe0cb" ${g(2.6)}/><path d="M42 57L54 47L62 54L69 49L80 57" ${tipis()}/>`,
    stiker: { x: 59, y: 48, w: 28, h: 28, langsung: true },
  },
  bacaan: {
    label: 'Buku bacaan',
    svg: `<path d="M34 20H92C95 20 97 22 97 25V104C97 107 95 109 92 109H34Z" fill="#fff" ${g()}/><path d="M90 27V103M94 27V103" ${tipis(1.8)} opacity=".45"/>
<path d="M27 18C27 16 29 15 31 15H80C83 15 85 17 85 20V107C85 110 83 112 80 112H31C29 112 27 111 27 109Z" fill="#1f7a6b" ${g()}/>
<path d="M27 18C27 16 29 15 31 15H38V112H31C29 112 27 111 27 109Z" fill="#0f4d43" ${g(3)}/>
<path d="M44 92L54 76L61 85L67 78L79 92Z" fill="#f2b233" ${g(2.6)}/><path d="M44 99H79" stroke="#fff3dc" stroke-width="3" stroke-linecap="round"/>
<path d="M66 13V31L71 26L76 31V13" fill="#f06b24" ${g(3)}/>`,
    polos: `<rect x="46" y="28" width="31" height="25" rx="2.500" fill="#fff3dc" ${g(2.6)}/><path d="M51 36H72M51 44H65" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`,
    stiker: { x: 61, y: 54, w: 33, h: 33, putar: -4 },
  },
  hp: {
    label: 'HP',
    svg: `<rect x="32" y="12" width="56" height="100" rx="10" fill="#23273f" ${g()}/><rect x="38" y="21" width="44" height="80" rx="4" fill="#eef3fb"/>
<path d="M54 16.500H66" stroke="#8d9ac9" stroke-width="2.600" stroke-linecap="round"/>
<path d="M38 25C38 22.800 39.800 21 42 21H78C80.200 21 82 22.800 82 25V33H38Z" fill="#252272"/><circle cx="45" cy="27" r="3.200" fill="#f2b233"/><path d="M52 27H68" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>
<path d="M44 80H58C60 80 61 81 61 83V88C61 90 60 91 58 91H48L43 95V81Z" fill="#fff" ${g(2.2)}/><path d="M49 85.500H56" stroke="#c9c8dc" stroke-width="2.800" stroke-linecap="round"/>
<path d="M53 106.500H67" stroke="#8d9ac9" stroke-width="2.400" stroke-linecap="round"/>`,
    polos: `<path d="M44 40H64C66 40 67 41 67 43V49C67 51 66 52 64 52H48L43 56V41Z" fill="#fff" ${g(2.2)}/><path d="M49 46H61" stroke="#c9c8dc" stroke-width="2.800" stroke-linecap="round"/>
<path d="M56 60H75C77 60 78 61 78 63V69C78 71 77 72 75 72H56C54 72 53 71 53 69V63C53 61 54 60 56 60Z" fill="#f06b24" ${g(2.2)}/><path d="M59 66H72" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>`,
    stiker: { x: 60, y: 56, w: 34, h: 34, langsung: true },
  },
  dompet: {
    label: 'Dompet',
    svg: `<g transform="rotate(-6 60 60)"><rect x="25" y="29" width="62" height="40" rx="4" fill="#fff" ${g()}/><path d="M26.800 41H85.200V33C85.200 31.600 84.400 30.800 83 30.800H29C27.600 30.800 26.800 31.600 26.800 33Z" fill="#f06b24"/></g>
<rect x="38" y="38" width="58" height="34" rx="4" fill="#8fc4e8" ${g()}/>
<rect x="12" y="50" width="96" height="62" rx="9" fill="#8a4b2a" ${g()}/><path d="M97 51.800H99C103 51.800 106.200 55 106.200 59V103C106.200 107 103 110.200 99 110.200H88C95 92 98 70 97 51.800Z" fill="#54290f" opacity=".5"/>
<path d="M20 58H100M20 104H100" ${tipis(2)} stroke-dasharray="5 5" opacity=".55"/>
<path d="M108 70H84C76 70 74 76 74 81S76 92 84 92H108Z" fill="#a9623a" ${g()}/><circle cx="87" cy="81" r="4.500" fill="#f2b233" ${g(2.6)}/>`,
    stiker: { x: 43, y: 82, w: 32, h: 32, putar: -5 },
  },
  bekal: {
    label: 'Kotak bekal',
    svg: `<path d="M22 58L14 22C13 18 16 16 19 16H101C104 16 107 18 106 22L98 58Z" fill="#8fd0c0" ${g()}/><path d="M29 50L23 24H97L91 50Z" fill="#b9e6da" ${g(2.4)}/>
<path d="M18 66C18 48 28 44 38 46C48 42 58 50 58 66Z" fill="#fff" ${g()}/><path d="M30 54H31M40 52H41M46 59H47M34 61H35" stroke="#c9c8dc" stroke-width="3" stroke-linecap="round"/>
<path d="M54 68C52 50 62 46 70 49C80 51 82 58 80 68Z" fill="#b8652c" ${g()}/><path d="M62 56L68 62M69 54L75 60" ${tipis(2.4)} opacity=".6"/>
<path d="M78 68C76 60 80 56 84 56C86 50 96 50 97 57C103 58 104 64 102 68Z" fill="#4f9b45" ${g()}/>
<path d="M11 64H109V100C109 107 104 112 97 112H23C16 112 11 107 11 100Z" fill="#f2b233" ${g()}/><path d="M96 66H107V100C107 106 103 110 97 110H82C90 100 95 84 96 66Z" fill="#a8690b" opacity=".4"/>
<path d="M11 73H109" ${tipis()}/><rect x="49" y="68" width="22" height="13" rx="4" fill="#fff" ${g(3)}/>
<path d="M22 84V96C22 100 24 102 27 102" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
    stiker: { x: 60, y: 96, w: 24, h: 24, langsung: true },
  },
  kamera: {
    label: 'Kamera',
    svg: `<path d="M40 48L47 34H73L80 48Z" fill="#23273f" ${g()}/><rect x="20" y="40" width="14" height="10" rx="3" fill="#f06b24" ${g(3)}/>
<rect x="11" y="47" width="98" height="65" rx="11" fill="#4a5078" ${g()}/><path d="M13 62H107" ${tipis()}/>
<circle cx="60" cy="80" r="26" fill="#d5dbeb" ${g()}/><circle cx="60" cy="80" r="18" fill="#fff" ${g(3)}/>
<rect x="88" y="53" width="14" height="8" rx="2" fill="#fff" ${g(2.6)}/>`,
    stiker: { x: 60, y: 80, w: 24, h: 24, langsung: true },
  },
  botol: {
    label: 'Botol minum',
    svg: `<path d="M72 26C92 22 94 48 78 50" fill="none" ${g(5)}/>
<path d="M46 14H74V32H46Z" fill="#252272" ${g()}/><path d="M53 20V26M60 20V26M67 20V26" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".5"/>
<path d="M42 32H78C84 38 86 46 86 54V102C86 108 82 112 76 112H44C38 112 34 108 34 102V54C34 46 36 38 42 32Z" fill="#37b5a4" ${g()}/>
<path d="M75 34C82 40 84 47 84 54V102C84 107 81 110 76 110H70C78 88 79 58 75 34Z" fill="#12665b" opacity=".45"/>
<path d="M35.500 57H84.500V95H35.500Z" fill="#fff"/><path d="M35 57H85M35 95H85" ${tipis()}/>`,
    polos: `<path d="M48 77H72" stroke="#f06b24" stroke-width="5" stroke-linecap="round"/>`,
    stiker: { x: 60, y: 76, w: 32, h: 32, langsung: true },
  },
} satisfies Record<string, Barang>;

export type NamaBarang = keyof typeof BARANG;
export const NAMA_BARANG = Object.keys(BARANG) as [NamaBarang, ...NamaBarang[]];

/** Isi SVG satu barang, lengkap dengan logo keahliannya. Beberapa logo dijajarkan mengikuti bentuk tempatnya. */
export function gambarBarang(nama: NamaBarang, keahlian: string): string {
  const b: Barang = BARANG[nama],
    logo = logoUntuk(keahlian);
  if (!logo.length) return b.svg + (b.polos ?? '');
  const { x, y, w, h, putar = 0, langsung } = b.stiker,
    n = logo.length,
    mendatar = w >= h,
    sela = 3,
    u = Math.min(w, h, ((mendatar ? w : h) - sela * (n - 1)) / n),
    panjang = u * n + sela * (n - 1),
    [lebar, tinggi] = mendatar ? [panjang, u] : [u, panjang],
    tepi = 4;
  const kertas = langsung
    ? ''
    : `<rect x="${-lebar / 2 - tepi}" y="${-tinggi / 2 - tepi}" width="${lebar + tepi * 2}" height="${tinggi + tepi * 2}" rx="8" fill="#fff" ${g(2.6)}/>`;
  const isi = logo.map((l, i) => {
    const geser = i * (u + sela);
    return `<image href="/img/merek/${l}.svg" x="${-lebar / 2 + (mendatar ? geser : 0)}" y="${-tinggi / 2 + (mendatar ? 0 : geser)}" width="${u}" height="${u}"/>`;
  });
  return `${b.svg}<g transform="translate(${x} ${y}) rotate(${putar})">${kertas}${isi.join('')}</g>`;
}
