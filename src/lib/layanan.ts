/* Layanan yang bisa mengirim notifikasi WhatsApp, beserta cara memasangnya. */
export const LAYANAN = {
  fonnte: {
    nama: 'Fonnte',
    situs: 'https://fonnte.com',
    token: 'Token device',
    langkah: [
      'Daftar di fonnte.com, lalu tambahkan device dengan nomor WhatsApp kedua Anda sebagai pengirim.',
      'Pindai QR-nya dari WhatsApp di nomor kedua itu.',
      'Salin token device-nya, lalu tempel di bawah.',
    ],
    catatan:
      'Butuh nomor kedua sebagai pengirim. Jangan pakai nomor utama, karena WhatsApp bisa memblokir nomor yang tersambung ke layanan tidak resmi.',
  },
  callmebot: {
    nama: 'CallMeBot',
    situs: 'https://www.callmebot.com/blog/free-api-whatsapp-messages/',
    token: 'API key',
    langkah: [
      'Buka callmebot.com, lalu simpan nomor bot yang tertulis di sana sebagai kontak.',
      'Kirim "I allow callmebot to send me messages" ke nomor itu lewat WhatsApp.',
      'Bot-nya membalas dengan API key. Tempel di bawah.',
    ],
    catatan: 'Tidak butuh nomor kedua. Kalau bot-nya sedang penuh, nomornya tidak ditampilkan di situsnya.',
  },
} as const;

export type Layanan = keyof typeof LAYANAN;
export const NAMA_LAYANAN = Object.keys(LAYANAN) as [Layanan, ...Layanan[]];
