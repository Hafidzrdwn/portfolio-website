import type { ShownMessage } from './messages';

// Made-up messages to look at the wall with, only on the dev server: /messages?demo.
const texts: Pick<ShownMessage, 'kind' | 'body' | 'reply'>[] = [
	{ kind: 'hello', body: 'Contoh sapaan pendek.', reply: 'Contoh balasan pendek.' },
	{ kind: 'idea', body: 'Contoh saran yang agak panjang, supaya kelihatan bagaimana kartunya kalau isinya lebih dari dua baris dan perlu turun ke baris berikutnya.', reply: 'Contoh balasan yang juga lebih dari satu baris, untuk melihat jaraknya dengan pesan di atasnya.' },
	{ kind: 'critique', body: 'Contoh kritik tanpa balasan.', reply: null },
	{ kind: 'advice', body: 'Contoh nasihat.\n\nDengan paragraf kedua.', reply: null },
	{ kind: 'message', body: `Contoh pesan sepanjang batas maksimal. ${'Kalimat ini diulang untuk mengisi ruang. '.repeat(11)}`, reply: 'Contoh balasan.' },
	{ kind: 'hello', body: `Contoh kata tanpa spasi ${'a'.repeat(70)}`, reply: null },
];

export const sampleMessages: ShownMessage[] = Array.from({ length: 15 }, (_, index) => ({
	id: `sample-${index}`,
	day: '2026-12-24',
	alias: (index * 87) % 400,
	hearts: (index * 5) % 13,
	...texts[index % texts.length],
}));
