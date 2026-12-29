/* Logo resmi tiap teknologi, berkasnya di public/img/merek. Dicari dari nama keahliannya, jadi keahlian baru
   yang ditulis di admin langsung dapat logonya kalau namanya ada di sini. */
const MEREK: [RegExp, string][] = [
  [/\bflutter\b/i, 'flutter'],
  [/\bdart\b/i, 'dart'],
  [/\briverpod\b/i, 'riverpod'],
  [/\bswift(ui)?\b/i, 'swift'],
  [/\bkotlin\b/i, 'kotlin'],
  [/\bfirebase\b/i, 'firebase'],
  [/\bhtml5?\b/i, 'html5'],
  [/\bcss3?\b/i, 'css3'],
  [/\bjavascript\b/i, 'javascript'],
  [/\btypescript\b/i, 'typescript'],
  [/\bbootstrap\b/i, 'bootstrap'],
  [/\btailwind/i, 'tailwindcss'],
  [/\breact\b/i, 'react'],
  [/\bvue(\.?js)?\b/i, 'vuejs'],
  [/\bnode(\.?js)?\b/i, 'nodejs'],
  [/\bcodeigniter\b/i, 'codeigniter'],
  [/\blaravel\b/i, 'laravel'],
  [/\bphp\b/i, 'php'],
  [/\bmysql\b/i, 'mysql'],
  [/\bpostgres(ql)?\b/i, 'postgresql'],
  [/\bpython\b/i, 'python'],
  [/\bgit\b/i, 'git'],
  [/\bfigma\b|\bui ?\/ ?ux\b/i, 'figma'],
];

/** Paling banyak tiga logo, urut sesuai letaknya di nama keahlian. */
export const logoUntuk = (keahlian: string): string[] =>
  MEREK.map(([pola, logo]) => ({ logo, di: keahlian.search(pola) }))
    .filter((m) => m.di >= 0)
    .sort((a, b) => a.di - b.di)
    .slice(0, 3)
    .map((m) => m.logo);
