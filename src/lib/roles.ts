import type { Role, Tone } from '../data/experience';
import { formatMonth, useTranslations, type Lang } from '../i18n';

export const monthIndex = (month: string) => {
	const [year, monthOfYear] = month.split('-').map(Number);
	return year * 12 + monthOfYear - 1;
};

// Ongoing roles count up to the month the site was built.
export const buildDate = new Date();
export const buildMonth = buildDate.toISOString().slice(0, 7);

export const roleTone = ({ kind, to }: Role): Tone => (to ? kind : 'now');

export function roleDuration({ from, to }: Role, lang: Lang) {
	const { duration } = useTranslations(lang).experience;
	const months = monthIndex(to ?? buildMonth) - monthIndex(from) + 1;
	const years = Math.floor(months / 12);
	const rest = months % 12;
	return [years && duration.years.replace('{n}', String(years)), rest && duration.months.replace('{n}', String(rest))].filter(Boolean).join(' ');
}

export function rolePeriod({ from, to }: Pick<Role, 'from' | 'to'>, lang: Lang) {
	return `${formatMonth(from, lang)} – ${to ? formatMonth(to, lang) : useTranslations(lang).experience.present}`;
}

export function roleYears({ from, to }: Pick<Role, 'from' | 'to'>, lang: Lang) {
	const [start, end] = [from.slice(0, 4), to?.slice(0, 4)];
	if (!end) return `${start}–${useTranslations(lang).experience.present}`;
	return start === end ? start : `${start}–${end.slice(2)}`;
}
