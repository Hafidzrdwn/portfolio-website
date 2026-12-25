import { post, type Args } from '@/lib/supabase';
import { accessToken, isLoggedIn } from './owner-session';

/** Nobody is signed in, the account is not the owner, or the request did not arrive. */
export type Refusal = 'out' | 'denied' | 'failed';
export class OwnerError extends Error {
	constructor(readonly refusal: Refusal) {
		super(refusal);
	}
}
export const refusalOf = (error: unknown): Refusal => (error instanceof OwnerError ? error.refusal : 'failed');

/** Calls a database function as the owner. */
export async function call<T>(name: string, args: Args = {}): Promise<T> {
	const token = await accessToken();
	if (!token) throw new OwnerError(isLoggedIn() ? 'failed' : 'out');
	const response = await post(`/rest/v1/rpc/${name}`, args, token);
	if (response?.ok) return response.json();
	throw new OwnerError(response?.status === 401 ? 'out' : response?.status === 403 ? 'denied' : 'failed');
}

/** For a function that answers false when there was nothing to change. */
export async function change(name: string, args: Args) {
	if (!(await call<boolean>(name, args))) throw new OwnerError('failed');
}
