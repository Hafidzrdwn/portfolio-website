import { base64Url } from '@/lib/base64-url';
import { databaseUrl, post } from '@/lib/supabase';

type Session = { access: string; refresh: string; expires: number };

const sessionKey = 'inbox-session';
const verifierKey = 'inbox-verifier';
const wantedKey = 'inbox-wanted';
const inboxPath = '/inbox/';

function savedSession(): Session | undefined {
	try {
		return JSON.parse(localStorage.getItem(sessionKey) ?? 'null') ?? undefined;
	} catch {}
}

async function trade(grant: 'pkce' | 'refresh_token', proof: Record<string, string>): Promise<Session | undefined> {
	const response = await post(`/auth/v1/token?grant_type=${grant}`, proof);
	if (!response?.ok) {
		if (response && response.status < 500 && response.status !== 429) localStorage.removeItem(sessionKey);
		return;
	}
	const { access_token: access, refresh_token: refresh, expires_in: seconds } = await response.json();
	const session = { access, refresh, expires: Date.now() + seconds * 1000 };
	localStorage.setItem(sessionKey, JSON.stringify(session));
	return session;
}

export async function login(): Promise<boolean> {
	if (!crypto.subtle) return false;
	const verifier = base64Url(crypto.getRandomValues(new Uint8Array(48)));
	const challenge = base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
	// Not sessionStorage: on a phone the login can come back in another tab.
	localStorage.setItem(verifierKey, verifier);
	localStorage.setItem(wantedKey, location.pathname + location.search);
	const query = new URLSearchParams({ provider: 'github', redirect_to: location.origin + inboxPath, code_challenge: challenge, code_challenge_method: 's256' });
	location.assign(`${databaseUrl}/auth/v1/authorize?${query}`);
	return true;
}

export async function finishLogin(): Promise<boolean> {
	const query = new URLSearchParams(location.search);
	const code = query.get('code');
	if (!code && !query.has('error')) return true;
	history.replaceState(history.state, '', location.pathname);
	const verifier = localStorage.getItem(verifierKey);
	localStorage.removeItem(verifierKey);
	const isIn = !!code && !!verifier && !!(await trade('pkce', { auth_code: code, code_verifier: verifier }));
	const wanted = localStorage.getItem(wantedKey);
	localStorage.removeItem(wantedKey);
	if (!isIn || !wanted?.startsWith(inboxPath) || wanted === inboxPath) return isIn;
	location.replace(wanted);
	return new Promise(() => {});
}

export const isLoggedIn = () => !!savedSession();

let refreshing: Promise<Session | undefined> | undefined;

export async function accessToken(): Promise<string | undefined> {
	const session = savedSession();
	if (!session) return;
	if (session.expires - Date.now() > 60_000) return session.access;
	refreshing ??= trade('refresh_token', { refresh_token: session.refresh }).finally(() => (refreshing = undefined));
	return (await refreshing)?.access;
}

export async function logout() {
	const token = await accessToken();
	localStorage.removeItem(sessionKey);
	if (token) await post('/auth/v1/logout?scope=local', {}, token);
}
