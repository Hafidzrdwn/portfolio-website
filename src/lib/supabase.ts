export const { PUBLIC_SUPABASE_URL: databaseUrl, PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey } = import.meta.env;

export type Args = Record<string, string | boolean | string[]>;

/** Undefined when the network fails or when no database is set up. The token is the session of the owner, visitors have none. */
export async function post(path: string, body: Args, token?: string): Promise<Response | undefined> {
	if (!databaseUrl || !apikey) return;
	const headers: HeadersInit = { apikey, 'Content-Type': 'application/json' };
	if (token) headers.Authorization = `Bearer ${token}`;
	return fetch(databaseUrl + path, { method: 'POST', headers, body: JSON.stringify(body) }).catch(() => undefined);
}

/** Calls a public database function as a visitor. Undefined when it fails. */
export async function ask<T>(name: string, args: Args = {}): Promise<T | undefined> {
	const response = await post(`/rest/v1/rpc/${name}`, args);
	return response?.ok && response.status !== 204 ? response.json() : undefined;
}
