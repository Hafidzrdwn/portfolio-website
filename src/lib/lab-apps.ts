import { links } from '../data/links';
import { playground, playgroundApps, type PlaygroundSlug } from '../data/playground';
import { languages, type Lang } from '../i18n';
import { labAppTexts } from '../i18n/lab-apps';
import type { LabApp } from './lab';

// Every project in one language, newest first, ready to hand to the lab islands.
export function labApps(lang: Lang): LabApp[] {
	const longMonth = new Intl.DateTimeFormat(languages[lang].locale, { month: 'long', year: 'numeric' });
	return (Object.keys(playgroundApps) as PlaygroundSlug[])
		.sort((a, b) => playgroundApps[b].made.localeCompare(playgroundApps[a].made))
		.map((slug) => {
			const { made, repo = slug, ...app } = playgroundApps[slug];
			return {
				...app,
				...labAppTexts[lang][slug],
				slug,
				categoryLabel: playground.groups.find(({ key }) => key === app.category)!.label,
				year: made.slice(0, 4),
				made: longMonth.format(new Date(`${made}T00:00:00`)),
				code: `${links.github}/${repo}`,
			};
		});
}
