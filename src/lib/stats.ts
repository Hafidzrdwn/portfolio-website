import type { useTranslations } from '../i18n';

export const spans = ['week', 'month', 'year'] as const;
export type Span = (typeof spans)[number];
export type StatsCopy = ReturnType<typeof useTranslations>['analytics'];
export type Entry = { name: string; total: number };
/** What the database function visit_stats answers. Dates are days in Surabaya, written as YYYY-MM-DD. */
export type VisitStats = {
	since: string | null;
	total: number;
	/** The period before, or nothing while the counting is younger than that. */
	before: number | null;
	allTime: number;
	series: { start: string; total: number }[];
	groups: Partial<Record<string, Entry[]>>;
	hours: [weekday: number, hour: number, total: number][];
};

const dayMs = 86_400_000;
const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / dayMs;

export function dateTexts(locale: string) {
	const format = (options: Intl.DateTimeFormatOptions) => {
		const formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
		return (date: string | number) => formatter.format(new Date(date));
	};
	const [clock, weekday] = [format({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), format({ weekday: 'long' })];
	return {
		day: format({ weekday: 'short', day: 'numeric', month: 'short' }),
		shortDay: format({ day: 'numeric', month: 'short' }),
		month: format({ month: 'long', year: 'numeric' }),
		shortMonth: format({ month: 'short' }),
		full: format({ day: 'numeric', month: 'long', year: 'numeric' }),
		hour: (hour: number) => clock(Date.UTC(2024, 0, 1, hour)),
		// 1 January 2024 was a Monday, and weeks start there.
		weekday: (index: number) => weekday(Date.UTC(2024, 0, 1 + index)),
	};
}

/** Adds up the hours by weekday or by hour of the day and gives the busiest one. */
export function busiest(hours: VisitStats['hours'], by: 'weekday' | 'hour') {
	const totals = new Map<number, number>();
	for (const [weekday, hour, total] of hours) {
		const key = by === 'weekday' ? weekday : hour;
		totals.set(key, (totals.get(key) ?? 0) + total);
	}
	return [...totals].sort((a, b) => b[1] - a[1])[0]?.[0];
}

/** Per day since the counting began, so a young site is not averaged over empty months. */
export function averagePerDay({ since, series, total }: VisitStats, today: string) {
	if (!since) return 0;
	const start = since > series[0].start ? since : series[0].start;
	return total / (daysBetween(start, today) + 1);
}

/** The largest names, with the rest folded into one last entry. */
export function topEntries(entries: Entry[], most: number): Entry[] {
	const named = entries.filter(({ name }) => name !== 'other');
	const top = named.slice(0, most);
	const rest = entries.reduce((sum, { total }) => sum + total, 0) - top.reduce((sum, { total }) => sum + total, 0);
	return rest ? [...top, { name: 'other', total: rest }] : top;
}
