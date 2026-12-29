declare namespace App {
  interface Locals {
    /** Terisi kalau yang membuka sudah masuk sebagai pengelola */
    pengelola: import('./lib/masuk.ts').Pengelola | null;
  }
}
