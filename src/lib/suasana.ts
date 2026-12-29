/* Warna langit tiap suasana stasiun, dari atas ke cakrawala. Dipakai adegan kereta dan pilihan di admin. */
import type { SUASANA } from './db/skema.ts';

export const LANGIT: Record<(typeof SUASANA)[number], string[]> = {
  pagi: ['#5f9add', '#b5d3f1', '#fbe9d2'],
  cerah: ['#4c93dd', '#a3ccf0', '#e8f1f6'],
  siang: ['#3f86d6', '#8fc0ee', '#dcebf5'],
  sore: ['#6f9ad8', '#c9cfe6', '#ffdcaa'],
  emas: ['#6c92d4', '#cdc8e2', '#ffd6a0'],
  senja: ['#3b4a97', '#a77bb5', '#ffb583'],
  malam: ['#0e1540', '#28336f', '#66669f'],
};
