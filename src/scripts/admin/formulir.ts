/* Formulir admin: membaca isian, mengirimnya ke src/actions, lalu menampilkan hasilnya.
   name="ucapan.halo" menjadi { ucapan: { halo } }, dan [data-larik] menjadi daftar. */
import { actions, isInputError } from 'astro:actions';

type Isian = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Hasil = { data?: { id?: string }; error?: Error & { code?: string } };
type Aksi = (isi: unknown) => Promise<Hasil>;
const aksi = actions as unknown as Record<string, Aksi>;

const nilai = (el: Isian) =>
  el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el.value;

function taruh(tujuan: any, jalur: string, isi: unknown) {
  const bagian = jalur.split('.'),
    akhir = bagian.pop()!;
  for (const [i, b] of bagian.entries())
    tujuan = tujuan[b] ??= /^\d+$/.test(bagian[i + 1] ?? akhir) ? [] : {};
  tujuan[akhir] = isi;
}

export function bacaFormulir(form: HTMLFormElement) {
  const isi: Record<string, unknown> = {};
  if ('id' in form.dataset) isi.id = form.dataset.id || null;
  for (const el of form.querySelectorAll<Isian>('[name]')) {
    if (el instanceof HTMLInputElement && el.type === 'radio' && !el.checked) continue;
    taruh(isi, el.name, nilai(el));
  }
  for (const larik of form.querySelectorAll<HTMLElement>('[data-larik]')) {
    const baris = [...larik.querySelectorAll<HTMLElement>(':scope > [data-baris]')];
    taruh(
      isi,
      larik.dataset.larik!,
      baris.map((b) =>
        Object.fromEntries(
          [...b.querySelectorAll<Isian>('[data-isi]')].map((el) => [el.dataset.isi, nilai(el)]),
        ),
      ),
    );
  }
  return isi;
}

/* ---- Pesan salah, ditaruh tepat di bawah kolomnya ---- */

function bersihkan(form: HTMLElement) {
  form.querySelectorAll('.galat').forEach((g) => g.remove());
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
}

function cari(form: HTMLFormElement, jalur: (string | number)[]) {
  for (let n = jalur.length; n > 0; n--) {
    const nama = jalur.slice(0, n).join('.');
    const kolom = form.querySelector<HTMLElement>(`[name="${nama}"]`);
    if (kolom) return kolom;
    const larik = form.querySelector<HTMLElement>(`[data-larik="${nama}"]`);
    if (larik)
      return (
        larik
          .querySelectorAll(':scope > [data-baris]')
          [+jalur[n]]?.querySelector<HTMLElement>(`[data-isi="${String(jalur[n + 1])}"]`) ?? larik
      );
  }
  return null;
}

function tandai(form: HTMLFormElement, masalah: { path: (string | number)[]; message: string }[]) {
  let pertama: HTMLElement | null = null;
  const sudah = new Set<HTMLElement>();
  for (const { path, message } of masalah) {
    const el = cari(form, path);
    if (!el || sudah.has(el)) continue;
    sudah.add(el);
    const pesan = document.createElement('small');
    pesan.className = 'galat';
    pesan.textContent = message;
    const tempat = el.closest<HTMLElement>('.kolom, [data-isi]') ?? el;
    if (tempat.matches('.kolom') || tempat.matches('[data-larik]')) tempat.append(pesan);
    else tempat.after(pesan);
    el.setAttribute('aria-invalid', 'true');
    pertama ??= el;
  }
  const terlihat = pertama?.matches('[type=hidden], [type=radio]')
    ? pertama.closest<HTMLElement>('.kolom, .baris')
    : pertama;
  terlihat?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  terlihat?.focus({ preventScroll: true });
}

/* ---- Kirim ---- */

/* Ada isian yang belum disimpan. Browser akan bertanya dulu sebelum halamannya ditinggalkan. */
let berubah = false;
export const lupakanPerubahan = () => (berubah = false);

export function siapkanFormulir(form: HTMLFormElement) {
  const kabar = form.querySelector<HTMLElement>('[data-kabar-form]'),
    tombol = form.querySelector<HTMLButtonElement>('[type=submit]')!;
  const awas = 'jaga' in form.dataset;
  const katakan = (teks: string, jenis = '') => {
    if (!kabar) return;
    kabar.textContent = teks;
    kabar.className = jenis;
  };

  form.addEventListener('input', () => {
    if (!awas) return;
    berubah = true;
    katakan('Ada perubahan yang belum disimpan');
  });
  addEventListener('beforeunload', (e) => {
    if (berubah) e.preventDefault();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.querySelector('[aria-busy=true]')) return katakan('Tunggu, fotonya masih diunggah', 'salah');
    bersihkan(form);
    tombol.disabled = true;
    katakan(form.dataset.proses ?? 'Menyimpan');
    const hasil = await aksi[form.dataset.aksi!](bacaFormulir(form)).catch((): Hasil => ({
      error: new Error('Koneksinya terputus. Isian Anda masih ada, coba simpan lagi.'),
    }));
    tombol.disabled = false;

    if (hasil.error) {
      if (isInputError(hasil.error)) {
        katakan('Belum bisa disimpan. Periksa kolom yang ditandai.', 'salah');
        tandai(form, hasil.error.issues as never);
      } else katakan(hasil.error.message, 'salah');
      return;
    }
    berubah = false;
    const lanjut = form.dataset.lanjut?.replace('{id}', hasil.data?.id ?? '');
    if (lanjut && (!('id' in form.dataset) || !form.dataset.id)) location.href = lanjut;
    else katakan(form.dataset.jadi ?? 'Tersimpan. Website sudah berubah.', 'jadi');
    if ('kosongkan' in form.dataset) form.reset();
  });
}

/** Memanggil satu aksi dari tombol di luar formulir. Mengembalikan pesan salah, atau kosong kalau berhasil. */
export async function jalankan(nama: string, isi: unknown) {
  const { error } = await aksi[nama](isi).catch((): Hasil => ({
    error: new Error('Koneksinya terputus. Coba lagi.'),
  }));
  return error?.message ?? '';
}
