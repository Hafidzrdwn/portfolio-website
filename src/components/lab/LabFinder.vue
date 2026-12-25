<script setup lang="ts">
import { computed, nextTick, ref, type ComponentPublicInstance } from 'vue';
import { isFolder, playground } from '@/data/playground';
import { fill } from '@/lib/lab/lab';
import { findApp, useLab } from '@/lib/lab/lab-session';
import { isApp, type ShelfItem, type SortKey } from '@/lib/lab/lab-shelf';
import LabAppIcon from './LabAppIcon.vue';
import LabEmpty from './LabEmpty.vue';
import LabFinderSidebar from './LabFinderSidebar.vue';
import LabIcon from './LabIcon.vue';
import LabIconGrid from './LabIconGrid.vue';
import LabKey from './LabKey.vue';
import LabMenu from './LabMenu.vue';
import LabWindow from './LabWindow.vue';

defineProps<{ modKey: string }>();

const { apps, copy, shelf, selected, openItem } = useLab();
const { query, category, status, sort, hiddenCount, items, shown } = shelf;
const text = copy.finder;
const grid = ref<ComponentPublicInstance>();
const sortOpen = ref(false);

const appOf = (item: string) => findApp(apps, item);
const place = computed(() => {
	const folder = isFolder(category.value) && playground.folders.find(({ key }) => key === category.value);
	return folder ? { title: `~/playground/${folder.key}`, total: folder.count } : { title: '~/playground', total: playground.total };
});
const heading = computed(() => {
	const parts = [playground.groups.find(({ key }) => key === category.value)?.label, status.value && text.statuses[status.value]];
	return parts.filter(Boolean).join(' · ') || text.heading;
});
const footer = computed(() => {
	const isShown = shown.value.some(({ slug }) => slug === selected.value);
	const inFolder = isShown && hiddenCount.value > 0;
	return fill(inFolder ? text.selection : isShown ? text.selected : text.shown, { name: selected.value, count: inFolder ? hiddenCount.value : shown.value.length });
});
const sorts = computed(() => [(Object.keys(text.sorts) as SortKey[]).map((key) => ({ label: text.sorts[key], checked: sort.value === key, run: () => (sort.value = key) }))]);

const steps: Record<string, (columns: number) => number> = {
	ArrowLeft: () => -1,
	ArrowRight: () => 1,
	ArrowUp: (columns) => -columns,
	ArrowDown: (columns) => columns,
};

// Moves the selection, and the keyboard focus with it unless the reader is typing in the search field.
async function move(key: string) {
	const list = grid.value!.$el as HTMLElement;
	const columns = getComputedStyle(list).gridTemplateColumns.split(' ').length;
	const at = items.value.indexOf(selected.value);
	const last = items.value.length - 1;
	let next = at < 0 ? 0 : at + steps[key](columns);
	if (next > last && Math.floor(at / columns) < Math.floor(last / columns)) next = last;
	if (next < 0 || next > last) return;
	selected.value = items.value[next];
	await nextTick();
	const icon = list.children[next].querySelector('button')!;
	if (document.activeElement?.matches('[data-lab-search]')) icon.scrollIntoView({ block: 'nearest' });
	else icon.focus();
}

// Entering or leaving a folder removes the icon that was pressed, so the focus moves to the selected one.
async function press(item: ShelfItem) {
	openItem(item);
	if (isApp(item) || item === 'readme') return;
	await nextTick();
	const icons = [...(grid.value!.$el as HTMLElement).querySelectorAll<HTMLElement>('[aria-pressed="true"]')];
	icons.find(({ offsetParent }) => offsetParent)?.focus();
}

function openSelected() {
	const item = items.value.includes(selected.value) ? selected.value : items.value[0];
	if (item) openItem(item);
}

function onSearchKey(event: KeyboardEvent) {
	const act = { ArrowUp: () => move(event.key), ArrowDown: () => move(event.key), Enter: openSelected, Escape: query.value ? () => (query.value = '') : undefined }[event.key];
	if (!act || event.isComposing) return;
	event.preventDefault();
	act();
}

defineExpose({ move, openSelected });
</script>

<template>
	<LabWindow id="finder" :title="place.title" :meta="fill(text.meta, { total: place.total })" frame="shadow-[0_18px_48px_#0000001f]">
		<div class="flex min-h-0 flex-1">
			<LabFinderSidebar />
			<div class="flex min-w-0 flex-1 flex-col">
				<div class="flex items-center gap-2.5 border-b border-border px-4.5 py-3">
					<h2 class="min-w-0 flex-1 truncate text-15 font-semibold text-ink-strong">{{ heading }}</h2>
					<label class="group/search flex w-52 cursor-text items-center gap-1.5 rounded-md bg-bg-subtle px-2.5 py-1.5 rim rim-border focus-within:rim-success">
						<LabIcon name="search" class="size-3.5 shrink-0 text-faint" />
						<span class="relative flex min-w-0 flex-1 items-center">
							<!-- The browser's own hairline gets lost in the scaled lab, right against the placeholder. -->
							<span class="pointer-events-none absolute -left-0.75 hidden h-4 w-0.5 caret-blink rounded-full bg-success-strong group-has-[input:focus:placeholder-shown]/search:block" aria-hidden="true"></span>
							<input
								v-model="query"
								data-lab-search
								type="search"
								name="search"
								:placeholder="text.search"
								:aria-label="text.search"
								class="min-w-0 flex-1 bg-transparent text-13 text-ink caret-success-strong outline-none placeholder:text-faint placeholder-shown:caret-transparent [&::-webkit-search-cancel-button]:hidden"
								@keydown="onSearchKey"
							/>
						</span>
						<LabKey>{{ modKey === '⌘' ? '⌘K' : `${modKey} K` }}</LabKey>
					</label>
					<LabMenu v-model:open="sortOpen" :label="`${text.sortLabel}: ${text.sorts[sort]}`" :groups="sorts" align-right>
						{{ text.sorts[sort] }}
						<LabIcon name="chevron-down" class="size-3.25" />
					</LabMenu>
				</div>
				<LabEmpty v-if="!items.length" :shelf="shelf" :text="text" />
				<div v-else class="min-h-0 flex-1 scroll-thin overflow-y-auto">
					<LabIconGrid ref="grid" :still="Boolean(query)" class="grid grid-cols-[repeat(auto-fill,98px)] justify-between gap-y-1.5 p-3.5">
						<li v-for="item in items" :key="item">
							<LabAppIcon
								:item="item"
								:app="appOf(item)"
								:text="text"
								:hidden-count="hiddenCount"
								:selected="item === selected"
								@click="press(item)"
							/>
						</li>
					</LabIconGrid>
				</div>
				<p class="border-t border-border bg-bg-subtle px-4.5 py-2 font-mono text-11 text-muted" aria-live="polite">{{ footer }}</p>
			</div>
		</div>
	</LabWindow>
</template>
