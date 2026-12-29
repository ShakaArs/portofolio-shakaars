-- Tabel awal. Bentuknya sama dengan src/lib/db/skema.ts
-- Berkas yang sudah pernah dijalankan jangan diubah. Perubahan berikutnya ditulis sebagai 0002_....sql

CREATE TABLE stasiun (
  id TEXT PRIMARY KEY,
  urutan INTEGER NOT NULL DEFAULT 0,
  tampil INTEGER NOT NULL DEFAULT 1,
  kode TEXT NOT NULL,
  pendek TEXT NOT NULL,
  nama TEXT NOT NULL,
  label TEXT NOT NULL,
  tahun TEXT NOT NULL,
  kuliah INTEGER NOT NULL DEFAULT 0,
  wisuda INTEGER NOT NULL DEFAULT 0,
  suasana TEXT NOT NULL,
  peran TEXT NOT NULL,
  isi TEXT NOT NULL,
  ucapan TEXT NOT NULL,
  tautan TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE foto (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  stasiun_id TEXT NOT NULL REFERENCES stasiun (id) ON DELETE CASCADE,
  kelompok TEXT NOT NULL,
  urutan INTEGER NOT NULL DEFAULT 0,
  besar TEXT NOT NULL,
  kecil TEXT NOT NULL,
  ket TEXT NOT NULL,
  video TEXT NOT NULL DEFAULT ''
);

CREATE INDEX foto_stasiun ON foto (stasiun_id, kelompok, urutan);

CREATE TABLE proyek (
  id TEXT PRIMARY KEY,
  urutan INTEGER NOT NULL DEFAULT 0,
  tampil INTEGER NOT NULL DEFAULT 1,
  stasiun_id TEXT NOT NULL REFERENCES stasiun (id),
  tahun INTEGER NOT NULL,
  jenis TEXT NOT NULL,
  nama TEXT NOT NULL,
  pendek TEXT NOT NULL,
  peran TEXT NOT NULL,
  teknologi TEXT NOT NULL,
  status TEXT NOT NULL,
  isi TEXT NOT NULL,
  gambar TEXT NOT NULL,
  tautan TEXT NOT NULL DEFAULT '[]',
  cerita INTEGER NOT NULL DEFAULT 0,
  cerita_ringkas TEXT NOT NULL DEFAULT '',
  cerita_gambar TEXT NOT NULL DEFAULT '',
  cerita_bab TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE keahlian (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  gerbong INTEGER NOT NULL,
  urutan INTEGER NOT NULL DEFAULT 0,
  nama TEXT NOT NULL,
  dipakai TEXT NOT NULL
);

CREATE TABLE pengaturan (
  kunci TEXT PRIMARY KEY,
  nilai TEXT NOT NULL
);

CREATE TABLE media (
  id TEXT PRIMARY KEY,
  tipe TEXT NOT NULL,
  besar BLOB NOT NULL,
  kecil BLOB NOT NULL,
  dibuat INTEGER NOT NULL
);

CREATE TABLE pengelola (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL UNIQUE,
  sandi TEXT NOT NULL
);

CREATE TABLE sesi (
  kunci TEXT PRIMARY KEY,
  pengelola_id INTEGER NOT NULL REFERENCES pengelola (id) ON DELETE CASCADE,
  habis INTEGER NOT NULL
);

CREATE TABLE percobaan (
  kunci TEXT PRIMARY KEY,
  jumlah INTEGER NOT NULL,
  sampai INTEGER NOT NULL
);
