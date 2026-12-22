import { links } from '../data/links';
import { playground, playgroundApps, type PlaygroundSlug } from '../data/playground';
import { languages, useTranslations, type Lang } from '../i18n';
import { labAppTexts } from '../i18n/lab-apps';
import { fill, type LabApp } from './lab';

// Every project in one language, newest first, ready to hand to the lab islands.
export function labApps(lang: Lang): LabApp[] {
	const { made: madeText } = useTranslations(lang).lab.detail;
	const longMonth = new Intl.DateTimeFormat(languages[lang].locale, { month: 'long', year: 'numeric' });
	return (Object.keys(playgroundApps) as PlaygroundSlug[])
		.sort((a, b) => playgroundApps[b].made.localeCompare(playgroundApps[a].made))
		.map((slug) => {
			const { made, weeks, ...app } = playgroundApps[slug];
			return {
				...app,
				...labAppTexts[lang][slug],
				slug,
				categoryLabel: playground.categories.find(({ key }) => key === app.category)!.label,
				year: made.slice(0, 4),
				made: fill(weeks === 1 ? madeText.one : madeText.many, { month: longMonth.format(new Date(`${made}-01T00:00:00`)), weeks }),
				code: `${links.github}/${slug}`,
			};
		});
}
