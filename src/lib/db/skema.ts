/* Bentuk tabel di database. Kalau menambah kolom, tulis juga perubahannya sebagai berkas SQL baru di db/migrasi. */
import { blob, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { NAMA_BARANG } from '../barang.ts';
import { NAMA_LAYANAN } from '../layanan.ts';

export const SUASANA = ['pagi', 'cerah', 'siang', 'sore', 'emas', 'senja', 'malam'] as const;
/** Orang-orang yang bergerak di peron. Gambar dan gerakannya ada di src/scripts/situs/mesin/orang.js */
export const ORANG = [
  'teman',
  'wisuda',
  'organisasi',
  'pengabdian',
  'koding',
  'belajar',
  'kantor',
  'tim',
  'rekan',
  'klien',
  'kosong',
] as const;
export const JENIS = ['Mobile', 'Web', 'Desktop', 'Lainnya'] as const;

export type Tautan = { teks: string; url: string };
export type Bab = { judul: string; isi: string };

const ya = (nama: string, awal: boolean) => integer(nama, { mode: 'boolean' }).notNull().default(awal);
const urutan = () => integer('urutan').notNull().default(0);

/** Satu stasiun = satu pengalaman kerja, magang, organisasi, atau kuliah. */
export const stasiun = sqliteTable('stasiun', {
  id: text('id').primaryKey(),
  urutan: urutan(),
  tampil: ya('tampil', true),
  kode: text('kode').notNull(),
  pendek: text('pendek').notNull(),
  nama: text('nama').notNull(),
  label: text('label').notNull(),
  /** "2025-01", atau "2025" kalau bulannya belum diisi */
  mulai: text('mulai').notNull().default(''),
  /** Kosong berarti masih berjalan */
  selesai: text('selesai').notNull().default(''),
  /** Kotanya, atau cara kerjanya kalau jarak jauh. Boleh kosong. */
  lokasi: text('lokasi').notNull().default(''),
  /** Jadwalnya dalam kalimat, disusun dari mulai dan selesai setiap kali disimpan */
  tahun: text('tahun').notNull(),
  kuliah: ya('kuliah', false),
  wisuda: ya('wisuda', false),
  suasana: text('suasana', { enum: SUASANA }).notNull(),
  orang: text('orang', { enum: ORANG }).notNull().default('teman'),
  peran: text('peran').notNull(),
  isi: text('isi').notNull(),
  ucapan: text('ucapan').notNull(),
  logo: text('logo').notNull().default(''),
  /** Orang-orang yang ikut di perjalanan ini, disebut perannya saja */
  penumpang: text('penumpang').notNull().default(''),
  tautan: text('tautan', { mode: 'json' }).$type<Tautan[]>().notNull(),
});

/** Foto di stasiun: tumpukan foto produk, atau dinding kenangan. Kalau `video` diisi, fotonya jadi sampul video. */
export const foto = sqliteTable(
  'foto',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    stasiunId: text('stasiun_id')
      .notNull()
      .references(() => stasiun.id, { onDelete: 'cascade' }),
    kelompok: text('kelompok', { enum: ['produk', 'kenangan'] }).notNull(),
    urutan: urutan(),
    besar: text('besar').notNull(),
    kecil: text('kecil').notNull(),
    ket: text('ket').notNull(),
    video: text('video').notNull().default(''),
  },
  (t) => [index('foto_stasiun').on(t.stasiunId, t.kelompok, t.urutan)],
);

/** Satu proyek = satu tiket. Kalau `cerita` nyala, proyeknya punya halaman cerita sendiri. */
export const proyek = sqliteTable('proyek', {
  id: text('id').primaryKey(),
  urutan: urutan(),
  tampil: ya('tampil', true),
  stasiunId: text('stasiun_id')
    .notNull()
    .references(() => stasiun.id),
  tahun: integer('tahun').notNull(),
  jenis: text('jenis', { enum: JENIS }).notNull(),
  nama: text('nama').notNull(),
  pendek: text('pendek').notNull(),
  peran: text('peran').notNull(),
  teknologi: text('teknologi').notNull(),
  status: text('status').notNull(),
  isi: text('isi').notNull(),
  gambar: text('gambar').notNull(),
  tautan: text('tautan', { mode: 'json' }).$type<Tautan[]>().notNull(),
  cerita: ya('cerita', false),
  ceritaRingkas: text('cerita_ringkas').notNull().default(''),
  ceritaGambar: text('cerita_gambar').notNull().default(''),
  ceritaBab: text('cerita_bab', { mode: 'json' }).$type<Bab[]>().notNull(),
});

/** Keahlian, dikelompokkan per gerbong (0, 1, atau 2 sesuai gambar keretanya).
    `guna` menjelaskan kegunaannya. `barang` hanya gambar yang menemaninya, daftarnya di src/lib/barang.ts */
export const keahlian = sqliteTable('keahlian', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  gerbong: integer('gerbong').notNull(),
  urutan: urutan(),
  nama: text('nama').notNull(),
  dipakai: text('dipakai').notNull(),
  barang: text('barang', { enum: NAMA_BARANG }).notNull().default('koper'),
  guna: text('guna').notNull().default(''),
});

/** Teks yang hanya ada satu: profil, nama gerbong, dan ucapan karakter. Lihat src/lib/pengaturan.ts */
export const pengaturan = sqliteTable('pengaturan', {
  kunci: text('kunci').primaryKey(),
  nilai: text('nilai', { mode: 'json' }).$type<unknown>().notNull(),
});

/** Gambar yang diunggah lewat admin. Disimpan di database supaya cukup satu tempat yang dicadangkan. */
export const media = sqliteTable('media', {
  id: text('id').primaryKey(),
  tipe: text('tipe').notNull(),
  besar: blob('besar', { mode: 'buffer' }).notNull(),
  kecil: blob('kecil', { mode: 'buffer' }).notNull(),
  dibuat: integer('dibuat').notNull(),
});

/** Pesan dari formulir kontak. `kontak` berisi email, atau nomor yang sudah diawali kode negara. */
export const pesan = sqliteTable('pesan', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull(),
  kontak: text('kontak').notNull(),
  isi: text('isi').notNull(),
  saat: integer('saat').notNull(),
  dibaca: integer('dibaca', { mode: 'boolean' }).notNull().default(false),
});

/** Ke mana kabar pesan baru dikirim. Hanya satu baris, dan tidak pernah dibaca halaman depan. */
export const notifikasi = sqliteTable('notifikasi', {
  id: integer('id').primaryKey(),
  aktif: integer('aktif', { mode: 'boolean' }).notNull().default(false),
  layanan: text('layanan', { enum: NAMA_LAYANAN }).notNull(),
  nomor: text('nomor').notNull(),
  token: text('token').notNull(),
  terakhir: integer('terakhir').notNull().default(0),
  galat: text('galat').notNull().default(''),
});

export const pengelola = sqliteTable('pengelola', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  nama: text('nama').notNull().unique(),
  sandi: text('sandi').notNull(),
});

export const sesi = sqliteTable('sesi', {
  kunci: text('kunci').primaryKey(),
  pengelolaId: integer('pengelola_id')
    .notNull()
    .references(() => pengelola.id, { onDelete: 'cascade' }),
  habis: integer('habis').notNull(),
});

/** Percobaan yang berulang, untuk menahan tebakan kata sandi dan pesan beruntun. */
export const percobaan = sqliteTable('percobaan', {
  kunci: text('kunci').primaryKey(),
  jumlah: integer('jumlah').notNull(),
  sampai: integer('sampai').notNull(),
});
