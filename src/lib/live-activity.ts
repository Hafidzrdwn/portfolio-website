import { onMounted, shallowRef } from 'vue';
import type { Activity } from '../data/activity';

// Starts with what the build knew, then takes the newer counts from the Vercel function in api/activity.ts.
export function useLiveActivity(saved: Activity) {
	const activity = shallowRef(saved);

	onMounted(async () => {
		if (!import.meta.env.PROD) return;
		const response = await fetch('/api/activity').catch(() => undefined);
		if (!response?.ok) return;
		const latest: Activity = { ...saved, ...(await response.json()) };
		// Unchanged days would still make the whole skyline sink and rise again.
		if (JSON.stringify(latest) !== JSON.stringify(saved)) activity.value = latest;
	});

	return activity;
}
