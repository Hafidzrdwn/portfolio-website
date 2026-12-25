import type { ListedResource } from '../src/lib/resources/resources';
import { askDatabase, type DatabaseEnv } from '../src/lib/supabase-edge';

type Context = { request: Request; env: DatabaseEnv & { ASSETS: { fetch(address: URL): Promise<Response> } }; waitUntil(work: Promise<unknown>): void };

const hour = 3600;

// The build lists the pages, the resources in the database join them here.
export async function onRequestGet({ request, env, ...context }: Context) {
	const url = new URL('/sitemap.xml', request.url);
	const cache = await caches.open('sitemap');
	const kept = await cache.match(url);
	if (kept) return kept;

	const page = await env.ASSETS.fetch(url);
	const resources = await askDatabase<ListedResource[]>(env, 'shown_resources', { lang: 'en' });
	const listed = (resources ?? []).flatMap(({ slug, updatedAt }) => {
		const urls = { en: `${url.origin}/resources/${slug}/`, id: `${url.origin}/id/resources/${slug}/` };
		const links = Object.entries({ ...urls, 'x-default': urls.en }).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`);
		return Object.values(urls).map((address) => `<url><loc>${address}</loc><lastmod>${updatedAt}</lastmod>${links.join('')}</url>`);
	});
	const response = new Response((await page.text()).replace('</urlset>', `${listed.join('')}</urlset>`), {
		headers: { 'Content-Type': 'application/xml', 'Cache-Control': `public, max-age=${resources ? hour : 60}`, 'X-Content-Type-Options': 'nosniff' },
	});
	context.waitUntil(cache.put(url, response.clone()));
	return response;
}
