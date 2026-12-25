import { dataOf, post, RequestError, troubleOf, type Args, type Trouble } from '@/lib/supabase';
import { accessToken, isLoggedIn } from './owner-session';

/** Nobody is signed in, the account is not the owner, or the request failed. */
export type Refusal = 'out' | 'denied' | Trouble;
export class OwnerError extends Error {
	constructor(readonly refusal: Refusal) {
		super(refusal);
	}
}
export function refusalOf(error: unknown): Refusal {
	if (error instanceof OwnerError) return error.refusal;
	return error instanceof RequestError ? error.trouble : 'down';
}
export const isLocked = (refusal: Refusal): refusal is 'out' | 'denied' => refusal === 'out' || refusal === 'denied';

/** Calls a database function as the owner. */
export async function call<T>(name: string, args: Args = {}): Promise<T> {
	const token = await accessToken();
	if (!token) throw new OwnerError(isLoggedIn() ? troubleOf() : 'out');
	const response = await post(`/rest/v1/rpc/${name}`, args, token);
	if (response?.ok) return dataOf<T>(response);
	throw new OwnerError(response?.status === 401 ? 'out' : response?.status === 403 ? 'denied' : troubleOf(response));
}

/** For a function that answers false when there was nothing to change. */
export async function change(name: string, args: Args) {
	if (!(await call<boolean>(name, args))) throw new Error(`Nothing to change for ${name}`);
}
