import type { Role } from '../data/experience';
import { formatMonth, useTranslations, type Lang } from '../i18n';

export const monthIndex = (month: string) => {
	const [year, monthOfYear] = month.split('-').map(Number);
	return year * 12 + monthOfYear - 1;
};

// Ongoing roles count up to the month the site was built.
const buildMonth = new Date().toISOString().slice(0, 7);

export function roleDuration({ from, to }: Role, lang: Lang) {
	const { duration } = useTranslations(lang).experience;
	const months = monthIndex(to ?? buildMonth) - monthIndex(from) + 1;
	const years = Math.floor(months / 12);
	const rest = months % 12;
	return [years && duration.years.replace('{n}', String(years)), rest && duration.months.replace('{n}', String(rest))].filter(Boolean).join(' ');
}

export function rolePeriod({ from, to }: Role, lang: Lang) {
	return `${formatMonth(from, lang)} – ${to ? formatMonth(to, lang) : useTranslations(lang).experience.tones.now}`;
}
