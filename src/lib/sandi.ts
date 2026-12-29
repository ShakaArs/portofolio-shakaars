/* Kata sandi diacak dengan scrypt sebelum disimpan, jadi isi database tidak membocorkan kata sandinya. */
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const N = 2 ** 15,
  R = 8,
  P = 3,
  PANJANG = 32;
export const SANDI_MINIMAL = 10;

function hitung(sandi: string, garam: Buffer, n: number, r: number, p: number, panjang: number) {
  return new Promise<Buffer>((ya, tidak) => {
    scrypt(sandi.normalize('NFKC'), garam, panjang, { N: n, r, p, maxmem: 256 * n * r }, (galat, kunci) =>
      galat ? tidak(galat) : ya(kunci),
    );
  });
}

export async function acakSandi(sandi: string) {
  const garam = randomBytes(16);
  const kunci = await hitung(sandi, garam, N, R, P, PANJANG);
  return ['scrypt', N, R, P, garam.toString('base64url'), kunci.toString('base64url')].join('$');
}

export async function cocokSandi(sandi: string, tersimpan: string) {
  const [, n, r, p, garam, kunci] = tersimpan.split('$');
  const benar = Buffer.from(kunci, 'base64url');
  const coba = await hitung(sandi, Buffer.from(garam, 'base64url'), +n, +r, +p, benar.length);
  return timingSafeEqual(benar, coba);
}
