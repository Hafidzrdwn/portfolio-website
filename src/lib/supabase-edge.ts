export type DatabaseEnv = Record<'PUBLIC_SUPABASE_URL' | 'PUBLIC_SUPABASE_PUBLISHABLE_KEY', string | undefined>;

/** The database for the functions of Cloudflare. Without a token it sees a visitor, with one it checks that it belongs to the owner. */
export async function askDatabase<T>(env: DatabaseEnv, name: string, args: Record<string, unknown>, authorization?: string): Promise<T | undefined> {
	if (!env.PUBLIC_SUPABASE_URL || !env.PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
	const headers: HeadersInit = { apikey: env.PUBLIC_SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', ...(authorization && { Authorization: authorization }) };
	const response = await fetch(`${env.PUBLIC_SUPABASE_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(args), signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
	return response?.ok ? (response.json() as Promise<T>).catch(() => undefined) : undefined;
}
