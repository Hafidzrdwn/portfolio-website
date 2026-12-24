import { fetchActivity } from '../src/lib/activity/github.js';

const hour = 3600;

// Vercel keeps the answer for six hours, so visitors never wait for GitHub and GitHub is asked four times a day at most.
export async function GET(request: Request) {
	// Each query string is a new cache entry, so a made-up one would reach GitHub every time.
	if (new URL(request.url).search) return new Response(null, { status: 400 });
	const activity = await fetchActivity();
	const complete = activity.years && activity.publicRepos;
	return Response.json(activity, { headers: { 'Cache-Control': `public, s-maxage=${complete ? 6 * hour : 300}, stale-while-revalidate=${24 * hour}` } });
}
