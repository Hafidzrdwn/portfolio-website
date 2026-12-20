import type { PlaceKey } from './places';

export type Tone = 'now' | 'intern' | 'partTime' | 'contract';
export type RoleKey = 'intern' | 'fullstack' | 'fullstackPartTime' | 'mentorLks' | 'instructor' | 'backend' | 'webdev';

interface Role {
	role: RoleKey;
	tone: Tone;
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

export const experience: { place: PlaceKey; roles: Role[] }[] = [
	{
		place: 'inosoft',
		roles: [
			{ role: 'intern', tone: 'intern', from: '2021-10', to: '2022-04' },
			{ role: 'fullstackPartTime', tone: 'partTime', from: '2022-05', to: '2023-09' },
			{ role: 'fullstack', tone: 'intern', from: '2025-08', to: '2026-01' },
		],
	},
	{
		place: 'smk1',
		roles: [
			{ role: 'mentorLks', tone: 'partTime', from: '2023-11', to: '2024-04' },
			{ role: 'instructor', tone: 'contract', from: '2024-10', to: '2024-11', labelOutside: 'end' },
		],
	},
	{ place: 'gmp', roles: [{ role: 'fullstack', tone: 'contract', from: '2024-02', to: '2024-10' }] },
	{ place: 'flyhigh', roles: [{ role: 'backend', tone: 'intern', from: '2025-08', to: '2025-12' }] },
	{ place: 'upn', roles: [{ role: 'webdev', tone: 'partTime', from: '2025-12', to: '2026-02', labelOutside: 'start' }] },
	{ place: 'cesgs', roles: [{ role: 'fullstack', tone: 'now', from: '2026-04' }] },
];
