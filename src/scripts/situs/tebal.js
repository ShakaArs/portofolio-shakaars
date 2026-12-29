/** Teks biasa jadi HTML yang aman. *Yang diapit bintang* ditebalkan. Dipakai di server dan di browser. */
export const tebal = (s) =>
  s
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
    .replace(/\*([^*]+)\*/g, '<b>$1</b>');
