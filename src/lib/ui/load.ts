import { ref, shallowRef } from 'vue';
import { RequestError, type Trouble } from '@/lib/supabase';

/** Something a page asks for, or why it did not come. */
export function useLoad<T>(read: () => Promise<T>) {
	const data = shallowRef<T>();
	const trouble = ref<Trouble>();

	async function load() {
		trouble.value = undefined;
		try {
			data.value = await read();
		} catch (error) {
			trouble.value = error instanceof RequestError ? error.trouble : 'down';
		}
	}
	return { data, trouble, load };
}
