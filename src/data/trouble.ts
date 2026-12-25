import type { Trouble } from '@/lib/supabase';

/** What went wrong and what helps, for every part of the site that loads or sends something. */
type TroubleCopy = Record<Trouble | 'retry' | 'image', string>;

const id: TroubleCopy = {
	offline: 'Kamu sedang offline. Cek koneksi internetmu, lalu coba lagi.',
	busy: 'Terlalu banyak permintaan dari jaringanmu. Tunggu satu menit, lalu coba lagi.',
	quota: 'Situs ini berjalan di layanan gratis dan jatahnya sedang habis. Bagian ini kembali setelah jatahnya terisi lagi, halaman lain tetap bisa dibuka.',
	down: 'Server sedang bermasalah, bukan perangkatmu. Coba lagi beberapa menit lagi.',
	retry: 'Coba lagi',
	image: 'Gambar tidak bisa dimuat.',
};
const en: TroubleCopy = {
	offline: 'You’re offline. Check your internet connection, then try again.',
	busy: 'Too many requests came from your network. Wait a minute, then try again.',
	quota: 'This site runs on free services and their allowance is used up for now. This part comes back when it renews, and the other pages still work.',
	down: 'The server is having trouble, not your device. Try again in a few minutes.',
	retry: 'Try again',
	image: 'The image can’t be loaded.',
};
export const troubleCopy = { en, id };
export type { TroubleCopy };
