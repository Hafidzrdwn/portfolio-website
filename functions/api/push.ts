import { readUpTo } from '../../src/lib/images/request';
import { publicKeyOf, wake, type PushEnv } from '../../src/lib/inbox/push-service';
import { askDatabase } from '../../src/lib/supabase-edge';

type Context = { request: Request; env: PushEnv };

const ticketShape = /^\{"ticket": ?"([0-9a-f-]{36})"\}$/;
const headers = { 'Cache-Control': 'no-store' };
const answer = (status: number) => new Response(null, { status, headers });

// A browser needs the public half of the key to switch notifications on.
export function onRequestGet({ env }: Context) {
	const key = publicKeyOf(env);
	return key ? Response.json({ key }, { headers }) : answer(503);
}

// Called by the database after a new message. The ticket works once, and only the database can make one.
export async function onRequestPost({ request, env }: Context) {
	if (!publicKeyOf(env)) return answer(503);
	const body = await readUpTo(request.body, 100);
	const ticket = body && new TextDecoder().decode(body).match(ticketShape)?.[1];
	const devices = ticket && (await askDatabase<string[] | null>(env, 'redeem_push', { ticket }));
	if (!devices) return answer(403);
	const gone = await wake(env, devices, new URL(request.url).origin);
	if (gone.length) await askDatabase(env, 'forget_push_devices', { gone });
	return answer(204);
}
