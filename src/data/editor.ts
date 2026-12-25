/** The texts of the editor, for the message form in both languages and for the inbox. */
const id = {
	toolbar: 'Format teks',
	tools: { bold: 'Tebal', italic: 'Miring', bullets: 'Daftar poin', numbers: 'Daftar bernomor', image: 'Tambah gambar' },
	image: 'Gambar',
	remove: 'Hapus gambar',
	crop: {
		title: 'Potong gambar',
		hint: 'Geser gambar untuk mengatur posisi, cubit atau pakai penggeser untuk memperbesar.',
		zoom: 'Perbesar',
		shape: 'Bentuk',
		shapes: { original: 'Asli', wide: 'Mendatar 4:3', square: 'Persegi 1:1' },
		cancel: 'Batal',
		done: 'Pakai gambar',
	},
	problems: {
		full: 'Tempat gambar sedang penuh. Pesanmu tetap bisa dikirim tanpa gambar.',
		limit: 'Jatah gambar hari ini sudah habis. Pesanmu tetap bisa dikirim tanpa gambar.',
		unreadable: 'Gambar ini tidak bisa dibaca. Pakai JPG, PNG, atau WebP.',
		failed: 'Gambarmu belum terkirim. Coba lagi, atau kirim pesanmu tanpa gambar.',
	},
};
export type EditorCopy = typeof id;

const en: EditorCopy = {
	toolbar: 'Text format',
	tools: { bold: 'Bold', italic: 'Italic', bullets: 'Bulleted list', numbers: 'Numbered list', image: 'Add an image' },
	image: 'Image',
	remove: 'Remove image',
	crop: {
		title: 'Crop the image',
		hint: 'Drag the image to place it, pinch or use the slider to zoom.',
		zoom: 'Zoom',
		shape: 'Shape',
		shapes: { original: 'Original', wide: 'Landscape 4:3', square: 'Square 1:1' },
		cancel: 'Cancel',
		done: 'Use image',
	},
	problems: {
		full: 'There is no room for images right now. You can still send your message without one.',
		limit: 'No more images can be sent today. You can still send your message without one.',
		unreadable: 'This image can’t be read. Use a JPG, PNG or WebP.',
		failed: 'Your image didn’t go through. Try again, or send your message without it.',
	},
};

export const editorCopy = { en, id };
