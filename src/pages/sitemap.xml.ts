import type { APIRoute } from 'astro';
import { alternates, pages, pageUrls } from '@/lib/site/pages';

const entries = pages.flatMap((page) => {
	const links = alternates(page).map(({ lang, href }) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`);
	return Object.values(pageUrls(page)).map((url) => `<url><loc>${url}</loc>${links.join('')}</url>`);
});

export const GET: APIRoute = () =>
	new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml' } },
	);
