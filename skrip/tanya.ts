/* Menanyakan nama pengguna dan kata sandi di terminal, lalu menyimpannya. */
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { aturPengelola } from '../src/lib/masuk.ts';
import { SANDI_MINIMAL } from '../src/lib/sandi.ts';

export async function buatPengelola() {
  // Bisa juga diisi lewat ADMIN_NAMA dan ADMIN_SANDI, untuk server tanpa terminal
  let nama = process.env.ADMIN_NAMA?.trim() ?? '',
    sandi = process.env.ADMIN_SANDI ?? '';
  if (!nama || !sandi) {
    if (!process.stdin.isTTY)
      throw new Error('Isi ADMIN_NAMA dan ADMIN_SANDI, atau jalankan perintah ini di terminal.');
    let bisu = false;
    const layar = new Writable({
      write(potong, _, lanjut) {
        if (!bisu) process.stdout.write(potong);
        lanjut();
      },
    });
    const tanya = createInterface({ input: process.stdin, output: layar, terminal: true });
    const rahasia = async (teks: string) => {
      process.stdout.write(teks);
      bisu = true;
      const jawab = await tanya.question('');
      bisu = false;
      process.stdout.write('\n');
      return jawab;
    };
    while (!/^[\w.-]{3,40}$/.test(nama)) {
      nama = (
        await tanya.question('Nama pengguna untuk masuk ke admin (huruf dan angka, minimal 3): ')
      ).trim();
    }
    for (;;) {
      sandi = await rahasia(`Kata sandi (minimal ${SANDI_MINIMAL} karakter, tidak terlihat saat diketik): `);
      if (sandi.length < SANDI_MINIMAL) console.log('Terlalu pendek.');
      else if (sandi !== (await rahasia('Ketik sekali lagi: '))) console.log('Tidak sama, ulangi.');
      else break;
    }
    tanya.close();
  }
  if (!/^[\w.-]{3,40}$/.test(nama))
    throw new Error('Nama pengguna hanya boleh huruf, angka, titik, dan garis, minimal 3.');
  if (sandi.length < SANDI_MINIMAL) throw new Error(`Kata sandi minimal ${SANDI_MINIMAL} karakter.`);
  await aturPengelola(nama, sandi);
  console.log(`Akun "${nama.toLowerCase()}" siap dipakai.`);
}
