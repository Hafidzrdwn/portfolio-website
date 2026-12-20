import type { ImageMetadata } from 'astro';
import homelux from '../assets/projects/homelux.webp';
import lunarStore from '../assets/projects/lunar-store.webp';
import nextchamp from '../assets/projects/nextchamp.webp';
import regarMart from '../assets/projects/regar-mart.webp';
import sintesis from '../assets/projects/sintesis.webp';
import wilaku from '../assets/projects/wilaku.webp';

export type ProjectKey = 'sintesis' | 'lunarStore' | 'homelux' | 'nextchamp' | 'regarMart' | 'wilaku';
export type ProjectCategory = 'web' | 'mobile';

interface Project {
	key: ProjectKey;
	name: string;
	role: string;
	category: ProjectCategory;
	image: ImageMetadata;
	// The first three show in the collapsed row.
	stack: string[];
	live?: string;
	code?: string;
}

// Projects without links are private. Content past SINTESIS is drafted from v1, see contexts.
export const projects: Project[] = [
	{
		key: 'sintesis',
		name: 'SINTESIS',
		role: 'Full-stack developer',
		category: 'web',
		image: sintesis,
		stack: ['Laravel', 'Inertia', 'Vue 3', 'Tailwind', 'MySQL'],
		code: 'https://github.com/Hafidzrdwn/sintesis',
	},
	{
		key: 'lunarStore',
		name: 'LunarStore',
		role: 'Full-stack developer',
		category: 'web',
		image: lunarStore,
		stack: ['Laravel', 'Livewire', 'Midtrans', 'Tailwind', 'MySQL'],
		code: 'https://github.com/Hafidzrdwn/lunar_store_laravel',
	},
	{
		key: 'homelux',
		name: 'HomeLux',
		role: 'Full-stack developer',
		category: 'web',
		image: homelux,
		stack: ['Laravel', 'Vue 3', 'MySQL'],
	},
	{
		key: 'nextchamp',
		name: 'NextChamp',
		role: 'Mobile developer',
		category: 'mobile',
		image: nextchamp,
		stack: ['Flutter', 'Strapi', 'Gemini', 'MySQL'],
		code: 'https://github.com/yasmnask/nextchamp',
	},
	{
		key: 'regarMart',
		name: 'Regar Mart',
		role: 'Front-end & back-end',
		category: 'web',
		image: regarMart,
		stack: ['Vue 3', 'Express', 'Prisma', 'Tailwind', 'Node.js'],
	},
	{
		key: 'wilaku',
		name: 'Wilaku',
		role: 'Front-end developer',
		category: 'web',
		image: wilaku,
		stack: ['Vue 3', 'Tailwind', 'Flowbite'],
		live: 'https://wilaku.vercel.app',
	},
];
