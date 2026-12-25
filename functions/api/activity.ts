import { fetchCounts } from '../../src/lib/activity/github';

const hour = 3600;
// Reading more would pass the 10 ms a free function may compute. Older years no longer change, the build has them.
const recentYears = 2;

type Context = { request: Request; waitUntil(work: Promise<unknown>): void };

// Cloudflare keeps the answer for an hour in each of its locations, so visitors rarely wait for GitHub.
export async function onRequestGet(context: Context) {
	// Each query string is a new cache entry, so a made-up one would reach GitHub every time.
	if (new URL(context.request.url).search) return new Response(null, { status: 400 });
	const cache = await caches.open('activity');
	const kept = await cache.match(context.request.url);
	if (kept) return kept;

	const activity = await fetchCounts(recentYears);
	const complete = activity.years && activity.publicRepos;
	const response = Response.json(activity, {
		headers: { 'Cache-Control': `public, max-age=60, s-maxage=${complete ? hour : 300}`, 'X-Content-Type-Options': 'nosniff' },
	});
	context.waitUntil(cache.put(context.request.url, response.clone()));
	return response;
}
