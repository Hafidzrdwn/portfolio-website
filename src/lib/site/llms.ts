import { experience } from '@/data/experience';
import { cvUrl, firstVersionUrl, links } from '@/data/links';
import { places } from '@/data/places';
import { projects } from '@/data/projects';
import { stack } from '@/data/stack';
import { formatMonth, useTranslations } from '@/i18n';
import { pageUrls } from './pages';

const section = (title: string, lines: string[]) => `## ${title}\n\n${lines.join('\n')}`;

/** The whole portfolio as one Markdown text for AI assistants, in the llms.txt format, written from the data the pages use. */
export function llmsText(site: URL) {
	const t = useTranslations('en');
	const month = (value?: string) => (value ? formatMonth(value, 'en') : 'now');
	const [education] = t.about.facts;

	const roles = experience.flatMap(({ place, roles }) =>
		roles.map(({ id, title, kind, mode, tools, from, to }) => {
			const { value, label } = t.experience.highlights[id as keyof typeof t.experience.highlights] ?? {};
			const about = [`${t.experience.tones[kind]}, ${t.experience.modes[mode].toLowerCase()}.`, t.experience.details[id], value && `Result: ${value} ${label}.`, `Tools: ${tools.join(', ')}.`];
			return `- **${title}, ${places[place].fullName}** (${month(from)} to ${month(to)}): ${about.filter(Boolean).join(' ')}`;
		}),
	);
	const work = projects.map(({ key, name, role, stack, live, code }) => {
		const { summary, problem, built, result } = t.projects.items[key];
		const url = live ?? code;
		return `- ${url ? `[${name}](${url})` : `**${name}** (private)`}: ${summary}. Problem: ${problem} Built: ${built} Result: ${result} Role: ${role}. Stack: ${stack.join(', ')}.`;
	});

	return `${[
		`# Hafidz Ridwan Cahya (hafidzrdwn)\n\n> ${t.meta.description}\n\n${[...t.about.paragraphs, ...t.hero.lead].join(' ')}`,
		section('Facts', [
			'- Role: Full-stack web developer',
			'- Location: Surabaya, Indonesia',
			`- ${education.label}: ${education.value}, ${education.sub.replace('\n', ', ')}`,
			...stack.map(({ category, tools }) => `- ${t.stack.categories[category]}: ${tools.map(({ name }) => name).join(', ')}`),
		]),
		section('Experience', roles),
		section('Projects', work),
		section(t.about.events.title, t.about.events.items.map(({ title, meta, description }) => `- **${title}** (${meta}): ${description}`)),
		section('Pages', [
			`- [Home](${pageUrls('').en}): stack, experience, projects, GitHub activity and contact`,
			`- [Home in Indonesian](${pageUrls('').id}): the same content in Indonesian`,
			`- [Playground](${pageUrls('playground').en}): ${t.lab.description}`,
			`- [Resources](${pageUrls('resources').en}): ${t.resources.meta.description}`,
			`- [CV](${new URL(cvUrl, site)}): PDF`,
		]),
		section('Contact', [`- Email: ${links.email.replace('mailto:', '')}`, `- [LinkedIn](${links.linkedin})`, `- [GitHub](${links.github})`]),
		section('Optional', [
			`- [Analytics](${pageUrls('analytics').en}): ${t.analytics.meta.description}`,
			`- [Messages](${pageUrls('messages').en}): ${t.messages.meta.description}`,
			`- [Version 1](${firstVersionUrl}): the previous version of this site`,
		]),
	].join('\n\n')}\n`;
}
