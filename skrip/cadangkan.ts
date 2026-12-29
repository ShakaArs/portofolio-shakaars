/* Menyalin database ke data/cadangan-<tanggal>.db. Semua isi dan foto unggahan ada di satu berkas itu. */
import { existsSync } from 'node:fs';
import { klien } from '../src/lib/db/klien.ts';

if (klien.protocol !== 'file') {
  console.log(
    'Database ini ada di Turso. Cadangkan dari dasbornya, atau dengan: turso db shell <nama> .dump > cadangan.sql',
  );
} else {
  const cap = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const tujuan = `data/cadangan-${cap}.db`;
  if (existsSync(tujuan)) throw new Error(tujuan + ' sudah ada.');
  await klien.execute({ sql: 'VACUUM INTO ?', args: [tujuan] });
  console.log('Cadangan dibuat:', tujuan);
}
