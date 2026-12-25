import { maxSide, type StoredImage } from './limits';

/** Only for the functions in functions/api. The values are encrypted variables of Cloudflare and never reach a page. */
export type Env = Record<'CLOUDINARY_CLOUD_NAME' | 'CLOUDINARY_API_KEY' | 'CLOUDINARY_API_SECRET' | 'PUBLIC_SUPABASE_URL' | 'PUBLIC_SUPABASE_PUBLISHABLE_KEY', string | undefined>;

const encoder = new TextEncoder();
const base64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const sha1 = async (text: string) => new Uint8Array(await crypto.subtle.digest('SHA-1', encoder.encode(text)));
const hex = (bytes: Uint8Array) => [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const timeout = () => AbortSignal.timeout(20_000);
const publicId = (id: string) => `portfolio-${id}`;

export const isSetUp = (env: Env) => !!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET && env.PUBLIC_SUPABASE_URL && env.PUBLIC_SUPABASE_PUBLISHABLE_KEY);

/** Proves that an address was made here, so a guessed one is refused without asking Cloudinary. */
export async function signatureOf(env: Env, id: string) {
	const key = await crypto.subtle.importKey('raw', encoder.encode(env.CLOUDINARY_API_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
	return base64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(`image:${id}`)))).slice(0, 22);
}

export async function signUpload(params: Record<string, string>, secret: string) {
	const sorted = Object.keys(params).sort().map((name) => `${name}=${params[name]}`);
	return hex(await sha1(sorted.join('&') + secret));
}

/** Cloudinary draws the picture anew as WebP, so nothing hidden in the file survives. Nobody can open it without a signed address. */
export async function storeImage(env: Env, id: string, file: Uint8Array<ArrayBuffer>): Promise<StoredImage | undefined> {
	const params = {
		allowed_formats: 'webp',
		asset_folder: 'portfolio/messages',
		format: 'webp',
		overwrite: 'false',
		public_id: publicId(id),
		timestamp: String(Math.floor(Date.now() / 1000)),
		transformation: `c_limit,h_${maxSide},w_${maxSide}`,
		type: 'authenticated',
	};
	const form = new FormData();
	for (const [name, value] of Object.entries({ ...params, api_key: env.CLOUDINARY_API_KEY!, signature: await signUpload(params, env.CLOUDINARY_API_SECRET!) })) form.set(name, value);
	form.set('file', new Blob([file]), 'image');
	const response = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: form, signal: timeout() }).catch(() => undefined);
	if (!response?.ok) return;
	const { width, height } = (await response.json()) as StoredImage;
	return { id, signature: await signatureOf(env, id), width, height };
}

export async function loadImage(env: Env, id: string, small: boolean) {
	const path = `${small ? 'c_limit,q_auto,w_480/' : ''}${publicId(id)}.webp`;
	const signature = base64Url(await sha1(path + env.CLOUDINARY_API_SECRET)).slice(0, 8);
	const response = await fetch(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/authenticated/s--${signature}--/${path}`, { signal: timeout() }).catch(() => undefined);
	return response?.ok ? response.body : undefined;
}

export async function deleteImages(env: Env, ids: string[]) {
	const query = new URLSearchParams(ids.map((id) => ['public_ids[]', publicId(id)]));
	const login = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);
	const response = await fetch(`https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/authenticated?${query}`, { method: 'DELETE', headers: { Authorization: `Basic ${login}` }, signal: timeout() }).catch(() => undefined);
	return !!response?.ok;
}

/** Without a token the database sees a visitor, with one it checks that it belongs to the owner. */
export async function askDatabase<T>(env: Env, name: string, args: Record<string, unknown>, authorization?: string): Promise<T | undefined> {
	const headers: HeadersInit = { apikey: env.PUBLIC_SUPABASE_PUBLISHABLE_KEY!, 'Content-Type': 'application/json', ...(authorization && { Authorization: authorization }) };
	const response = await fetch(`${env.PUBLIC_SUPABASE_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(args), signal: timeout() }).catch(() => undefined);
	return response?.ok ? ((await response.json()) as T) : undefined;
}
