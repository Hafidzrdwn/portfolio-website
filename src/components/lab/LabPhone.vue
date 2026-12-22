<script setup lang="ts">
import { computed, nextTick, ref, shallowRef } from 'vue';
import { cvUrl, links } from '../../data/links';
import { playground } from '../../data/playground';
import { fill, type LabApp } from '../../lib/lab';
import { findApp, type LabProps } from '../../lib/lab-session';
import { createShelf, type ShelfItem } from '../../lib/lab-shelf';
import { reducedMotion } from '../../lib/scroll';
import LabAppIcon from './LabAppIcon.vue';
import LabAppInfo from './LabAppInfo.vue';
import LabDock, { type DockItem } from './LabDock.vue';
import LabEmpty from './LabEmpty.vue';
import LabIconGrid from './LabIconGrid.vue';
import LabLink from './LabLink.vue';
import LabPhoneHold from './LabPhoneHold.vue';
import LabPhoneScreen from './LabPhoneScreen.vue';
import LabPhoneSearch from './LabPhoneSearch.vue';
import LabPhoneWidgets from './LabPhoneWidgets.vue';
import LabReadmeText from './LabReadmeText.vue';

const props = defineProps<Pick<LabProps, 'apps' | 'copy' | 'homeUrl'>>();

const shelf = createShelf(props.apps);
const { items, results, hiddenCount } = shelf;
const opened = shallowRef(findApp(props.apps, playground.featured));
const appScreen = ref<InstanceType<typeof LabPhoneScreen>>();
const readmeScreen = ref<InstanceType<typeof LabPhoneScreen>>();
const held = shallowRef<{ app: LabApp; from: DOMRect }>();

const position = computed(() => (results.value.includes(opened.value) ? `${results.value.indexOf(opened.value) + 1}/${results.value.length}` : ''));

async function openApp(app: LabApp, from?: Element) {
	held.value = undefined;
	opened.value = app;
	await nextTick();
	appScreen.value!.open(from);
}

const iconOf = (event: Event) => (event.currentTarget as Element).querySelector('span')!;

function press(item: ShelfItem, event: Event) {
	if (item === 'more') shelf.expanded.value = true;
	else if (item === 'readme') readmeScreen.value!.open(iconOf(event));
	else openApp(findApp(props.apps, item), iconOf(event));
}

const holdMs = 450;
let holdTimer = 0;
let justHeld = false;

function startHold(item: ShelfItem, event: PointerEvent) {
	justHeld = false;
	if (item === 'more' || item === 'readme' || event.pointerType === 'mouse') return;
	const from = iconOf(event).getBoundingClientRect();
	holdTimer = window.setTimeout(() => {
		justHeld = true;
		navigator.vibrate?.(10);
		held.value = { app: findApp(props.apps, item), from };
	}, holdMs);
}

const endHold = () => clearTimeout(holdTimer);

// Lifting the finger after a hold is not a tap.
function swallowHeldTap(event: Event) {
	if (!justHeld) return;
	justHeld = false;
	event.stopPropagation();
}

function showProjects() {
	shelf.reset();
	scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' });
}

const dock = computed<DockItem[][]>(() => {
	const text = props.copy.dock;
	return [
		[
			{ id: 'home', label: text.home, icon: 'house', href: props.homeUrl },
			{ id: 'projects', label: text.projects, icon: 'folder-open', badge: playground.total, state: 'open', press: showProjects },
			{ id: 'readme', label: text.readme, icon: 'file-text', press: (event) => readmeScreen.value!.open(iconOf(event)) },
			{ id: 'github', label: text.github, icon: 'github', href: links.github },
			{ id: 'cv', label: text.cv, icon: 'file-down', href: cvUrl, download: true },
		],
	];
});
</script>

<template>
	<main class="flex flex-col gap-3.5">
		<LabPhoneSearch :shelf="shelf" :copy="copy" />
		<LabEmpty v-if="!items.length" :shelf="shelf" :text="copy.finder" />
		<LabIconGrid v-else :still="Boolean(shelf.query.value)" class="grid grid-cols-[repeat(auto-fill,72px)] justify-between gap-y-3 pt-1 xs:grid-cols-[repeat(auto-fill,80px)]" @click.capture="swallowHeldTap" @contextmenu.prevent>
			<li v-for="item in items" :key="item">
				<LabAppIcon
					:item="item"
					:app="findApp(apps, item)"
					:more-label="fill(copy.finder.more, { count: hiddenCount })"
					:statuses="copy.finder.statuses"
					class="touch-manipulation select-none [-webkit-touch-callout:none]"
					@click="press(item, $event)"
					@pointerdown="startHold(item, $event)"
					@pointerup="endHold"
					@pointercancel="endHold"
					@pointerleave="endHold"
				/>
			</li>
		</LabIconGrid>
		<LabPhoneWidgets v-if="!shelf.filtered.value" :recent="opened" :copy="copy" @open="(from) => openApp(opened, from)" />
	</main>
	<LabPhoneHold v-if="held" :key="held.app.slug" v-bind="held" :copy="copy" @open="openApp(held.app)" @close="held = undefined" />
	<LabDock phone :label="copy.dock.label" :groups="dock" />
	<LabPhoneScreen ref="appScreen" :title="`${opened.slug}.app`" :meta="position" :back="copy.phone.back" title-id="lab-app-title">
		<LabAppInfo :app="opened" :text="copy.detail" title-id="lab-app-title" />
		<template #actions>
			<LabLink v-if="opened.site" :href="`https://${opened.site}`" variant="primary" size="touch" icon="arrow-up-right" class="flex-1">{{ copy.detail.visit }}</LabLink>
			<LabLink :href="opened.code" :variant="opened.site ? 'secondary' : 'primary'" size="touch" leading-icon="github" :class="!opened.site && 'flex-1'">{{ copy.detail.codeShort }}</LabLink>
		</template>
	</LabPhoneScreen>
	<LabPhoneScreen ref="readmeScreen" title="README.md" :back="copy.phone.back" title-id="lab-readme-title">
		<LabReadmeText :copy="copy" :tips="copy.readme.phoneTips" title-id="lab-readme-title" />
	</LabPhoneScreen>
</template>
