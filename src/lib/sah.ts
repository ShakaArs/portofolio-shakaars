/* Aturan isian admin. Pesannya langsung tampil di bawah kolom yang salah. */
import { z } from 'astro/zod';
import { NAMA_BARANG } from './barang.ts';
import { JENIS, ORANG, SUASANA } from './db/skema.ts';
import { LABEL_UCAPAN, type Ucapan } from './pengaturan.ts';
import { SANDI_MINIMAL } from './sandi.ts';

const teks = (maks: number) => z.string().trim().max(maks, `Paling banyak ${maks} karakter.`);
const wajib = (maks: number) => teks(maks).min(1, 'Belum diisi.');

/** Alamat web. "github.com/nama" dilengkapi jadi "https://github.com/nama". Selain http dan https ditolak. */
const alamat = teks(500)
  .transform((s) => (s && !/^[a-z][a-z\d+.-]*:/i.test(s) ? 'https://' + s : s))
  .refine((s) => {
    if (!s) return true;
    try {
      const u = new URL(s);
      return /^https?:$/.test(u.protocol) && u.hostname.includes('.');
    } catch {
      return false;
    }
  }, 'Alamatnya belum benar. Contoh: https://github.com/nama');
const alamatWajib = alamat.refine((s) => s !== '', 'Belum diisi.');

/** Gambar hanya boleh dari folder website atau dari unggahan admin. */
const gambar = z
  .string()
  .regex(/^(\/img\/[\w-]+(\/[\w-]+)*\.(webp|jpg|png)|\/media\/[0-9a-f]{24}(-k)?)$/, 'Pilih gambarnya dulu.');
const tautan = z.array(z.object({ teks: wajib(40), url: alamatWajib })).max(6);
const foto = z.object({ besar: gambar, kecil: gambar, ket: wajib(140), video: alamat.default('') });
const id = z
  .string()
  .regex(/^[a-z0-9-]{1,48}$/)
  .nullable();

export const sahStasiun = z.object({
  id,
  tampil: z.boolean(),
  pendek: wajib(24),
  kode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,4}$/, 'Isi 2 sampai 4 huruf atau angka.'),
  nama: wajib(90),
  label: wajib(30),
  tahun: wajib(24).refine((s) => /\d{4}/.test(s), 'Tulis tahunnya, misalnya 2024 atau 2021 sampai 2025.'),
  kuliah: z.boolean(),
  wisuda: z.boolean(),
  suasana: z.enum(SUASANA, 'Pilih salah satu.'),
  orang: z.enum(ORANG, 'Pilih salah satu.'),
  peran: wajib(90),
  isi: wajib(500),
  ucapan: wajib(40),
  logo: z.union([z.literal(''), gambar]),
  penumpang: teks(240),
  tautan,
  foto: z.array(foto).max(20),
  kenangan: z.array(foto).max(40),
});

export const sahProyek = z
  .object({
    id,
    tampil: z.boolean(),
    stasiunId: z.string().min(1, 'Pilih stasiunnya.'),
    nama: wajib(60),
    pendek: wajib(24),
    jenis: z.enum(JENIS, 'Pilih salah satu.'),
    tahun: z.coerce
      .number('Isi dengan tahun.')
      .int('Isi dengan tahun.')
      .min(1990, 'Isi dengan tahun.')
      .max(2100, 'Isi dengan tahun.'),
    peran: wajib(80),
    teknologi: wajib(80),
    status: wajib(40),
    isi: wajib(300),
    gambar,
    tautan,
    cerita: z.boolean(),
    ceritaRingkas: teks(200),
    ceritaGambar: z.union([z.literal(''), gambar]),
    ceritaBab: z.array(z.object({ judul: wajib(50), isi: wajib(1500) })).max(10),
  })
  .superRefine((p, ctx) => {
    if (p.cerita && !p.ceritaRingkas)
      ctx.addIssue({ code: 'custom', path: ['ceritaRingkas'], message: 'Belum diisi.' });
    if (p.cerita && !p.ceritaBab.length)
      ctx.addIssue({ code: 'custom', path: ['ceritaBab'], message: 'Tulis minimal satu bagian.' });
  });

export const sahGerbong = z.object({
  gerbong: z
    .array(
      z.object({
        nama: wajib(24),
        kereta: wajib(40),
        keterangan: wajib(280),
        ucapan: wajib(40),
        isi: z
          .array(
            z.object({
              nama: wajib(40),
              barang: z.enum(NAMA_BARANG, 'Pilih salah satu.'),
              guna: teks(110),
              dipakai: wajib(90),
            }),
          )
          .min(1, 'Isi minimal satu keahlian.')
          .max(12),
      }),
    )
    .length(3),
});

export const sahProfil = z.object({
  nama: wajib(40),
  sebutan: wajib(60),
  kalimat: teks(240),
  email: z.string().trim().pipe(z.email('Alamat emailnya belum benar.')),
  tautan,
  judul: wajib(70),
  deskripsi: wajib(200),
  kaki: teks(200),
  tema: teks(420),
  bersama: z.object({ awal: wajib(90), bersama: wajib(90), berpisah: wajib(90), penutup: wajib(60) }),
  ucapan: z.object(
    Object.fromEntries(Object.keys(LABEL_UCAPAN).map((k) => [k, wajib(60)])) as Record<
      keyof Ucapan,
      ReturnType<typeof wajib>
    >,
  ),
});

export const sahSandi = z
  .object({
    lama: z.string().min(1, 'Belum diisi.'),
    baru: z.string().min(SANDI_MINIMAL, `Minimal ${SANDI_MINIMAL} karakter.`).max(200, 'Terlalu panjang.'),
    ulang: z.string(),
  })
  .refine((s) => s.baru === s.ulang, { path: ['ulang'], message: 'Tidak sama dengan yang di atas.' });

export type IsianStasiun = z.infer<typeof sahStasiun>;
export type IsianProyek = z.infer<typeof sahProyek>;
export type IsianGerbong = z.infer<typeof sahGerbong>;
export type IsianProfil = z.infer<typeof sahProfil>;
