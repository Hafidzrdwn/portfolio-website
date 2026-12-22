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
	tone: Tone;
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

// Months are inclusive, `to` left out means ongoing.
export const timelineRange = { from: '2021-10', to: '2026-12' };

// Placeholder until the user fills them in: every `mode`, and the tools of inosoftIntern and smkMentor, which the CV does not list.
export const experience: { place: PlaceKey; roles: Role[] }[] = [
	{
		place: 'inosoft',
		roles: [
			{ id: 'inosoftIntern', role: 'intern', title: 'Web Developer Intern', tone: 'intern', kind: 'intern', mode: 'onsite', tools: ['CodeIgniter', 'jQuery', 'MySQL'], from: '2021-10', to: '2022-04' },
			{
				id: 'inosoftPartTime',
				role: 'fullstackPartTime',
				title: 'Full-Stack Web Developer',
				tone: 'partTime',
				kind: 'partTime',
				mode: 'hybrid',
				tools: ['CodeIgniter 3', 'JavaScript', 'Excel export'],
				from: '2022-05',
				to: '2023-09',
			},
			{
				id: 'inosoftFullstack',
				role: 'fullstack',
				title: 'Full-Stack Web Developer',
				tone: 'intern',
				kind: 'intern',
				mode: 'remote',
				tools: ['Laravel 12', 'Vue 3', 'CodeIgniter', 'PostgreSQL', 'Firebase'],
				from: '2025-08',
				to: '2026-01',
			},
		],
	},
	{
		place: 'smk1',
		roles: [
			{ id: 'smkMentor', role: 'mentorLks', title: 'Student Mentor LKS (Web Technology)', tone: 'partTime', kind: 'contract', mode: 'onsite', tools: ['Laravel', 'PHP', 'MySQL'], from: '2023-11', to: '2024-04' },
			{
				id: 'smkInstructor',
				role: 'instructor',
				title: 'Instructor Web Programming',
				tone: 'contract',
				kind: 'contract',
				mode: 'onsite',
				tools: ['HTML', 'CSS', 'PHP', 'MySQL'],
				from: '2024-10',
				to: '2024-11',
				labelOutside: 'end',
			},
		],
	},
	{
		place: 'gmp',
		roles: [
			{ id: 'gmpFullstack', role: 'fullstack', title: 'Full-Stack Web Developer', tone: 'contract', kind: 'contract', mode: 'onsite', tools: ['Laravel', 'Spatie', 'Chart.js', 'Yajra DataTables'], from: '2024-02', to: '2024-10' },
		],
	},
	{
		place: 'flyhigh',
		roles: [{ id: 'flyhighBackend', role: 'backend', title: 'Back-End Web Developer', tone: 'intern', kind: 'intern', mode: 'remote', tools: ['Laravel', 'Node.js', 'REST API'], from: '2025-08', to: '2025-12' }],
	},
	{
		place: 'upn',
		roles: [
			{
				id: 'upnWebdev',
				role: 'webdev',
				title: 'Web Developer, Pre-University Program',
				tone: 'partTime',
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
		place: 'cesgs',
		roles: [{ id: 'cesgsFullstack', role: 'fullstack', title: 'Full-Stack Developer', tone: 'now', kind: 'intern', mode: 'onsite', tools: ['React', 'Node.js', 'MongoDB', 'Playwright', 'GA4'], from: '2026-04' }],
	},
];
