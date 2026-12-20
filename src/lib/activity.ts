import { activity } from '../data/activity';
import { languages, useTranslations, type Lang } from '../i18n';

export type ActivityDay = { date: Date; week: number; weekday: number; level: number };

const dayMs = 86_400_000;

export function toDays(firstDay: string, levels: string): ActivityDay[] {
	const start = Date.parse(`${firstDay}T00:00:00Z`);
	return [...levels].map((level, index) => ({
		date: new Date(start + index * dayMs),
		week: Math.floor(index / 7),
		weekday: index % 7,
		level: Number(level),
	}));
}

export function findDay(days: ActivityDay[], isoDate: string) {
	const time = Date.parse(`${isoDate}T00:00:00Z`);
	return days.find((day) => day.date.getTime() === time)!;
}

export function longestStreak(days: ActivityDay[]) {
	let best = { from: 0, to: -1 };
	let start = 0;
	days.forEach((day, index) => {
		if (!day.level) start = index + 1;
		else if (index - start > best.to - best.from) best = { from: start, to: index };
	});
	return { length: best.to - best.from + 1, from: days[best.from], to: days[best.to] };
}

export function busiestBy(days: ActivityDay[], groupOf: (day: ActivityDay) => number) {
	const totals = new Map<number, number>();
	for (const day of days) totals.set(groupOf(day), (totals.get(groupOf(day)) ?? 0) + day.level);
	return [...totals].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
}

export function monthStarts(days: ActivityDay[], year: number) {
	return days.filter((day) => day.date.getUTCFullYear() === year && day.date.getUTCDate() === 1);
}

export function formatDay(date: Date, lang: Lang, options: Intl.DateTimeFormatOptions) {
	return new Intl.DateTimeFormat(languages[lang].locale, { ...options, timeZone: 'UTC' }).format(date);
}

// The skyline's annotations and its accessible summary, shared by the full-year and the quarter view.
export function skylineCopy(days: ActivityDay[], lang: Lang) {
	const t = useTranslations(lang).activity;
	const streak = longestStreak(days);
	const peakDay = findDay(days, activity.peak.date);
	const title = t.streak.replace('{days}', String(streak.length));
	const range = t.range
		.replace('{from}', formatDay(streak.from.date, lang, { day: 'numeric', month: 'short' }))
		.replace('{to}', formatDay(streak.to.date, lang, { day: 'numeric', month: 'short' }));
	const peakDate = formatDay(peakDay.date, lang, { weekday: 'long', day: 'numeric', month: 'short' });
	const peakCount = t.peakCount.replace('{count}', String(activity.peak.count));
	const chart = `${t.chartLabel.replace('{year}', String(activity.year)).replace('{total}', String(activity.total))} ${title}, ${range}. ${peakDate}, ${peakCount}.`;
	return { streak, peakDay, streakTitle: title, streakRange: range, peakDate, peakCount, chartLabel: chart };
}
