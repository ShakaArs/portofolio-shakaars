/* Notifikasi WhatsApp saat ada pesan baru, lewat layanan yang dipilih di admin. */
import { count, eq, gt } from 'drizzle-orm';
import { db } from './db/klien.ts';
import { notifikasi, pesan } from './db/skema.ts';
import type { Layanan } from './layanan.ts';
import type { IsianNotifikasi } from './sah.ts';

const MAKS_SEHARI = 20; // sisanya tetap masuk ke admin, hanya tidak dikabarkan
const SEHARI = 24 * 3600_000;

type Tujuan = { layanan: Layanan; nomor: string; token: string };

const ambil = async () => (await db.select().from(notifikasi).where(eq(notifikasi.id, 1)))[0] ?? null;

/** Untuk halaman admin. Token-nya tidak pernah dikirim balik ke browser. */
export async function lihatNotifikasi() {
  const n = await ambil();
  if (!n) return null;
  const { token, ...sisa } = n;
  return { ...sisa, adaToken: !!token };
}

/** Mengembalikan pesan salah, atau kosong kalau berhasil. */
export async function simpanNotifikasi({ token, ...isi }: IsianNotifikasi) {
  const lama = await ambil();
  // Token milik layanan lain tidak ada gunanya, jadi harus diisi lagi kalau layanannya diganti
  const pakai = token || (lama?.layanan === isi.layanan ? lama.token : '');
  if (isi.aktif && !isi.nomor) return 'Isi dulu nomor WhatsApp Anda.';
  if (isi.aktif && !pakai) return 'Isi dulu token dari layanannya.';
  const baru = { ...isi, token: pakai, terakhir: 0, galat: '' };
  await db
    .insert(notifikasi)
    .values({ id: 1, ...baru })
    .onConflictDoUpdate({ target: notifikasi.id, set: baru });
  return '';
}

function artikan(alasan: string) {
  if (/token/i.test(alasan)) return 'Token-nya ditolak. Salin ulang dari Fonnte.';
  if (/disconnect|not connected/i.test(alasan))
    return 'Nomor pengirimnya sedang terputus dari Fonnte. Pindai lagi QR-nya.';
  if (/quota/i.test(alasan)) return 'Kuota pesan di Fonnte sudah habis.';
  if (/target/i.test(alasan)) return 'Nomor tujuannya ditolak. Periksa lagi nomor WhatsApp Anda.';
  return `Fonnte menolak: ${alasan.slice(0, 120) || 'tanpa alasan'}`;
}

async function kirimWa({ layanan, nomor, token }: Tujuan, teks: string) {
  const angka = nomor.replace('+', ''),
    signal = AbortSignal.timeout(8000);
  try {
    if (layanan === 'fonnte') {
      const body = new FormData();
      body.set('target', angka);
      body.set('message', teks);
      body.set('countryCode', '0'); // nomornya sudah lengkap dengan kode negara
      const jawab = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: { Authorization: token },
        body,
        signal,
      });
      // Fonnte tetap menjawab 200 saat menolak, hasilnya ada di status
      const hasil = (await jawab.json()) as { status?: boolean; reason?: string };
      return hasil.status === true ? '' : artikan(String(hasil.reason ?? ''));
    }
    const alamat = new URL('https://api.callmebot.com/whatsapp.php');
    alamat.search = new URLSearchParams({ phone: angka, text: teks, apikey: token }).toString();
    const jawab = await fetch(alamat, { signal });
    const baik = jawab.status === 200 && !/invalid|error/i.test(await jawab.text());
    return baik ? '' : 'CallMeBot menolak. Periksa lagi nomor dan API key-nya.';
  } catch {
    return 'Layanannya tidak menjawab. Coba lagi beberapa saat lagi.';
  }
}

/** Mengirim, lalu mencatat hasilnya supaya kegagalan terlihat di admin. */
async function kirimDanCatat(n: Tujuan, teks: string) {
  const galat = await kirimWa(n, teks);
  await db.update(notifikasi).set({ terakhir: Date.now(), galat }).where(eq(notifikasi.id, 1));
  return galat;
}

export async function cobaNotifikasi() {
  const n = await ambil();
  if (!n?.nomor || !n.token) return 'Simpan dulu nomor dan token-nya.';
  return kirimDanCatat(
    n,
    'Ini pesan coba dari website Anda. Kalau pesan ini sampai, notifikasinya sudah jalan.',
  );
}

export async function kabarkan(baru: { nama: string; isi: string }, asal: string) {
  const n = await ambil();
  if (!n?.aktif) return;
  const [{ hariIni }] = await db
    .select({ hariIni: count() })
    .from(pesan)
    .where(gt(pesan.saat, Date.now() - SEHARI));
  if (hariIni > MAKS_SEHARI) return;
  await kirimDanCatat(
    n,
    `Ada pesan baru dari *${baru.nama}* di website Anda.\n\n${baru.isi}\n\nBalas dari sini: ${asal}/admin/pesan`,
  );
}
