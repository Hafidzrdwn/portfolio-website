import type { FolderSlug } from '../data/playground-folders';
import type { Lang } from './index';
import type { LabAppText } from './lab-apps';

// Written from each repository's README and code, unfinished parts included.
export const folderAppTexts: Record<Lang, Record<FolderSlug, LabAppText>> = {
	en: {
		'judol-classifier': {
			summary: 'Spotting online gambling spam in comments',
			description: 'A data mining study with two teammates. It sorts Indonesian YouTube and TikTok comments into gambling promotion or not, even though the promotions are a small minority.',
			features: ['Over 11,000 comments, scraped and labelled', 'Compares class weights, SMOTE and LinearSVC', 'Undoes disguised letters before the model reads them'],
		},
		'absa-mbg': {
			summary: 'What people say about free school meals',
			description: 'Maps public opinion on Indonesia’s free school meals program from YouTube comments. The comments are collected, cleaning them is the current step and the analysis comes next.',
			features: ['6,401 comments from 67 videos', 'Keeps negations, since they change the meaning', 'Detects copy-pasted spam'],
		},
		'ai-augmented-dashboard': {
			summary: 'A sales dashboard that explains itself',
			description: 'Finds unusual sales numbers with plain statistics, then lets an AI model write what they mean in a short summary. You can ask it questions about the data too.',
			features: ['Anomalies from z-scores and monthly change', 'Summaries and chat with Gemini', 'AI answers are cached for seven days'],
		},
		'bank-churners': {
			summary: 'Which card customers might leave',
			description: 'Groups credit card customers by their estimated value and activity, so a bank can see who to look after first. The result is a dashboard.',
			features: ['Three segments, from priority to churn risk', 'Value estimated from transactions and tenure', 'Breakdown by card, income and demography'],
		},
		'ruangguru-reviews': {
			summary: 'Sentiment in 5,742 app reviews',
			description: 'Collects Play Store reviews of the Ruangguru learning app over three years and looks at what users like and complain about. Sentiment follows the star rating.',
			features: ['Scraped from Google Play', 'Splits reviews into interface and content', 'Charts, a word cloud and a written report'],
		},
		'smart-farming': {
			summary: 'Farm sensor data, from raw to dashboard',
			description: 'A Big Data and IoT assignment that follows sensor data through its whole life, from the raw file to an interactive dashboard about soil, moisture and plant growth.',
			features: ['16,411 sensor records', 'Cleaning and analysis in one notebook', 'Interactive dashboard'],
		},
		masimen: {
			summary: 'League tables for football and futsal',
			description: 'Meant to keep the standings of a football or futsal league. I built the PHP framework under it from scratch, then stopped at the landing page, so the standings are not there yet.',
			features: ['Own router and query builder', 'Own template engine', 'Landing page'],
		},
		'bijak-sampah': {
			summary: 'Learn to sort waste, then take a quiz',
			description: 'A small learning site about handling waste well, with short lessons by category and quizzes to test what stuck.',
			features: ['Lessons by type of waste', 'Quizzes'],
		},
		'madura-destination': {
			summary: 'A travel guide to Madura',
			description: 'A front-end for a tourism site about the island of Madura, with destinations and a blog. The pages are static.',
			features: ['Home, destination and blog pages', 'Responsive with Bootstrap'],
		},
		cafekita: {
			summary: 'Order from a café menu',
			description: 'A café site with a menu, accounts and an admin area. The checkout still shows sample data.',
			features: ['Menu with a page per item', 'Sign up and sign in with Supabase', 'Admin pages for menu and categories'],
		},
		pilihanku: {
			summary: 'Voting rooms you can share',
			description: 'Online voting with rooms people join by code. It runs on a small MVC structure I wrote in plain PHP. Accounts and profiles are done, the voting itself is only partly built.',
			features: ['MVC without a framework', 'Accounts and profiles'],
		},
		'formify-web-app': {
			summary: 'The API of a form builder',
			description: 'The back-end of a form builder in the style of Google Forms. There is no front-end yet.',
			features: ['Forms, questions and responses', 'Token login with Sanctum', 'Limits a form to certain email domains'],
		},
		'vaccinify-web-app': {
			summary: 'Book a vaccination near you',
			description: 'People ask for a medical consultation, then register for a vaccination at a spot in their region. The Vue front-end talks to a Laravel API.',
			features: ['Consultation before registration', 'Vaccination spots by region', 'Separate front-end and API'],
		},
		'web-sistem-gaji-karyawan': {
			summary: 'Employee payroll',
			description: 'A payroll system, built with a teammate. It works out net pay from salary, allowances, bonuses and violations.',
			features: ['Employees and positions', 'Allowances, bonuses and violations', 'Pay details per employee'],
		},
		'web-burger-order': {
			summary: 'Drag the layers, build a burger',
			description: 'Put a burger together by dragging ingredients onto the bun, then see the order with its total price.',
			features: ['Drag and drop without a library', 'Order summary with prices'],
		},
		wondercode: {
			summary: 'A forum for people who code',
			description: 'A question and answer forum for programmers, built with a teammate. The forum and profiles came first, and the project stopped before the rest was done.',
			features: ['Questions in a forum', 'Login with Google or GitHub', 'Public profiles'],
		},
		'lara-notes': {
			summary: 'Notes, grouped by project',
			description: 'A note app where each workspace holds projects, and each project holds its notes.',
			features: ['Workspaces, projects and notes', 'Accounts and profile photos'],
		},
		'express-list-app': {
			summary: 'A simple to-do list',
			description: 'A to-do list with accounts, built with Express and MySQL.',
			features: ['Add, edit and delete', 'Login with hashed passwords'],
		},
		'create-on': {
			summary: 'A landing page for online classes',
			description: 'A website for an online course platform, from 2021. It is the oldest project here.',
			features: ['Home, courses, reviews and about pages', 'Written without a framework'],
		},
	},
	id: {
		'judol-classifier': {
			summary: 'Mendeteksi spam judi online di komentar',
			description: 'Studi data mining bersama dua rekan. Komentar YouTube dan TikTok berbahasa Indonesia dipilah menjadi promosi judi online atau bukan, meski jumlah promosinya jauh lebih sedikit.',
			features: ['Lebih dari 11.000 komentar yang dikumpulkan dan dilabeli', 'Membandingkan class weight, SMOTE, dan LinearSVC', 'Menormalkan huruf tersamar sebelum dibaca model'],
		},
		'absa-mbg': {
			summary: 'Pendapat publik tentang makan bergizi',
			description: 'Memetakan pendapat publik tentang program Makan Bergizi Gratis dari komentar YouTube. Komentarnya sudah terkumpul, sekarang tahap pembersihan data, lalu analisisnya menyusul.',
			features: ['6.401 komentar dari 67 video', 'Mempertahankan kata negasi karena mengubah makna', 'Mendeteksi spam salin tempel'],
		},
		'ai-augmented-dashboard': {
			summary: 'Dashboard penjualan yang menjelaskan',
			description: 'Menemukan angka penjualan yang janggal dengan statistik, lalu AI merangkum artinya dalam beberapa kalimat. Kamu juga bisa bertanya langsung tentang datanya.',
			features: ['Anomali dari z-score dan perubahan bulanan', 'Ringkasan dan chat dengan Gemini', 'Jawaban AI disimpan selama tujuh hari'],
		},
		'bank-churners': {
			summary: 'Nasabah kartu kredit yang rawan pergi',
			description: 'Mengelompokkan nasabah kartu kredit menurut perkiraan nilai dan keaktifannya, supaya bank tahu siapa yang perlu diperhatikan lebih dulu. Hasilnya tampil di dashboard.',
			features: ['Tiga segmen, dari prioritas sampai rentan churn', 'Nilai dihitung dari transaksi dan lama berlangganan', 'Rincian menurut kartu, pendapatan, dan demografi'],
		},
		'ruangguru-reviews': {
			summary: 'Sentimen dari 5.742 ulasan aplikasi',
			description: 'Mengumpulkan ulasan aplikasi Ruangguru di Play Store selama tiga tahun, lalu melihat apa yang disukai dan dikeluhkan pengguna. Sentimennya mengikuti rating bintang.',
			features: ['Diambil dari Google Play', 'Memisahkan ulasan tentang tampilan dan konten', 'Grafik, word cloud, dan laporan tertulis'],
		},
		'smart-farming': {
			summary: 'Data sensor lahan sampai jadi dashboard',
			description: 'Tugas mata kuliah Big Data dan IoT yang mengikuti data sensor dari file mentah sampai dashboard interaktif tentang tanah, kelembapan, dan pertumbuhan tanaman.',
			features: ['16.411 catatan sensor', 'Pembersihan dan analisis dalam satu notebook', 'Dashboard interaktif'],
		},
		masimen: {
			summary: 'Klasemen untuk sepak bola dan futsal',
			description: 'Dirancang untuk mengelola klasemen liga sepak bola atau futsal. Framework PHP di baliknya kubuat dari nol, lalu berhenti di landing page, jadi fitur klasemennya belum ada.',
			features: ['Router dan query builder buatan sendiri', 'Template engine buatan sendiri', 'Landing page'],
		},
		'bijak-sampah': {
			summary: 'Belajar memilah sampah, lalu ikut kuis',
			description: 'Website edukasi sederhana tentang pengelolaan sampah, dengan materi singkat per kategori dan kuis untuk menguji pemahaman.',
			features: ['Materi per jenis sampah', 'Kuis'],
		},
		'madura-destination': {
			summary: 'Panduan wisata Madura',
			description: 'Tampilan website wisata tentang Pulau Madura, berisi destinasi dan blog. Halamannya masih statis.',
			features: ['Halaman beranda, destinasi, dan blog', 'Responsif dengan Bootstrap'],
		},
		cafekita: {
			summary: 'Pesan dari menu kafe',
			description: 'Website kafe dengan menu, akun, dan halaman admin. Bagian checkout masih memakai data contoh.',
			features: ['Menu dengan halaman per item', 'Daftar dan masuk lewat Supabase', 'Halaman admin untuk menu dan kategori'],
		},
		pilihanku: {
			summary: 'Ruang voting yang bisa dibagikan',
			description: 'Voting online dengan ruang yang diikuti lewat kode, di atas struktur MVC kecil yang kutulis dengan PHP murni. Akun dan profil sudah selesai, votingnya baru sebagian.',
			features: ['MVC tanpa framework', 'Akun dan profil'],
		},
		'formify-web-app': {
			summary: 'API untuk form builder',
			description: 'Back-end form builder bergaya Google Forms. Front-end-nya belum ada.',
			features: ['Formulir, pertanyaan, dan jawaban', 'Login dengan token Sanctum', 'Membatasi formulir untuk domain email tertentu'],
		},
		'vaccinify-web-app': {
			summary: 'Daftar vaksinasi di sekitarmu',
			description: 'Pengguna mengajukan konsultasi medis, lalu mendaftar vaksinasi di lokasi sesuai wilayahnya. Front-end Vue terhubung ke API Laravel.',
			features: ['Konsultasi sebelum pendaftaran', 'Lokasi vaksinasi per wilayah', 'Front-end dan API terpisah'],
		},
		'web-sistem-gaji-karyawan': {
			summary: 'Sistem gaji karyawan',
			description: 'Sistem penggajian yang dikerjakan bersama seorang rekan. Gaji bersih dihitung dari gaji pokok, tunjangan, bonus, dan pelanggaran.',
			features: ['Data karyawan dan jabatan', 'Tunjangan, bonus, dan pelanggaran', 'Rincian gaji per karyawan'],
		},
		'web-burger-order': {
			summary: 'Susun burger dengan drag and drop',
			description: 'Susun burger dengan menarik bahan ke atas roti, lalu lihat pesanan beserta total harganya.',
			features: ['Drag and drop tanpa library', 'Ringkasan pesanan dengan harga'],
		},
		wondercode: {
			summary: 'Forum untuk sesama programmer',
			description: 'Forum tanya jawab untuk programmer, dikerjakan bersama seorang rekan. Forum dan profil dikerjakan lebih dulu, lalu proyeknya berhenti sebelum bagian lain selesai.',
			features: ['Pertanyaan di forum', 'Login dengan Google atau GitHub', 'Profil publik'],
		},
		'lara-notes': {
			summary: 'Catatan yang tertata per proyek',
			description: 'Aplikasi catatan dengan workspace yang berisi proyek, dan tiap proyek berisi catatannya.',
			features: ['Workspace, proyek, dan catatan', 'Akun dan foto profil'],
		},
		'express-list-app': {
			summary: 'To-do list sederhana',
			description: 'To-do list dengan akun, dibuat dengan Express dan MySQL.',
			features: ['Tambah, ubah, dan hapus', 'Login dengan password yang di-hash'],
		},
		'create-on': {
			summary: 'Landing page untuk kelas online',
			description: 'Website untuk platform kursus online, dibuat tahun 2021. Ini proyek tertua di sini.',
			features: ['Halaman beranda, kelas, ulasan, dan tentang', 'Ditulis tanpa framework'],
		},
	},
};
