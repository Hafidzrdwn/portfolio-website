import type { Entry, Span, VisitStats } from './stats';

// Made-up numbers to look at the page with, only on the dev server: /analytics?demo.
const today = new Date().toISOString().slice(0, 10);
const dayAgo = (days: number) => new Date(Date.parse(today) - days * 86_400_000);
const wave = (seed: number) => Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
const share = (total: number, parts: Record<string, number>): Entry[] => Object.entries(parts).map(([name, part]) => ({ name, total: Math.round(total * part) }));

export function sampleStats(span: Span): VisitStats {
	const count = { week: 7, month: 30, year: 12 }[span];
	const series = Array.from({ length: count }, (_, index) => {
		const back = count - 1 - index;
		const start = span === 'year' ? new Date(Date.UTC(dayAgo(0).getUTCFullYear(), dayAgo(0).getUTCMonth() - back, 1)) : dayAgo(back);
		const total = span === 'year' ? Math.round((index + 2) * 38 * (0.7 + wave(index + 1) * 0.6)) : Math.round(4 + wave(back + 3) * 26);
		return { start: start.toISOString().slice(0, 10), total };
	});
	const total = series.reduce((sum, bar) => sum + bar.total, 0);
	return {
		since: dayAgo(400).toISOString().slice(0, 10),
		total,
		before: Math.round(total * 0.82),
		allTime: 4218,
		series,
		groups: {
			source: share(total, { linkedin: 0.34, direct: 0.27, google: 0.18, github: 0.11, whatsapp: 0.05, instagram: 0.03, other: 0.02 }),
			country: share(total, { ID: 0.71, SG: 0.09, US: 0.07, MY: 0.05, AU: 0.03, JP: 0.02, NL: 0.02, GB: 0.01 }),
			page: share(total, { home: 0.98, playground: 0.41, analytics: 0.12, messages: 0.09 }),
			device: share(total, { desktop: 0.58, phone: 0.39, tablet: 0.03 }),
			browser: share(total, { chrome: 0.64, safari: 0.15, firefox: 0.09, edge: 0.07, samsung: 0.04, opera: 0.01 }),
			lang: share(total, { en: 0.61, id: 0.52 }),
			action: share(total, { cv: 0.08, project: 0.33 }),
		},
		hours: Array.from({ length: 168 }, (_, slot): [number, number, number] => {
			const [weekday, hour] = [Math.floor(slot / 24), slot % 24];
			const busy = Math.max(0, Math.sin(((hour - 6) / 18) * Math.PI)) * (weekday > 4 ? 0.5 : 1);
			return [weekday, hour, Math.round(busy * wave(slot + 1) * 12)];
		}).filter(([, , visits]) => visits),
	};
}
