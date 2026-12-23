import type { ActivityYear } from '../data/activity';
import type { useTranslations } from '../i18n';

export type ActivityDay = { date: Date; week: number; weekday: number; count: number; level: number };
export type ActivityCopy = ReturnType<typeof useTranslations>['activity'];
// Written out on the server, because browsers disagree on how to shorten a month.
export type DateNames = Record<'weekdays' | 'weekdaysShort' | 'months' | 'monthsShort', string[]>;

const dayMs = 86_400_000;
// The fewest contributions a day needs for level 1, 2, 3 and 4.
const levelSteps = [1, 4, 7, 13];

export function toDays({ year, counts }: ActivityYear): ActivityDay[] {
	const newYear = new Date(Date.UTC(year, 0, 1));
	const monday = newYear.getTime() - ((newYear.getUTCDay() + 6) % 7) * dayMs;
	return counts.split(' ').map((text, index) => {
		const count = Number(text);
		return { date: new Date(monday + index * dayMs), week: Math.floor(index / 7), weekday: index % 7, count, level: levelSteps.filter((step) => count >= step).length };
	});
}

// The first and last week can hold days of the years around it.
export const daysOf = (activityYear: ActivityYear) => toDays(activityYear).filter(({ date }) => date.getUTCFullYear() === activityYear.year);

// Nothing when no two days in a row have contributions.
export function longestStreak(days: ActivityDay[]) {
	let best = { from: 0, to: 0 };
	let start = 0;
	days.forEach((day, index) => {
		if (!day.count) start = index + 1;
		else if (index - start > best.to - best.from) best = { from: start, to: index };
	});
	if (best.from === best.to) return;
	return { length: best.to - best.from + 1, from: days[best.from], to: days[best.to] };
}

export const busiestDay = (days: ActivityDay[]) => days.reduce((best, day) => (day.count > best.count ? day : best));
export const totalOf = (days: ActivityDay[]) => days.reduce((total, { count }) => total + count, 0);

// A view that opens early in a month names that month too, and the last week never names the next year.
export function monthStarts(days: ActivityDay[]) {
	const year = days[Math.floor(days.length / 2)].date.getUTCFullYear();
	return days.filter(({ date }, index) => date.getUTCFullYear() === year && (date.getUTCDate() === 1 || (index === 0 && date.getUTCDate() < 14)));
}

export function busiestBy(days: ActivityDay[], groupOf: (day: ActivityDay) => number) {
	const totals = new Map<number, number>();
	for (const day of days) totals.set(groupOf(day), (totals.get(groupOf(day)) ?? 0) + day.count);
	return [...totals].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
}

export function fillIn(template: string, values: Record<string, string | number>) {
	return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
}

export function countText(copy: ActivityCopy, count: number) {
	return fillIn(count === 0 ? copy.count.none : count === 1 ? copy.count.one : copy.count.many, { count });
}

const shortDate = (names: DateNames, { date }: ActivityDay) => `${date.getUTCDate()} ${names.monthsShort[date.getUTCMonth()]}`;
export const longDate = (copy: ActivityCopy, names: DateNames, day: ActivityDay) => fillIn(copy.day, { weekday: names.weekdays[day.weekday], date: shortDate(names, day) });

export function streakText(copy: ActivityCopy, names: DateNames, { length, from, to }: NonNullable<ReturnType<typeof longestStreak>>) {
	return { title: fillIn(copy.streak, { days: length }), range: fillIn(copy.range, { from: shortDate(names, from), to: shortDate(names, to) }) };
}
