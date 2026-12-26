import { shallowRef, watch } from 'vue';
import { isLoggedIn } from './owner-session';

export type KeptName = 'messages' | 'resources' | 'meters';

const kept = new Map<KeptName, unknown>();

export const isKept = (name: KeptName) => kept.has(name);
export const keep = (name: KeptName, data: unknown) => kept.set(name, data);
export const drop = (name: KeptName) => kept.delete(name);
export const dropAll = () => kept.clear();

export function keptRef<Data>(name?: KeptName) {
	if (!isLoggedIn()) dropAll();
	const data = shallowRef(name && (kept.get(name) as Data | undefined));
	if (name) watch(data, (value) => (value === undefined ? drop(name) : keep(name, value)), { flush: 'sync' });
	return data;
}
