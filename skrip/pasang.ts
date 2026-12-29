/* Menjalankan berkas SQL di db/migrasi yang belum pernah dijalankan, berurutan dari nomor terkecil. */
import { readdirSync, readFileSync } from 'node:fs';
import { klien } from '../src/lib/db/klien.ts';

const FOLDER = new URL('../db/migrasi/', import.meta.url);

export async function pasangMigrasi() {
  if (klien.protocol === 'file') await klien.execute('PRAGMA journal_mode = WAL');
  await klien.execute('CREATE TABLE IF NOT EXISTS migrasi (nama TEXT PRIMARY KEY, saat INTEGER NOT NULL)');
  const sudah = new Set((await klien.execute('SELECT nama FROM migrasi')).rows.map((b) => b.nama));
  const baru = readdirSync(FOLDER)
    .filter((n) => n.endsWith('.sql') && !sudah.has(n))
    .sort();
  for (const nama of baru) {
    const perintah = readFileSync(new URL(nama, FOLDER), 'utf8')
      .replace(/^\s*--.*$/gm, '')
      .split(/;\s*$/m)
      .map((s) => s.trim())
      .filter(Boolean);
    // Satu berkas masuk semua atau tidak sama sekali
    await klien.batch(
      [...perintah, { sql: 'INSERT INTO migrasi (nama, saat) VALUES (?, ?)', args: [nama, Date.now()] }],
      'write',
    );
    console.log('Migrasi dijalankan:', nama);
  }
  if (!baru.length) console.log('Database sudah versi terbaru.');
}
