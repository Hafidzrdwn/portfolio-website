import { computed, ref } from 'vue';
import { isFolder, playground, playgroundApps, type PlaygroundCategory, type PlaygroundFolder, type PlaygroundSlug, type PlaygroundStatus } from '../data/playground';
import type { LabApp } from './lab';

export type SortKey = 'newest' | 'oldest' | 'name';
export type ShelfItem = PlaygroundSlug | PlaygroundFolder | 'more' | 'readme' | 'up';

export const isApp = (item: ShelfItem): item is PlaygroundSlug => item in playgroundApps;

// The rest waits in a folder until it is opened, searched or filtered.
const shelfSize = 9;

function matches(app: LabApp, query: string) {
	const text = [app.slug, app.summary, app.categoryLabel, ...app.stack].join(' ').toLowerCase();
	return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

export function createShelf(apps: LabApp[]) {
	const query = ref('');
	const category = ref<PlaygroundCategory>();
	const status = ref<PlaygroundStatus>();
	const sort = ref<SortKey>('newest');
	const expanded = ref(false);

	const search = computed(() => query.value.trim());
	const filtered = computed(() => Boolean(search.value || category.value || status.value));

	const results = computed(() => {
		const found = apps.filter(
			// Search looks inside the folders too.
			(app) => (category.value ? app.category === category.value : search.value || !isFolder(app.category)) && (!status.value || app.status === status.value) && matches(app, search.value),
		);
		if (sort.value === 'oldest') return found.reverse();
		return sort.value === 'name' ? found.sort((a, b) => a.slug.localeCompare(b.slug)) : found;
	});

	const shown = computed(() => (filtered.value || expanded.value ? results.value : results.value.slice(0, shelfSize)));
	const hiddenCount = computed(() => results.value.length - shown.value.length);
	const items = computed<ShelfItem[]>(() => [
		...(isFolder(category.value) && !search.value && shown.value.length ? (['up'] as const) : []),
		...shown.value.map(({ slug }) => slug),
		...(hiddenCount.value ? (['more'] as const) : []),
		...(filtered.value ? [] : ([...playground.folders.map(({ key }) => key), 'readme'] as const)),
	]);

	function reset() {
		query.value = '';
		category.value = status.value = undefined;
		expanded.value = false;
	}

	function enter(item: PlaygroundFolder | 'more') {
		if (item === 'more') expanded.value = true;
		else category.value = item;
	}

	return { query, search, category, status, sort, expanded, filtered, results, shown, hiddenCount, items, enter, reset };
}

export type Shelf = ReturnType<typeof createShelf>;
