import { base64Url, fromBase64Url } from '../base64-url';
import type { DatabaseEnv } from '../supabase-edge';

/** Only for functions/api/push.ts. The key is an encrypted variable of Cloudflare, its parts x, y and d joined by dots. */
export type PushEnv = DatabaseEnv & { PUSH_KEY?: string };

const keyShape = /^([\w-]{43})\.([\w-]{43})\.([\w-]{43})$/;
const encoder = new TextEncoder();
const hour = 3600;

const partsOf = ({ PUSH_KEY }: PushEnv) => PUSH_KEY?.trim().match(keyShape)?.slice(1);

/** The half of the key a browser asks for, undefined when no key is set up. */
export function publicKeyOf(env: PushEnv) {
	const parts = partsOf(env);
	return parts && base64Url(Uint8Array.of(4, ...fromBase64Url(parts[0]), ...fromBase64Url(parts[1])));
}

/** Proves to a push service that the site is the sender. */
async function tokenFor(env: PushEnv, audience: string, sender: string) {
	const [x, y, d] = partsOf(env)!;
	const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x, y, d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
	const claims = { aud: audience, exp: Math.floor(Date.now() / 1000) + 12 * hour, sub: sender };
	const text = [{ typ: 'JWT', alg: 'ES256' }, claims].map((part) => base64Url(encoder.encode(JSON.stringify(part)))).join('.');
	return `${text}.${base64Url(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, encoder.encode(text))))}`;
}

/** Wakes every device without sending any content, and answers with the ones that no longer exist. */
export async function wake(env: PushEnv, devices: string[], sender: string): Promise<string[]> {
	const answers = await Promise.all(
		devices.map(async (device) => {
			const Authorization = `vapid t=${await tokenFor(env, new URL(device).origin, sender)}, k=${publicKeyOf(env)}`;
			const response = await fetch(device, { method: 'POST', headers: { Authorization, TTL: String(24 * hour), Urgency: 'high' }, signal: AbortSignal.timeout(10_000) }).catch(() => undefined);
			return response && [404, 410].includes(response.status) ? device : [];
		}),
	);
	return answers.flat();
}
