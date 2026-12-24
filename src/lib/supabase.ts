const { PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey } = import.meta.env;

/** Calls a public database function. Undefined when it fails or when no database is set up. */
export async function ask<T>(name: string, args: Record<string, string> = {}): Promise<T | undefined> {
	if (!url || !apikey) return;
	const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
		method: 'POST',
		headers: { apikey, 'Content-Type': 'application/json' },
		body: JSON.stringify(args),
	}).catch(() => undefined);
	return response?.ok && response.status !== 204 ? response.json() : undefined;
}
