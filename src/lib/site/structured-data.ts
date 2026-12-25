import { links } from '@/data/links';
import { places } from '@/data/places';
import { stack } from '@/data/stack';
import { useTranslations, type Lang } from '@/i18n';
import { pageUrls, type Page } from './pages';

const name = 'Hafidz Ridwan Cahya';

/** Tells search engines who the site is about and how its pages hang together. */
export function structuredData(page: Page, lang: Lang, site: URL) {
	const { meta, lab, analytics, messages, resources, community } = useTranslations(lang);
	const home = pageUrls('')[lang];
	const url = pageUrls(page)[lang];
	const [personId, siteId] = [`${site.origin}/#person`, `${site.origin}/#website`];
	const inSite = { url, inLanguage: lang, isPartOf: { '@id': siteId }, about: { '@id': personId } };

	const person = {
		'@type': 'Person',
		'@id': personId,
		name,
		alternateName: 'hafidzrdwn',
		url: site.origin,
		image: `${site.origin}/hafidz-ridwan-cahya.jpg`,
		description: meta.description,
		jobTitle: 'Full-stack Web Developer',
		address: { '@type': 'PostalAddress', addressLocality: 'Surabaya', addressCountry: 'ID' },
		affiliation: { '@type': 'CollegeOrUniversity', name: 'UPN "Veteran" Jawa Timur' },
		alumniOf: { '@type': 'HighSchool', name: places.smk1.fullName },
		knowsAbout: stack.flatMap(({ tools }) => tools.slice(0, 4).map((tool) => tool.name)),
		sameAs: [links.github, links.linkedin, links.instagram],
	};
	const website = { '@type': 'WebSite', '@id': siteId, name, alternateName: 'hafidzrdwn', url: `${site.origin}/`, inLanguage: ['en', 'id'], publisher: { '@id': personId } };
	const inner = {
		playground: { '@type': 'CollectionPage', label: 'Playground', name: lab.title, description: lab.description },
		analytics: { '@type': 'WebPage', label: community.pages.analytics, name: analytics.meta.title, description: analytics.meta.description },
		messages: { '@type': 'WebPage', label: community.pages.messages, name: messages.meta.title, description: messages.meta.description },
		resources: { '@type': 'CollectionPage', label: community.pages.resources, name: resources.meta.title, description: resources.meta.description },
	};
	const { label, ...about } = page === '' ? { label: '' } : inner[page];
	const shown =
		page === ''
			? [{ '@type': 'ProfilePage', name: meta.title, mainEntity: { '@id': personId }, ...inSite }]
			: [
					{ ...about, ...inSite },
					{
						'@type': 'BreadcrumbList',
						itemListElement: [
							{ '@type': 'ListItem', position: 1, name, item: home },
							{ '@type': 'ListItem', position: 2, name: label, item: url },
						],
					},
				];
	return { '@context': 'https://schema.org', '@graph': [person, website, ...shown] };
}
