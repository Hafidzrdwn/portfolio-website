import { noteLabels } from '../../data/note-labels';
import { askDatabase, type DatabaseEnv } from '../supabase-edge';
import { datesHtml, escapeHtml, noteHtml, tagsHtml } from './note-html';
import type { SharedResource } from './resources';
import { slugShape } from './slug';

type Lang = keyof typeof noteLabels;
type Env = DatabaseEnv & { ASSETS: { fetch(address: URL): Promise<Response> } };
type Context = { request: Request; env: Env; params: { slug: string }; waitUntil(work: Promise<unknown>): void };

const freshMs = 60_000;
const day = 86_400;

/** Asks the database once a minute for each address. When it cannot answer, the last known text stays online for a day. */
async function resourceOf({ env, waitUntil }: Pick<Context, 'env' | 'waitUntil'>, address: string, slug: string, lang: Lang) {
	const cache = await caches.open('resources');
	const kept = await cache.match(address);
	if (kept && Date.now() - Number(kept.headers.get('X-Kept-At')) < freshMs) return kept.json() as Promise<SharedResource | null>;
	const resource = await askDatabase<SharedResource | null>(env, 'shared_resource', { slug, lang });
	if (resource === undefined) return kept?.json() as Promise<SharedResource | null> | undefined;
	waitUntil(cache.put(address, Response.json(resource, { headers: { 'Cache-Control': `public, max-age=${day}`, 'X-Kept-At': String(Date.now()) } })));
	return resource;
}

/** Tells search engines what the page is, in the words of schema.org. */
const dataOf = ({ title, summary, tags, sharedAt, updatedAt }: SharedResource, url: string, lang: Lang) => {
	const { origin } = new URL(url);
	const author = { '@type': 'Person', '@id': `${origin}/#person`, name: 'Hafidz Ridwan Cahya', url: origin };
	return { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: summary, keywords: tags, inLanguage: lang, datePublished: sharedAt, dateModified: updatedAt, url, mainEntityOfPage: url, image: `${origin}/og.jpg`, author, publisher: author };
};

/** The status tells search engines that the resource still exists. */
function away(page: Response) {
	const headers = new Headers(page.headers);
	headers.delete('ETag');
	headers.set('Cache-Control', 'no-store');
	headers.set('Retry-After', '60');
	return new Response(page.body, { status: 503, headers });
}

/** Fills the empty page the build made at /resources/note/ with one resource. */
export const notePage = (lang: Lang) => async (context: Context) => {
	const { request, env, params } = context;
	const url = new URL(request.url);
	const list = lang === 'en' ? '/resources/' : '/id/resources/';
	const path = `${list}${params.slug}/`;
	const missing = () => env.ASSETS.fetch(new URL('/missing', url));
	if (!slugShape.test(params.slug)) return missing();
	if (url.pathname !== path) return Response.redirect(`${url.origin}${path}${url.search}`, 301);

	// Without the query, or every made-up one would ask the database again.
	const resource = await resourceOf({ env, waitUntil: (work) => context.waitUntil(work) }, url.origin + path, params.slug, lang);
	if (resource === null) return missing();
	if (!resource) return away(await env.ASSETS.fetch(new URL('/away/', url)));

	const labels = noteLabels[lang];
	const page = await env.ASSETS.fetch(new URL(`${list}note/`, url));
	const html = await page.text();
	const address = html.match(/<link rel="canonical" href="([^"]+)"/)![1].replace('/note/', `/${params.slug}/`);
	const parts: Record<string, string> = {
		title: escapeHtml(resource.title),
		summary: escapeHtml(resource.summary),
		robots: resource.listed ? 'max-image-preview:large' : 'noindex',
		data: JSON.stringify(dataOf(resource, address, lang)).replaceAll('<', '\\u003c'),
		url: address,
		slug: params.slug,
		dates: datesHtml(resource, labels),
		tags: tagsHtml(resource, list),
		note: noteHtml(resource, labels),
	};
	// All in one pass, so words of the resource that look like a gap stay words.
	const filled = html.replace(/\{\{(\w+)\}\}|\/resources\/note(?=[/"&])/g, (gap, name) => (name ? (parts[name] ?? gap) : `/resources/${params.slug}`));
	const headers = new Headers(page.headers);
	headers.delete('ETag');
	headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
	return new Response(filled, { headers });
};
