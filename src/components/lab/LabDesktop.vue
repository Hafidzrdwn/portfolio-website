<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { cvUrl, links } from '../../data/links';
import { playground } from '../../data/playground';
import { openTab, tileTone } from '../../lib/lab';
import type { WindowId } from '../../lib/lab-desk';
import { findApp, provideLab, type LabProps } from '../../lib/lab-session';
import LabDetail from './LabDetail.vue';
import LabDock, { type DockItem } from './LabDock.vue';
import LabFinder from './LabFinder.vue';
import LabGutters from './LabGutters.vue';
import LabHelp from './LabHelp.vue';
import LabMenuBar from './LabMenuBar.vue';
import LabReadme from './LabReadme.vue';
import LabTerminal from './LabTerminal.vue';

const props = defineProps<LabProps>();
const { desk, shelf, opened, selected, focusSearch, focusTerminal } = provideLab(props);
const { windows, front } = desk;
const finder = ref<InstanceType<typeof LabFinder>>();
const modKey = ref('⌘');

const stateOf = (id: WindowId) => (windows[id].shown === 'closed' ? undefined : windows[id].shown);
const dock = computed<DockItem[][]>(() => {
	const text = props.copy.dock;
	const { slug, icon, tile } = opened.value;
	const minimizedApp: DockItem = { id: 'app', label: slug, icon, tile: tileTone[tile], state: 'minimized', press: () => desk.open('app') };
	return [
		[{ id: 'home', label: text.home, icon: 'house', href: props.homeUrl }],
		[
			{ id: 'finder', label: text.projects, icon: 'folder-open', badge: playground.total, state: stateOf('finder'), press: () => desk.toggle('finder') },
			{ id: 'terminal', label: text.terminal, icon: 'square-terminal', state: stateOf('terminal'), press: () => (front.value === 'terminal' ? desk.minimize('terminal') : focusTerminal()) },
			{ id: 'readme', label: text.readme, icon: 'file-text', state: stateOf('readme'), press: () => desk.toggle('readme') },
			...(windows.app.shown === 'minimized' ? [minimizedApp] : []),
		],
		[
			{ id: 'github', label: text.github, icon: 'github', href: links.github },
			{ id: 'cv', label: text.cv, icon: 'file-down', href: cvUrl, download: true },
		],
	];
});

function openCode() {
	const slug = shelf.shown.value.find((app) => app.slug === selected.value)?.slug ?? opened.value.slug;
	openTab(findApp(props.apps, slug).code);
}

function onKey(event: KeyboardEvent) {
	if (event.defaultPrevented) return;
	const { key, target } = event;
	const act = (action: () => void) => {
		event.preventDefault();
		action();
	};
	if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === 'k') return act(focusSearch);
	const element = target as HTMLElement;
	if (event.metaKey || event.ctrlKey || event.altKey || element.matches('input')) return;
	const floating = (['readme', 'help'] as const).filter((id) => windows[id].shown === 'open').sort((a, b) => desk.order.value.indexOf(b) - desk.order.value.indexOf(a))[0];
	if (key === 'Escape' && floating) return act(() => desk.close(floating));
	if (key.toLowerCase() === 'g') return act(openCode);
	if (windows.finder.shown !== 'open' || floating) return;
	if (key.startsWith('Arrow')) return act(() => finder.value?.move(key));
	if (key === 'Enter' && !element.closest('button, a')) act(() => finder.value?.openSelected());
}

onMounted(() => {
	if (!/Mac|iPhone|iPad/.test(navigator.platform)) modKey.value = 'Ctrl';
	document.addEventListener('keydown', onKey);
});
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<template>
	<LabMenuBar :home-url="homeUrl" :themes="themes" :languages="languages" :lang="lang" :mod-key="modKey"><slot /></LabMenuBar>
	<main class="absolute inset-0 isolate">
		<LabGutters />
		<LabFinder ref="finder" :mod-key="modKey" />
		<LabDetail />
		<LabTerminal />
		<LabReadme />
		<LabHelp :mod-key="modKey" />
	</main>
	<LabDock :label="copy.dock.label" :groups="dock" />
</template>
