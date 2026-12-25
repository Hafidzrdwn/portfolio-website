import { getAbsoluteLocaleUrl } from 'astro:i18n';

/** Every page search engines may list, as its path without the language. */
export const pages = ['', 'playground', 'analytics', 'messages', 'resources'] as const;
export type Page = (typeof pages)[number];
/** The empty page a server function fills with one resource, see lib/resources/note-page.ts. */
export const notePath = 'resources/note';

export const pageUrls = (page: Page | typeof notePath) => ({ en: getAbsoluteLocaleUrl('en', page), id: getAbsoluteLocaleUrl('id', page) });

export const alternates = (page: Page | typeof notePath) => {
	const urls = pageUrls(page);
	return [...Object.entries(urls).map(([lang, href]) => ({ lang, href })), { lang: 'x-default', href: urls.en }];
};
