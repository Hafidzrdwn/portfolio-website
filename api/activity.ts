import { fetchActivity } from '../src/lib/github.js';

const hour = 3600;

// Vercel keeps the answer for six hours, so visitors never wait for GitHub and GitHub is asked four times a day at most.
export async function GET() {
	const activity = await fetchActivity();
	const complete = activity.years && activity.publicRepos;
	return Response.json(activity, { headers: { 'Cache-Control': `public, s-maxage=${complete ? 6 * hour : 300}, stale-while-revalidate=${24 * hour}` } });
}
