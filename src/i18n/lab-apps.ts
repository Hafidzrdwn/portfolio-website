import type { PlaygroundSlug } from '../data/playground';
import type { Lang } from './index';
import { folderAppTexts } from './lab-folder-apps';

export interface LabAppText {
	summary: string;
	description: string;
	features: string[];
}

// Written from each repository's README and code.
export const labAppTexts: Record<Lang, Record<PlaygroundSlug, LabAppText>> = {
	en: {
		...folderAppTexts.en,
		'gaspol-suroboyo': {
			summary: 'Low-poly Surabaya on its real streets',
			description: 'A driving game around Surabaya, on streets built from real map data. It runs in the browser, on a laptop or a phone, and it is still being built.',
			features: ['Streets from OpenStreetMap', 'Ride a scooter or drive a car', 'Installs like an app'],
		},
		coverstamp: {
			summary: 'Step into album covers with a webcam',
			description: 'Shape a frame with both hands in front of the webcam, and an album cover gets stamped into it with you inside, live. Eight covers stack up into one video.',
			features: ['Hand tracking without a special GPU', 'Each cover copies the original style', 'Records straight to MP4'],
		},
		devplay: {
			summary: 'Programming concepts you can play with',
			description: 'Technical docs where a concept is something you try, not only read. Debouncing is the first topic, and more are on the way.',
			features: ['Interactive simulations', 'Code comparisons and short quizzes', 'English and Indonesian'],
		},
		'forked-pwa': {
			summary: 'Compare life choices side by side',
			description: 'Put two or more paths next to each other, a new job or a move for example, and see what each one costs in money and time. Everything stays on your device.',
			features: ['Change income, expenses and hours to test a path', 'A journal to look back on each decision', 'Works offline, without an account'],
		},
		bolehbeli: {
			summary: 'Can I buy it now, or should I wait?',
			description: 'Enter your balance, your needs and the thing you want. It works out what is left until payday and answers whether buying it is safe.',
			features: ['Three answers: safe, think again or skip', 'Sets aside a buffer before counting', 'Works offline as an installed app'],
		},
		arus: {
			summary: 'A fast download manager written in Go',
			description: 'A personal download manager. The engine that fetches the files is in place, the app around it comes next.',
			features: ['Splits a file over parallel connections', 'Resumes interrupted downloads', 'Adjustable speed limit'],
		},
		cquest: {
			summary: 'A co-op card game for two',
			description: 'Couple Quest is a dungeon card game for couples. The arena runs on one screen, and each phone holds the cards of one player.',
			features: ['Pair a phone by scanning a QR code', 'Swipe a card to play it', 'Two roles that build combos together'],
		},
		astrotheter: {
			summary: 'Two ships in space, tied by one rope',
			description: 'A co-op space game for two. The arena runs on a laptop or TV, each phone becomes a cockpit, and an elastic tether keeps both ships together.',
			features: ['Join by scanning a QR code, nothing to install', 'Steer, thrust and reel in the tether from the phone', 'Real physics for swings and slingshots'],
		},
		'spk-tools': {
			summary: 'Weigh a decision with four methods',
			description: 'DecisiGraph helps with choices that have many criteria. It runs four decision methods side by side and shows every step of the math behind the ranking.',
			features: ['Compares SAW, WP, TOPSIS and AHP', 'Reads a case from PDF, Word or Excel', 'Exports a full PDF report'],
		},
		doc2md: {
			summary: 'Documents to Markdown, and back',
			description: 'Turns documents into clean Markdown that AI tools can read, and turns Markdown back into a tidy Word or PDF file. It runs on your own computer.',
			features: ['Reads PDF, Word, Excel, PowerPoint and images', 'Offline OCR for scanned pages', 'Exports many files at once as a ZIP'],
		},
		snapform: {
			summary: 'Turn a casual photo into a formal one',
			description: 'A photo editor for CV and LinkedIn pictures, with outfits and backgrounds to pick instead of prompts to write. The editor is there, the AI part is not connected yet.',
			features: ['Outfit and background presets', 'Brightness, contrast and saturation', 'Light and dark theme'],
		},
		'katalis-js': {
			summary: 'A small, fast front-end library',
			description: 'My attempt at a front-end library that is lighter and faster than the big frameworks. It has only just started, so the repository holds little more than the setup.',
			features: [],
		},
		grafikuy: {
			summary: 'Interactive data dashboards',
			description: 'A dashboard that shows the same data in many shapes, from simple bars to maps and network graphs, with a mode that tells it as a story.',
			features: ['Bar, line, area, pie and scatter charts', 'Maps, radial trees, streamgraphs and force graphs', 'A storytelling mode, slide by slide'],
		},
		realtime_form: {
			summary: 'Forms with answers in real time',
			description: 'Build a form, share the link and watch the answers come in. A projector view puts the results on a big screen for the whole room.',
			features: ['Form builder with a link to share', 'Live charts on a projector view', 'Exports to Excel and PDF'],
		},
		mathvista: {
			summary: 'Math tools that draw the answer',
			description: 'Free math tools for students. Each one shows the result as a picture you can explore, not only as a number.',
			features: ['Function graphs with zoom and pan', 'Derivatives and integrals on the graph', 'Statistics, from the mean to box plots'],
		},
		'virus-slayer-game': {
			summary: 'Hit the right key before a virus slips by',
			description: 'A keyboard arcade game. Viruses come down four lanes and each lane has its own key. Let five of them pass and the game is over.',
			features: ['Played with D, F, J and K', 'Gets faster as the score goes up', 'Leaderboard saved in the browser'],
		},
		'vowels-counter-app': {
			summary: 'Counts the vowels in a sentence',
			description: 'A tiny page that counts each vowel in the text you type. One of my first exercises in plain JavaScript.',
			features: ['A separate count for A, I, U, E and O', 'Takes up to 285 characters'],
		},
		'tip-calculator-app': {
			summary: 'Split a bill and the tip',
			description: 'My solution to a Frontend Mentor challenge. Enter the bill, pick a tip and it shows what each person pays.',
			features: ['Tip presets from 5% to 50%', 'Tip and total per person'],
		},
	},
	id: {
		...folderAppTexts.id,
		'gaspol-suroboyo': {
			summary: 'Surabaya low-poly di jalan aslinya',
			description: 'Game keliling Surabaya di jalan yang dibangun dari data peta asli. Berjalan di browser, di laptop maupun ponsel, dan masih dalam pengembangan.',
			features: ['Jalan dari data OpenStreetMap', 'Naik motor matic atau mobil', 'Bisa dipasang seperti aplikasi'],
		},
		coverstamp: {
			summary: 'Masuk ke cover album lewat webcam',
			description: 'Bentuk bingkai dengan dua tangan di depan webcam, lalu cover album menempel di sana dengan kamu di dalamnya, langsung. Delapan cover bertumpuk menjadi satu video.',
			features: ['Pelacakan tangan tanpa GPU khusus', 'Tiap cover meniru gaya aslinya', 'Langsung direkam ke MP4'],
		},
		devplay: {
			summary: 'Konsep pemrograman yang bisa dicoba',
			description: 'Dokumentasi teknis yang konsepnya bisa dicoba langsung, tidak hanya dibaca. Debouncing menjadi topik pertama, dan topik lain menyusul.',
			features: ['Simulasi interaktif', 'Perbandingan kode dan kuis singkat', 'Bahasa Indonesia dan Inggris'],
		},
		'forked-pwa': {
			summary: 'Bandingkan pilihan hidup berdampingan',
			description: 'Letakkan beberapa pilihan berdampingan, misalnya pindah kerja atau pindah kota, lalu lihat dampaknya pada uang dan waktu. Semua data tetap di perangkatmu.',
			features: ['Ubah pemasukan, pengeluaran, dan jam kerja untuk menguji pilihan', 'Jurnal untuk meninjau kembali keputusan', 'Berjalan offline, tanpa akun'],
		},
		bolehbeli: {
			summary: 'Boleh beli sekarang atau tahan dulu?',
			description: 'Masukkan saldo, kebutuhan, dan barang incaran. Aplikasi menghitung sisa uang sampai gajian, lalu menjawab apakah pembelian itu aman.',
			features: ['Tiga jawaban: aman, waspada, atau lewati', 'Menyisihkan dana pengaman sebelum menghitung', 'Berjalan offline sebagai aplikasi'],
		},
		arus: {
			summary: 'Download manager cepat dengan Go',
			description: 'Download manager untuk pemakaian pribadi. Mesin pengunduhnya sudah ada, aplikasinya menyusul.',
			features: ['Membagi file ke beberapa koneksi paralel', 'Melanjutkan unduhan yang terputus', 'Batas kecepatan bisa diatur'],
		},
		cquest: {
			summary: 'Game kartu kooperatif untuk berdua',
			description: 'Couple Quest adalah game kartu bertema dungeon untuk pasangan. Arenanya tampil di satu layar, dan kartu tiap pemain ada di ponsel masing-masing.',
			features: ['Hubungkan ponsel lewat QR code', 'Geser kartu untuk memainkannya', 'Dua peran yang saling membangun kombo'],
		},
		astrotheter: {
			summary: 'Dua pesawat, satu tali di luar angkasa',
			description: 'Game luar angkasa kooperatif untuk berdua. Arenanya tampil di laptop atau TV, tiap ponsel menjadi kokpit, dan tali elastis mengikat kedua pesawat.',
			features: ['Bergabung lewat QR code, tanpa instalasi', 'Kemudi, dorongan, dan tali diatur dari ponsel', 'Fisika nyata untuk ayunan dan lontaran'],
		},
		'spk-tools': {
			summary: 'Timbang keputusan dengan empat metode',
			description: 'DecisiGraph membantu memilih saat kriterianya banyak. Empat metode keputusan dihitung berdampingan, dan setiap langkah di balik peringkatnya bisa diperiksa.',
			features: ['Membandingkan SAW, WP, TOPSIS, dan AHP', 'Membaca kasus dari PDF, Word, atau Excel', 'Mengekspor laporan PDF lengkap'],
		},
		doc2md: {
			summary: 'Dokumen ke Markdown, dan sebaliknya',
			description: 'Mengubah dokumen menjadi Markdown bersih yang mudah dibaca AI, dan mengubah Markdown kembali menjadi Word atau PDF yang rapi. Berjalan di komputer sendiri.',
			features: ['Membaca PDF, Word, Excel, PowerPoint, dan gambar', 'OCR offline untuk halaman hasil scan', 'Ekspor banyak file sekaligus dalam ZIP'],
		},
		snapform: {
			summary: 'Foto santai menjadi foto formal',
			description: 'Editor foto untuk CV dan LinkedIn, dengan pilihan pakaian dan latar tanpa perlu menulis prompt. Editornya sudah ada, bagian AI-nya belum tersambung.',
			features: ['Preset pakaian dan latar', 'Kecerahan, kontras, dan saturasi', 'Tema terang dan gelap'],
		},
		'katalis-js': {
			summary: 'Library front-end yang ringan',
			description: 'Percobaanku membuat library front-end yang lebih ringan dan cepat daripada framework besar. Baru dimulai, jadi isi reponya masih sebatas setup.',
			features: [],
		},
		grafikuy: {
			summary: 'Dashboard data yang interaktif',
			description: 'Dashboard yang menampilkan data dalam banyak bentuk, dari grafik batang sampai peta dan graf jaringan, lengkap dengan mode yang menyajikannya sebagai cerita.',
			features: ['Grafik batang, garis, area, pie, dan scatter', 'Peta, radial tree, streamgraph, dan force graph', 'Mode storytelling per slide'],
		},
		realtime_form: {
			summary: 'Formulir dengan jawaban real-time',
			description: 'Buat formulir, bagikan tautannya, lalu lihat jawaban masuk saat itu juga. Ada tampilan proyektor untuk menunjukkan hasilnya di layar besar.',
			features: ['Form builder dengan tautan siap bagikan', 'Grafik langsung di tampilan proyektor', 'Ekspor ke Excel dan PDF'],
		},
		mathvista: {
			summary: 'Alat matematika yang menggambar hasil',
			description: 'Alat matematika gratis untuk pelajar dan mahasiswa. Hasilnya tampil sebagai gambar yang bisa dijelajahi, tidak hanya angka.',
			features: ['Grafik fungsi dengan zoom dan geser', 'Turunan dan integral langsung di grafik', 'Statistik, dari rata-rata sampai box plot'],
		},
		'virus-slayer-game': {
			summary: 'Tekan tombolnya sebelum virus lolos',
			description: 'Game arcade dengan keyboard. Virus turun di empat jalur, dan tiap jalur punya tombolnya sendiri. Lima virus lolos, permainan selesai.',
			features: ['Dimainkan dengan D, F, J, dan K', 'Makin cepat saat skor naik', 'Leaderboard tersimpan di browser'],
		},
		'vowels-counter-app': {
			summary: 'Menghitung huruf vokal dalam kalimat',
			description: 'Halaman kecil yang menghitung tiap huruf vokal dari teks yang kamu ketik. Salah satu latihan JavaScript pertamaku.',
			features: ['Jumlah terpisah untuk A, I, U, E, dan O', 'Menampung sampai 285 karakter'],
		},
		'tip-calculator-app': {
			summary: 'Bagi tagihan beserta tipnya',
			description: 'Solusiku untuk tantangan Frontend Mentor. Masukkan tagihan, pilih persentase tip, lalu terlihat berapa yang dibayar tiap orang.',
			features: ['Pilihan tip dari 5% sampai 50%', 'Tip dan total per orang'],
		},
	},
};
