/* Mengunggah gambar. Ukurannya dikecilkan dulu di sini, jadi hemat kuota dan data lokasi di dalam foto ikut terbuang. */
import { barisDi, beriTahu, rapikanLarik, tambahBaris } from './larik.ts';

type Alamat = { besar: string; kecil: string };

async function kecilkan(gambar: HTMLImageElement, sisi: number, mutu: number) {
  const skala = Math.min(1, sisi / Math.max(gambar.naturalWidth, gambar.naturalHeight)),
    kanvas = document.createElement('canvas');
  kanvas.width = Math.max(1, Math.round(gambar.naturalWidth * skala));
  kanvas.height = Math.max(1, Math.round(gambar.naturalHeight * skala));
  const c = kanvas.getContext('2d')!;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, kanvas.width, kanvas.height);
  c.imageSmoothingQuality = 'high';
  c.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  const jadi = (tipe: string) => new Promise<Blob | null>((ya) => kanvas.toBlob(ya, tipe, mutu));
  // Safari belum bisa membuat WebP dan diam-diam memberi PNG, jadi dibuatkan JPEG
  const webp = await jadi('image/webp');
  return webp?.type === 'image/webp' ? webp : await jadi('image/jpeg');
}

export async function unggah(berkas: Blob): Promise<Alamat> {
  const url = URL.createObjectURL(berkas),
    gambar = new Image();
  try {
    gambar.src = url;
    await gambar.decode().catch(() => {
      throw new Error('Ada berkas yang tidak bisa dibuka sebagai gambar.');
    });
    const besar = await kecilkan(gambar, 2400, 0.86),
      kecil = await kecilkan(gambar, 800, 0.8);
    if (!besar || !kecil) throw new Error('Gambarnya tidak bisa diolah di browser ini.');
    const isi = new FormData();
    isi.set('besar', besar);
    isi.set('kecil', kecil);
    const jawab = await fetch('/admin/media', { method: 'POST', body: isi }).catch(() => {
      throw new Error('Koneksinya terputus. Coba pilih lagi foto yang belum masuk.');
    });
    const hasil = await jawab.json().catch(() => ({}));
    if (!jawab.ok) throw new Error(hasil.pesan ?? 'Gambarnya belum bisa disimpan. Coba lagi.');
    return hasil;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const pesan = (e: unknown) => (e instanceof Error ? e.message : 'Belum berhasil. Coba lagi.');

/** Daftar foto: pilih banyak sekaligus, atau tambahkan video YouTube. */
export function siapkanLarikFoto(larik: HTMLElement) {
  const kabar = larik.querySelector<HTMLElement>('[data-kabar]')!,
    berkas = larik.querySelector<HTMLInputElement>('[data-berkas]')!;
  const maks = Number(larik.dataset.maks);
  const katakan = (teks: string, salah = false) => {
    kabar.textContent = teks;
    kabar.classList.toggle('salah', salah);
  };
  const sibuk = (ya: boolean) => {
    larik.setAttribute('aria-busy', String(ya));
    if (ya)
      larik
        .querySelectorAll<HTMLInputElement>('[data-berkas], [data-ambil-video]')
        .forEach((t) => (t.disabled = true));
    else rapikanLarik(larik);
  };
  const tambah = (a: Alamat, lain = {}) => {
    const baris = tambahBaris(larik, { ...a, ...lain });
    baris.querySelector('img')!.src = a.kecil;
    baris.classList.toggle('video', 'video' in lain);
    return baris;
  };

  berkas.addEventListener('change', async () => {
    const sisa = maks - barisDi(larik).length,
      semua = [...berkas.files!],
      daftar = semua.slice(0, sisa);
    berkas.value = '';
    if (!daftar.length) return;
    sibuk(true);
    let masuk = 0,
      galat = '';
    for (const satu of daftar) {
      katakan(`Mengunggah foto ${masuk + 1} dari ${daftar.length}`);
      try {
        tambah(await unggah(satu));
        masuk++;
      } catch (e) {
        galat = pesan(e);
      }
    }
    sibuk(false);
    if (semua.length > sisa) galat ||= `Paling banyak ${maks} foto, sisanya tidak ikut.`;
    katakan(
      [masuk && `${masuk} foto masuk. Isi keterangannya, lalu simpan.`, galat].filter(Boolean).join(' '),
      !!galat,
    );
    if (masuk)
      barisDi(larik).at(-masuk)?.querySelector<HTMLElement>('[data-isi=ket]')?.focus({ preventScroll: true });
  });

  const video = larik.querySelector<HTMLInputElement>('[data-video]'),
    ambil = larik.querySelector<HTMLButtonElement>('[data-ambil-video]');
  if (!video || !ambil) return;
  ambil.addEventListener('click', async () => {
    const id = video.value.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/)?.[1];
    if (!id) return katakan('Itu bukan alamat video YouTube.', true);
    sibuk(true);
    katakan('Mengambil sampul videonya');
    try {
      const r = await fetch('/admin/sampul/' + id);
      if (!r.ok) throw new Error('Sampul videonya tidak ditemukan. Periksa alamatnya.');
      const baris = tambah(await unggah(await r.blob()), { video: 'https://www.youtube.com/watch?v=' + id });
      video.value = '';
      katakan('Video masuk. Isi keterangannya, lalu simpan.');
      baris.querySelector<HTMLElement>('[data-isi=ket]')!.focus();
    } catch (e) {
      katakan(pesan(e), true);
    }
    sibuk(false);
  });
  video.addEventListener('input', (e) => e.stopPropagation()); // belum masuk formulir sebelum tombolnya ditekan
  video.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    ambil.click();
  });
}

/** Satu gambar yang bisa diganti. */
export function siapkanGambar(kotak: HTMLElement) {
  const isi = kotak.querySelector<HTMLInputElement>('input[type=hidden]')!,
    gambar = kotak.querySelector('img')!,
    kabar = kotak.querySelector<HTMLElement>('[data-kabar]')!;
  const berkas = kotak.querySelector<HTMLInputElement>('[data-berkas]')!,
    lepas = kotak.querySelector<HTMLButtonElement>('[data-kosongkan]');
  const pasang = (alamat: string) => {
    isi.value = alamat;
    gambar.hidden = !alamat;
    if (alamat) gambar.src = alamat;
    if (lepas) lepas.hidden = !alamat;
    kotak.querySelector('[data-teks]')!.textContent = alamat ? 'Ganti gambar' : 'Pilih gambar';
    beriTahu(isi);
  };
  berkas.addEventListener('change', async () => {
    const satu = berkas.files![0];
    berkas.value = '';
    if (!satu) return;
    kotak.setAttribute('aria-busy', 'true');
    kabar.className = 'kabar';
    kabar.textContent = 'Mengunggah gambar';
    try {
      pasang((await unggah(satu)).besar);
      kabar.textContent = 'Gambar masuk, tinggal disimpan.';
    } catch (e) {
      kabar.textContent = pesan(e);
      kabar.classList.add('salah');
    }
    kotak.setAttribute('aria-busy', 'false');
  });
  lepas?.addEventListener('click', () => pasang(''));
}
