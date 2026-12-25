import { onMounted, shallowRef } from 'vue';
import type { Activity } from '@/data/activity';

// Starts with what the build knew, then takes the newer counts of the last two years from functions/api/activity.ts.
export function useLiveActivity(saved: Activity) {
	const activity = shallowRef(saved);

	onMounted(async () => {
		if (!import.meta.env.PROD) return;
		const response = await fetch('/api/activity').catch(() => undefined);
		if (!response?.ok) return;
		const { years = [], readAt = 0, ...facts }: Partial<Activity> = await response.json();
		// Cloudflare may still hold an answer from before the latest build.
		if (readAt <= (saved.readAt ?? 0)) return;
		const older = saved.years.filter(({ year }) => !years.some((recent) => recent.year === year));
		const latest: Activity = { ...saved, ...facts, years: [...years, ...older] };
		// Unchanged days would still make the whole skyline sink and rise again.
		if (JSON.stringify(latest) !== JSON.stringify(saved)) activity.value = latest;
	});

	return activity;
}
