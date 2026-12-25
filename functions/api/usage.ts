import { isSetUp, readCredits, type Env } from '../../src/lib/images/cloudinary';
import { askDatabase } from '../../src/lib/supabase-edge';

// How much of the free plan of Cloudinary is used. The database checks that the owner asks.
export async function onRequestGet({ request, env }: { request: Request; env: Env }) {
	const authorization = request.headers.get('Authorization');
	const headers = { 'Cache-Control': 'no-store' };
	if (!isSetUp(env) || !authorization || !(await askDatabase(env, 'usage_report', {}, authorization))) return new Response(null, { status: 403, headers });
	const credits = await readCredits(env);
	return credits ? Response.json(credits, { headers }) : new Response(null, { status: 502, headers });
}
