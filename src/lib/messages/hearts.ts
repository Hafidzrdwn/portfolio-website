import { ask, post } from '@/lib/supabase';

const storageKey = 'heart-receipts';

/** The receipt of each heart this browser gave, by message. Empty when somebody on the same network had given one that day already. */
export function heartReceipts(): Record<string, string> {
	try {
		return JSON.parse(localStorage.getItem(storageKey) ?? '{}');
	} catch {
		return {};
	}
}

function keepReceipt(id: string, receipt?: string) {
	try {
		// JSON leaves out a key without a value.
		localStorage.setItem(storageKey, JSON.stringify({ ...heartReceipts(), [id]: receipt }));
	} catch {}
}

/** False when the request did not arrive. */
export async function giveHeart(id: string) {
	const receipt = await ask<string | null>('give_heart', { message: id });
	if (receipt === undefined) return false;
	keepReceipt(id, receipt ?? '');
	return true;
}

export async function takeHeart(id: string) {
	const given = heartReceipts()[id];
	if (given && !(await post('/rest/v1/rpc/take_heart', { given }))?.ok) return false;
	keepReceipt(id);
	return true;
}
