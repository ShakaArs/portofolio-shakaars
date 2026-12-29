/* Teks yang hanya ada satu di website: profil, nama gerbong, dan ucapan karakter. */
import type { Tautan } from './db/skema.ts';

export type Profil = {
  nama: string;
  sebutan: string;
  judul: string;
  deskripsi: string;
  kalimat: string;
  email: string;
  tautan: Tautan[];
  kaki: string;
  /** Narasi "Kenapa kereta?". *Yang diapit bintang* ditebalkan. */
  tema: string;
  bersama: Bersama;
};

/** Kalimat di antara pembuka dan perjalanan, satu untuk tiap babak gambar relnya. */
export const LABEL_BERSAMA = {
  awal: 'Saat relnya datang dari berbagai arah',
  bersama: 'Saat semuanya singgah bersama',
  berpisah: 'Saat relnya berpisah',
  penutup: 'Penutup, tampil paling besar',
};
export type Bersama = Record<keyof typeof LABEL_BERSAMA, string>;

/** Gambar keretanya punya tiga gerbong, jadi jumlahnya tetap tiga.
    `keterangan` adalah narasi di bawah nama keretanya. */
export type Gerbong = { nama: string; kereta: string; keterangan: string; ucapan: string };

/** Ucapan karakter, urut sesuai kapan munculnya. Labelnya dipakai di halaman admin. */
export const LABEL_UCAPAN = {
  selamat: 'Saat website dibuka',
  halo: 'Memperkenalkan diri',
  geser: 'Mengajak menggeser kereta',
  lokomotif: 'Saat lokomotif di tengah',
  peluit: 'Saat meniup peluit',
  berangkat: 'Saat kereta berangkat',
  awas: 'Saat kereta kekencangan',
  aman: 'Saat kereta sudah melambat',
  rute: 'Di bagian perjalanan',
  menuju: 'Saat menuju stasiun, diikuti nama stasiunnya',
  proyek: 'Di bagian tiket proyek',
  keahlian: 'Di bagian isi gerbong',
  kontak: 'Di bagian kontak',
  cerita: 'Di halaman cerita, {nama} diganti nama proyeknya',
} as const;

export type Ucapan = Record<keyof typeof LABEL_UCAPAN, string>;
export type Pengaturan = { profil: Profil; gerbong: Gerbong[]; ucapan: Ucapan };
