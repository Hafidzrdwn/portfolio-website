import type { PlaceKey } from './places';

export type Tone = 'now' | 'intern' | 'partTime' | 'contract';
export type Kind = Exclude<Tone, 'now'>;
export type Mode = 'remote' | 'onsite' | 'hybrid';
export type RoleKey = 'intern' | 'fullstack' | 'fullstackPartTime' | 'mentorLks' | 'instructor' | 'backend' | 'webdev';
export type RoleId =
	| 'inosoftIntern'
	| 'inosoftPartTime'
	| 'inosoftFullstack'
	| 'smkMentor'
	| 'smkInstructor'
	| 'gmpFullstack'
	| 'flyhighBackend'
	| 'upnWebdev'
	| 'cesgsFullstack';

export interface Role {
	id: RoleId;
	role: RoleKey;
	// The job title as the CV writes it, kept in English in both languages.
	title: string;
	kind: Kind;
	mode: Mode;
	tools: string[];
	from: string;
	to?: string;
	labelOutside?: 'start' | 'end';
}

export const toneSwatch: Record<Tone, string> = {
	now: 'bg-success',
	intern: 'bg-ink-strong',
	partTime: 'bg-muted',
	contract: 'bg-bg inset-ring-[1.5px] inset-ring-ink',
};

export const timelineStart = '2021-10';

export const education: { id: 'smk' | 'upn'; from: string; to?: string }[] = [
	{ id: 'smk', from: '2020-07', to: '2023-06' },
	{ id: 'upn', from: '2023-08' },
];

// Newest first, places and roles alike. Months are inclusive, `to` left out means ongoing.
// Placeholder until the user fills them in: the tools of inosoftIntern and smkMentor, which the CV does not list.
export const experience: { place: PlaceKey; roles: Role[] }[] = [
	{
		place: 'cesgs',
		roles: [{ id: 'cesgsFullstack', role: 'fullstack', title: 'Full-Stack Developer', kind: 'intern', mode: 'remote', tools: ['React', 'Node.js', 'MongoDB', 'Playwright', 'GA4'], from: '2026-04' }],
	},
	{
		place: 'upn',
		roles: [
			{
				id: 'upnWebdev',
				role: 'webdev',
				title: 'Web Developer, Pre-University Program',
				kind: 'partTime',
				mode: 'hybrid',
				tools: ['CodeIgniter', 'MySQL', 'Bootstrap'],
				from: '2025-12',
				to: '2026-02',
				labelOutside: 'start',
			},
		],
	},
	{
		place: 'inosoft',
		roles: [
			{
				id: 'inosoftFullstack',
				role: 'fullstack',
				title: 'Full-Stack Web Developer',
				kind: 'intern',
				mode: 'remote',
				tools: ['Laravel 12', 'Vue 3', 'CodeIgniter', 'PostgreSQL', 'Firebase'],
				from: '2025-08',
				to: '2026-01',
			},
			{
				id: 'inosoftPartTime',
				role: 'fullstackPartTime',
				title: 'Full-Stack Web Developer',
				kind: 'partTime',
				mode: 'remote',
				tools: ['CodeIgniter 3', 'JavaScript', 'Excel export'],
				from: '2022-04',
				to: '2023-09',
			},
			{ id: 'inosoftIntern', role: 'intern', title: 'Web Developer Intern', kind: 'intern', mode: 'onsite', tools: ['CodeIgniter 3', 'MongoDB', 'Bootstrap', 'JavaScript', 'jQuery'], from: '2021-10', to: '2022-04' },
		],
	},
	{
		place: 'flyhigh',
		roles: [{ id: 'flyhighBackend', role: 'backend', title: 'Back-End Web Developer', kind: 'intern', mode: 'hybrid', tools: ['Laravel', 'Node.js', 'REST API'], from: '2025-08', to: '2025-12' }],
	},
	{
		place: 'smk1',
		roles: [
			{
				id: 'smkInstructor',
				role: 'instructor',
				title: 'Web Programming Instructor',
				kind: 'contract',
				mode: 'onsite',
				tools: ['HTML', 'CSS', 'PHP', 'MySQL'],
				from: '2024-10',
				to: '2024-11',
				labelOutside: 'end',
			},
			{ id: 'smkMentor', role: 'mentorLks', title: 'Student Mentor LKS (Web Technology)', kind: 'contract', mode: 'hybrid', tools: ['Laravel', 'Vue.js'], from: '2023-11', to: '2024-04' },
		],
	},
	{
		place: 'gmp',
		roles: [
			{ id: 'gmpFullstack', role: 'fullstack', title: 'Full-Stack Web Developer', kind: 'contract', mode: 'remote', tools: ['Laravel', 'Spatie', 'Chart.js', 'Yajra DataTables'], from: '2024-02', to: '2024-10' },
		],
	},
];
