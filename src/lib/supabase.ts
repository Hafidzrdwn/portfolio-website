export const { PUBLIC_SUPABASE_URL: databaseUrl, PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey } = import.meta.env;

export type Args = Record<string, unknown>;

/** Why a request failed, told apart by what a visitor can do about it. Quota is a used up free plan. */
export type Trouble = 'offline' | 'busy' | 'quota' | 'down';
export class RequestError extends Error {
	constructor(readonly trouble: Trouble) {
		super(trouble);
	}
}
const troubles: Record<number, Trouble> = { 402: 'quota', 429: 'busy' };
export const troubleOf = (response?: Response): Trouble => (!response && !navigator.onLine ? 'offline' : (troubles[response?.status ?? 0] ?? 'down'));

const patienceMs = 20_000;

/** Undefined when the network fails or when no database is set up. The token is the session of the owner, visitors have none. */
export async function post(path: string, body: Args, token?: string): Promise<Response | undefined> {
	if (!databaseUrl || !apikey) return;
	const headers: HeadersInit = { apikey, 'Content-Type': 'application/json' };
	if (token) headers.Authorization = `Bearer ${token}`;
	return fetch(databaseUrl + path, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(patienceMs) }).catch(() => undefined);
}

/** A broken service can answer with a page instead of data. */
export const dataOf = <T>(response: Response): Promise<T> =>
	response.json().catch(() => {
		throw new RequestError(troubleOf());
	});

/** Calls a public database function as a visitor, and throws a RequestError when it fails. */
export async function request<T>(name: string, args: Args = {}): Promise<T> {
	const response = await post(`/rest/v1/rpc/${name}`, args);
	if (!response?.ok) throw new RequestError(troubleOf(response));
	return dataOf<T>(response);
}

/** The same for what a page can do without. Undefined when it fails. */
export const ask = <T>(name: string, args?: Args): Promise<T | undefined> => request<T>(name, args).catch(() => undefined);
