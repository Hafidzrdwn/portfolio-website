import { isSetUp, loadImage, signatureOf, storeImage, type Env } from '../../../src/lib/images/cloudinary';
import { maxBytes, ticketShape } from '../../../src/lib/images/limits';
import { isOwnPage, isPicture, readUpTo } from '../../../src/lib/images/request';
import { askDatabase } from '../../../src/lib/supabase-edge';

type Context = { request: Request; env: Env; params: { name: string }; waitUntil(work: Promise<unknown>): void };

const day = 86_400;
const nameShape = /^([0-9a-f-]{36})-([\w-]{22})(-small)?\.webp$/;
const refuse = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

// Cloudflare keeps every picture for a day in each of its locations, so Cloudinary is rarely asked.
export async function onRequestGet(context: Context) {
	const { request, env, params } = context;
	const [, id, signature, small] = params.name.match(nameShape) ?? [];
	// Each query string is a new cache entry, so a made-up one would reach Cloudinary every time.
	if (!id || new URL(request.url).search || !isSetUp(env) || signature !== (await signatureOf(env, id))) return refuse(404);
	const cache = await caches.open('images');
	const kept = await cache.match(request.url);
	if (kept) return kept;

	const image = await loadImage(env, id, !!small);
	if (!image) return refuse(404);
	const response = new Response(image, {
		headers: {
			'Content-Type': 'image/webp',
			'Cache-Control': `public, max-age=${day}`,
			'Content-Security-Policy': "default-src 'none'",
			'Cross-Origin-Resource-Policy': 'same-origin',
			'X-Content-Type-Options': 'nosniff',
			'X-Robots-Tag': 'noindex',
		},
	});
	context.waitUntil(cache.put(request.url, response.clone()));
	return response;
}

// The name is a ticket from the database. It works once and only for ten minutes.
export async function onRequestPost({ request, env, params }: Context) {
	if (!isSetUp(env)) return refuse(503);
	if (!isOwnPage(request) || !ticketShape.test(params.name)) return refuse(403);
	if (Number(request.headers.get('Content-Length')) > maxBytes) return refuse(413);
	const file = await readUpTo(request.body, maxBytes);
	if (!file) return refuse(413);
	if (!isPicture(file)) return refuse(415);
	const ticket = params.name;
	const uploader = await askDatabase<'guest' | 'owner' | null>(env, 'redeem_image', { ticket });
	if (!uploader) return refuse(403);
	const stored = await storeImage(env, ticket, file);
	if (!stored) return refuse(502);
	const { signature, width, height } = stored;
	if (!(await askDatabase<boolean>(env, 'store_image', { ticket, signature, width, height }))) return refuse(502);
	// With its address a stranger could use the site to host pictures, so only the owner gets it.
	return Response.json(uploader === 'owner' ? stored : { id: ticket, width, height }, { headers: { 'Cache-Control': 'no-store' } });
}
