import type { Lang } from '../i18n';

type Word = Record<Lang, string>;

// Both lists hold 20 words, and the database stores a pseudonym as a number from 0 to 399. Changing the order renames old messages.
const animals: Word[] = [
	{ en: 'Cat', id: 'Kucing' },
	{ en: 'Owl', id: 'Burung Hantu' },
	{ en: 'Fox', id: 'Rubah' },
	{ en: 'Otter', id: 'Berang-berang' },
	{ en: 'Rabbit', id: 'Kelinci' },
	{ en: 'Turtle', id: 'Kura-kura' },
	{ en: 'Dolphin', id: 'Lumba-lumba' },
	{ en: 'Penguin', id: 'Penguin' },
	{ en: 'Koala', id: 'Koala' },
	{ en: 'Panda', id: 'Panda' },
	{ en: 'Hedgehog', id: 'Landak' },
	{ en: 'Deer', id: 'Rusa' },
	{ en: 'Sparrow', id: 'Burung Pipit' },
	{ en: 'Whale', id: 'Paus' },
	{ en: 'Firefly', id: 'Kunang-kunang' },
	{ en: 'Butterfly', id: 'Kupu-kupu' },
	{ en: 'Raccoon', id: 'Rakun' },
	{ en: 'Squirrel', id: 'Tupai' },
	{ en: 'Gecko', id: 'Tokek' },
	{ en: 'Heron', id: 'Bangau' },
];

const traits: Word[] = [
	{ en: 'Midnight', id: 'Tengah Malam' },
	{ en: 'Morning', id: 'Pagi Hari' },
	{ en: 'Rainy Day', id: 'Musim Hujan' },
	{ en: 'Quiet', id: 'Pendiam' },
	{ en: 'Curious', id: 'Penasaran' },
	{ en: 'Sleepy', id: 'Mengantuk' },
	{ en: 'Cheerful', id: 'Ceria' },
	{ en: 'Patient', id: 'Penyabar' },
	{ en: 'Wandering', id: 'Pengembara' },
	{ en: 'Seaside', id: 'Pesisir' },
	{ en: 'Mountain', id: 'Pegunungan' },
	{ en: 'Neon', id: 'Neon' },
	{ en: 'Paper', id: 'Kertas' },
	{ en: 'Velvet', id: 'Beludru' },
	{ en: 'Silver', id: 'Perak' },
	{ en: 'Lucky', id: 'Beruntung' },
	{ en: 'Friendly', id: 'Ramah' },
	{ en: 'Cosmic', id: 'Kosmik' },
	{ en: 'Coffee', id: 'Pencinta Kopi' },
	{ en: 'Polite', id: 'Sopan' },
];

export function aliasName(alias: number, lang: Lang) {
	const animal = animals[alias % animals.length][lang];
	const trait = traits[Math.floor(alias / animals.length)][lang];
	return lang === 'id' ? `${animal} ${trait}` : `${trait} ${animal}`;
}
