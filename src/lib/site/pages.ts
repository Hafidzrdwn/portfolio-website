import { getAbsoluteLocaleUrl } from 'astro:i18n';

/** Every page search engines may list, as its path without the language. */
export const pages = ['', 'playground', 'analytics', 'messages'] as const;
export type Page = (typeof pages)[number];

export const pageUrls = (page: Page) => ({ en: getAbsoluteLocaleUrl('en', page), id: getAbsoluteLocaleUrl('id', page) });

export const alternates = (page: Page) => {
	const urls = pageUrls(page);
	return [...Object.entries(urls).map(([lang, href]) => ({ lang, href })), { lang: 'x-default', href: urls.en }];
};
