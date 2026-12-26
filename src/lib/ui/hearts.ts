import { ask, post } from '@/lib/supabase';

const storageKey = 'heart-receipts';
export type Likeable = { message: string } | { slug: string };
export const keyOf = (item: Likeable) => ('message' in item ? item.message : item.slug);

export function heartReceipts(): Record<string, string> {
	try {
		return JSON.parse(localStorage.getItem(storageKey) ?? '{}');
	} catch {
		return {};
	}
}

function keepReceipt(key: string, receipt?: string) {
	try {
		localStorage.setItem(storageKey, JSON.stringify({ ...heartReceipts(), [key]: receipt }));
	} catch {}
}

export async function giveHeart(item: Likeable) {
	const receipt = await ask<string | null>('message' in item ? 'give_heart' : 'give_resource_heart', item);
	if (receipt === undefined) return false;
	keepReceipt(keyOf(item), receipt ?? '');
	return true;
}

export async function takeHeart(item: Likeable) {
	const given = heartReceipts()[keyOf(item)];
	if (given && !(await post('/rest/v1/rpc/take_heart', { given }))?.ok) return false;
	keepReceipt(keyOf(item));
	return true;
}
