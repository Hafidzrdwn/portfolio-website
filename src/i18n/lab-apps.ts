import type { PlaygroundSlug } from '../data/playground';
import type { Lang } from './index';

export interface LabAppText {
	summary: string;
	description: string;
	features: string[];
	learned: string;
}

// Placeholder texts, like the projects themselves in data/playground.ts.
export const labAppTexts: Record<Lang, Record<PlaygroundSlug, LabAppText>> = {
	en: {
		'kurs-cepat': {
			summary: 'A currency converter that keeps working offline',
			description: 'I built this because exchange rate apps usually need a signal, yet people often use them at airports or abroad. The latest rates stay on the phone, so you can still check them without internet.',
			features: ['Converts rupiah into 30 currencies', 'Keeps working offline with the last rates', 'Installs on the phone home screen'],
			learned: 'Caching strategy and syncing data once back online',
		},
		'resep-bot': {
			summary: 'A Telegram bot that finds recipes from what is in the fridge',
			description: 'Send it a few ingredients and it answers with something you can cook. It started because my boarding house kitchen never had everything a recipe asked for.',
			features: ['Search by the ingredients you have', 'Saves favorite recipes', 'Answers in casual Indonesian'],
			learned: 'Bot webhooks and forgiving text search',
		},
		'laravel-starter': {
			summary: 'A Laravel admin starter with login and roles ready',
			description: 'Every admin panel I built began with the same week of setup. This kit has that week done, so a new project starts from the part that is actually different.',
			features: ['Login, roles and permissions', 'Tables with search and export', 'Light and dark theme'],
			learned: 'Deciding what belongs in a starter and what does not',
		},
		'split-bill': {
			summary: 'Split a hangout bill without the awkward math',
			description: 'Type the items, tap who had what, and everyone gets their own total with tax and service included. Made after one too many long dinners with a calculator.',
			features: ['Splits per item or evenly', 'Counts tax and service', 'Shares the result as text'],
			learned: 'Rounding money so the total always matches',
		},
		'qr-menu': {
			summary: 'A QR menu generator for small food stalls',
			description: 'Stall owners fill in their menu once and print a single QR code. Prices can change any time, the printed code stays the same.',
			features: ['One QR code that never changes', 'Prices editable from a phone', 'Ready to print stand'],
			learned: 'Designing forms for people who rarely fill in forms',
		},
		'jadwal-sholat': {
			summary: 'Prayer times on one calm screen',
			description: 'Just the next prayer, how long until then, and the rest of the day below it. No ads and nothing to scroll past.',
			features: ['Counts down to the next prayer', 'Follows your location', 'Works offline'],
			learned: 'Date math and time zones that behave',
		},
		'commit-lint-id': {
			summary: 'Checks commit messages, explains mistakes in Indonesian',
			description: 'A small command line tool for teams that are still learning Conventional Commits. It says what is wrong and shows how to fix it, in plain Indonesian.',
			features: ['Runs as a git hook', 'Shows a corrected example', 'Rules in one small file'],
			learned: 'Writing error messages people want to read',
		},
		'palette-kit': {
			summary: 'Turns one color into a full palette',
			description: 'Pick one brand color and get a scale from light to dark, with contrast already checked. Copy it straight into Tailwind.',
			features: ['Ten steps from one color', 'Contrast check for text', 'Copies as Tailwind tokens'],
			learned: 'Why perceptual color spaces matter',
		},
		'catatan-md': {
			summary: 'Markdown notes that stay in the browser',
			description: 'A notes app without an account. Everything is stored on your own device. I archived it once I noticed I kept going back to a plain text file.',
			features: ['Live Markdown preview', 'No account, no server', 'Exports to a file'],
			learned: 'Storing data in IndexedDB without losing it',
		},
		'pomodoro-mini': {
			summary: 'A dead simple focus timer',
			description: 'One button, one timer, one sound. Built in a weekend to help me finish my assignments, and it did.',
			features: ['25 and 5 minute rounds', 'Shows the time in the tab title', 'Works with the keyboard'],
			learned: 'Timers that stay right in a sleeping tab',
		},
		'ongkir-cek': {
			summary: 'Compares shipping costs between couriers',
			description: 'Enter two cities and a weight, then see each courier side by side, cheapest first. Useful for friends who sell things online.',
			features: ['Compares couriers in one table', 'Remembers the last route', 'Copies the price for a chat'],
			learned: 'Caching slow answers from another API',
		},
		'css-batik': {
			summary: 'Batik patterns drawn with nothing but CSS',
			description: 'A study in gradients and repetition. Each motif is a few lines of CSS you can copy, scale and recolor.',
			features: ['Kawung, parang and ceplok motifs', 'Colors you can change', 'Copy the CSS in one click'],
			learned: 'How far layered gradients can go',
		},
		'tugas-bot': {
			summary: 'A Telegram bot that remembers class deadlines',
			description: 'Add an assignment in the class group and the bot reminds everyone the day before. It cut down the "wait, that was due today?" messages.',
			features: ['Reminders a day and an hour before', 'Understands dates like "next Friday"', 'Works in group chats'],
			learned: 'Scheduling jobs that survive a restart',
		},
		'kartu-ucapan': {
			summary: 'Makes a greeting card you can send as an image',
			description: 'Pick a design, write a name and a line, then download the card. Mostly used around Eid, when everyone needs one at once.',
			features: ['Eight card designs', 'Downloads as an image', 'Nothing is uploaded'],
			learned: 'Drawing sharp text on a canvas',
		},
		'vue-starter': {
			summary: 'A Vue starter with only the parts I always use',
			description: 'Vite, TypeScript, a router and a few base components. Small enough to read in ten minutes before you build on it.',
			features: ['Strict TypeScript from the start', 'Base form components', 'Linting already set up'],
			learned: 'Keeping a template small on purpose',
		},
		'jam-kota': {
			summary: 'Clocks for Indonesia’s three time zones',
			description: 'Three analog clocks side by side, for Jakarta, Makassar and Jayapura. A small excuse to draw clocks with SVG.',
			features: ['WIB, WITA and WIT together', 'Smooth second hand', 'Full screen mode'],
			learned: 'Rotating SVG shapes without drift',
		},
		'express-starter': {
			summary: 'An Express API starter with auth and docs',
			description: 'The backend twin of my Vue starter. Login, validation and a documentation page are ready, so I can start with the data.',
			features: ['Token login with refresh', 'Validated requests', 'API docs page included'],
			learned: 'Structuring an API so it stays readable',
		},
		'antri-bot': {
			summary: 'A WhatsApp queue number for a small barbershop',
			description: 'Customers sent a message and got a queue number, then a ping when it was almost their turn. Archived when the shop moved to a bigger system.',
			features: ['Queue numbers by chat', 'A ping two people ahead', 'Simple screen for the shop'],
			learned: 'Building for one real user next door',
		},
		'tombol-lab': {
			summary: 'Thirty button hover experiments',
			description: 'I wanted to know why some buttons feel good. So I made thirty of them and kept notes on each.',
			features: ['Thirty small experiments', 'HTML and CSS only', 'Notes on what felt right'],
			learned: 'Short transitions almost always win',
		},
		'grid-mainan': {
			summary: 'A playground for learning CSS Grid',
			description: 'Drag the lines, watch the code change. Made while teaching vocational students, because Grid clicks faster when you can touch it.',
			features: ['Draggable grid lines', 'Shows the CSS as you go', 'Ten small exercises'],
			learned: 'Teaching something is the best way to learn it',
		},
	},
	id: {
		'kurs-cepat': {
			summary: 'Konverter kurs yang tetap jalan offline',
			description: 'Aku bikin ini karena aplikasi kurs biasanya butuh sinyal, padahal sering dipakai pas di bandara atau di luar negeri. Kurs terakhir disimpan di HP, jadi tetap bisa ngecek tanpa internet.',
			features: ['Konversi rupiah ke 30 mata uang', 'Tetap jalan offline pakai kurs terakhir', 'Bisa dipasang di layar utama HP'],
			learned: 'Strategi cache dan sinkron data pas online lagi',
		},
		'resep-bot': {
			summary: 'Bot Telegram cari resep dari isi kulkas',
			description: 'Kirim beberapa bahan, nanti dibalas masakan yang bisa dibuat. Awalnya karena dapur kosku nggak pernah punya semua bahan yang diminta resep.',
			features: ['Cari dari bahan yang ada', 'Simpan resep favorit', 'Balasannya pakai bahasa santai'],
			learned: 'Webhook bot dan pencarian teks yang toleran salah ketik',
		},
		'laravel-starter': {
			summary: 'Starter admin Laravel, login dan role sudah siap',
			description: 'Tiap bikin panel admin, minggu pertamanya selalu sama. Di kit ini minggu itu sudah beres, jadi proyek baru mulai dari bagian yang memang beda.',
			features: ['Login, role, dan izin akses', 'Tabel dengan pencarian dan ekspor', 'Tema terang dan gelap'],
			learned: 'Memilih apa yang layak masuk starter',
		},
		'split-bill': {
			summary: 'Bagi tagihan nongkrong tanpa pusing hitung',
			description: 'Ketik pesanannya, pilih siapa makan apa, lalu tiap orang dapat totalnya sendiri lengkap dengan pajak dan servis. Lahir setelah kebanyakan makan malam bareng kalkulator.',
			features: ['Bagi per menu atau rata', 'Pajak dan servis ikut dihitung', 'Hasilnya bisa dibagikan sebagai teks'],
			learned: 'Membulatkan uang supaya totalnya selalu pas',
		},
		'qr-menu': {
			summary: 'Generator menu QR buat warung kecil',
			description: 'Pemilik warung isi menunya sekali, lalu cetak satu kode QR. Harga bisa berubah kapan saja, kode yang dicetak tetap sama.',
			features: ['Satu kode QR yang nggak berubah', 'Harga bisa diganti dari HP', 'Desain siap cetak'],
			learned: 'Merancang form buat orang yang jarang isi form',
		},
		'jadwal-sholat': {
			summary: 'Jadwal sholat di satu layar yang tenang',
			description: 'Cuma sholat berikutnya, berapa lama lagi, dan sisa jadwal hari itu di bawahnya. Tanpa iklan, tanpa perlu scroll.',
			features: ['Hitung mundur ke sholat berikutnya', 'Ikut lokasi kamu', 'Tetap jalan offline'],
			learned: 'Hitungan tanggal dan zona waktu yang benar',
		},
		'commit-lint-id': {
			summary: 'Cek pesan commit, salahnya dijelaskan pakai bahasa Indonesia',
			description: 'Tool kecil di terminal buat tim yang masih belajar Conventional Commits. Dia bilang apa yang salah dan kasih contoh perbaikannya.',
			features: ['Jalan sebagai git hook', 'Kasih contoh yang benar', 'Aturannya di satu file kecil'],
			learned: 'Menulis pesan error yang enak dibaca',
		},
		'palette-kit': {
			summary: 'Satu warna jadi satu palet lengkap',
			description: 'Pilih satu warna brand, dapat skala dari terang ke gelap yang kontrasnya sudah dicek. Tinggal salin ke Tailwind.',
			features: ['Sepuluh tingkat dari satu warna', 'Cek kontras buat teks', 'Salin sebagai token Tailwind'],
			learned: 'Kenapa ruang warna perseptual itu penting',
		},
		'catatan-md': {
			summary: 'Catatan Markdown yang tersimpan di browser',
			description: 'Aplikasi catatan tanpa akun, semuanya tersimpan di perangkatmu. Kuarsipkan waktu sadar aku selalu balik ke file teks biasa.',
			features: ['Pratinjau Markdown langsung', 'Tanpa akun, tanpa server', 'Bisa diekspor jadi file'],
			learned: 'Menyimpan data di IndexedDB tanpa hilang',
		},
		'pomodoro-mini': {
			summary: 'Timer fokus super simpel',
			description: 'Satu tombol, satu timer, satu suara. Dibuat dalam satu akhir pekan biar tugasku selesai, dan ternyata berhasil.',
			features: ['Ronde 25 dan 5 menit', 'Waktu tampil di judul tab', 'Bisa dipakai dari keyboard'],
			learned: 'Timer yang tetap akurat di tab yang tidur',
		},
		'ongkir-cek': {
			summary: 'Bandingkan ongkir antar kurir',
			description: 'Isi dua kota dan beratnya, lalu lihat semua kurir berjajar dari yang termurah. Kepakai banget buat teman yang jualan online.',
			features: ['Semua kurir di satu tabel', 'Ingat rute terakhir', 'Harga tinggal salin ke chat'],
			learned: 'Cache jawaban lambat dari API lain',
		},
		'css-batik': {
			summary: 'Motif batik murni dari CSS',
			description: 'Latihan main gradasi dan pengulangan. Tiap motif cuma beberapa baris CSS yang bisa kamu salin, perbesar, dan ganti warnanya.',
			features: ['Motif kawung, parang, dan ceplok', 'Warnanya bisa diganti', 'Salin CSS sekali klik'],
			learned: 'Sejauh mana gradasi bertumpuk bisa dipakai',
		},
		'tugas-bot': {
			summary: 'Bot Telegram pengingat deadline kuliah',
			description: 'Tambahkan tugas di grup kelas, nanti bot mengingatkan semua orang sehari sebelumnya. Lumayan mengurangi pesan "lho, itu hari ini ya?".',
			features: ['Pengingat sehari dan sejam sebelumnya', 'Paham tanggal seperti "Jumat depan"', 'Jalan di grup chat'],
			learned: 'Menjadwalkan tugas yang tahan restart',
		},
		'kartu-ucapan': {
			summary: 'Bikin kartu ucapan yang bisa dikirim sebagai gambar',
			description: 'Pilih desain, tulis nama dan satu kalimat, lalu unduh kartunya. Paling ramai menjelang Lebaran, waktu semua orang butuh barengan.',
			features: ['Delapan desain kartu', 'Unduh sebagai gambar', 'Nggak ada yang diunggah'],
			learned: 'Menggambar teks tajam di canvas',
		},
		'vue-starter': {
			summary: 'Starter Vue, isinya cuma yang selalu aku pakai',
			description: 'Vite, TypeScript, router, dan beberapa komponen dasar. Cukup kecil buat dibaca sepuluh menit sebelum dipakai.',
			features: ['TypeScript ketat dari awal', 'Komponen form dasar', 'Linting sudah siap'],
			learned: 'Sengaja menjaga template tetap kecil',
		},
		'jam-kota': {
			summary: 'Jam untuk tiga zona waktu Indonesia',
			description: 'Tiga jam analog berjajar, buat Jakarta, Makassar, dan Jayapura. Alasan kecil buat menggambar jam pakai SVG.',
			features: ['WIB, WITA, dan WIT sekaligus', 'Jarum detik yang halus', 'Mode layar penuh'],
			learned: 'Memutar bentuk SVG tanpa melenceng',
		},
		'express-starter': {
			summary: 'Starter API Express dengan login dan dokumentasi',
			description: 'Kembaran backend dari starter Vue. Login, validasi, dan halaman dokumentasi sudah siap, jadi aku bisa langsung mulai dari datanya.',
			features: ['Login token dengan refresh', 'Request tervalidasi', 'Halaman dokumentasi API'],
			learned: 'Menyusun API supaya tetap enak dibaca',
		},
		'antri-bot': {
			summary: 'Nomor antrean lewat WhatsApp buat barbershop kecil',
			description: 'Pelanggan kirim pesan, dapat nomor antrean, lalu dikabari waktu hampir gilirannya. Diarsipkan setelah tokonya pindah ke sistem yang lebih besar.',
			features: ['Nomor antrean lewat chat', 'Dikabari dua orang sebelumnya', 'Layar sederhana buat toko'],
			learned: 'Membuat sesuatu untuk satu pengguna nyata',
		},
		'tombol-lab': {
			summary: 'Tiga puluh eksperimen hover tombol',
			description: 'Aku penasaran kenapa ada tombol yang rasanya enak. Jadi kubuat tiga puluh, lalu kucatat satu per satu.',
			features: ['Tiga puluh eksperimen kecil', 'HTML dan CSS saja', 'Catatan mana yang terasa pas'],
			learned: 'Transisi pendek hampir selalu menang',
		},
		'grid-mainan': {
			summary: 'Tempat main buat belajar CSS Grid',
			description: 'Geser garisnya, lihat kodenya berubah. Kubuat waktu mengajar anak SMK, karena Grid lebih cepat nyangkut kalau bisa dipegang.',
			features: ['Garis grid bisa digeser', 'CSS tampil langsung', 'Sepuluh latihan kecil'],
			learned: 'Mengajar itu cara belajar paling ampuh',
		},
	},
};
