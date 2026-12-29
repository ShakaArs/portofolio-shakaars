/* Sambungan ke database. Berkas SQLite di komputer sendiri dan Turso memakai kode yang sama,
   yang berbeda hanya alamatnya. */
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as skema from './skema.ts';

const { DATABASE_URL, DATABASE_AUTH_TOKEN, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, VERCEL } = process.env;

/** DATABASE_URL dari berkas .env, atau TURSO_DATABASE_URL yang diisi otomatis oleh Vercel */
export const ALAMAT_DATABASE = DATABASE_URL || TURSO_DATABASE_URL || '';

// Vercel tidak menyimpan berkas. Sebelum Turso disambungkan, dipakai database kosong di memori.
const url = ALAMAT_DATABASE || (VERCEL ? ':memory:' : 'file:./data/portofolio.db');
if (url.startsWith('file:')) mkdirSync(dirname(url.slice(5)), { recursive: true });

export const klien = createClient({ url, authToken: DATABASE_AUTH_TOKEN || TURSO_AUTH_TOKEN || undefined });
export const db = drizzle(klien, { schema: skema });
export type Transaksi = Parameters<Parameters<typeof db.transaction>[0]>[0];
