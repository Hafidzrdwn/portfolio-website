import { onMounted, shallowRef } from 'vue';
import type { Activity } from '@/data/activity';

export function useLiveActivity(saved: Activity) {
	const activity = shallowRef(saved);

	onMounted(async () => {
		if (!import.meta.env.PROD) return;
		const response = await fetch('/api/activity').catch(() => undefined);
		if (!response?.ok) return;
		const { years = [], readAt = 0, ...facts }: Partial<Activity> = await response.json();
		if (readAt <= (saved.readAt ?? 0)) return;
		const older = saved.years.filter(({ year }) => !years.some((recent) => recent.year === year));
		const latest: Activity = { ...saved, ...facts, years: [...years, ...older] };
		if (JSON.stringify(latest) !== JSON.stringify(saved)) activity.value = latest;
	});

	return activity;
}
