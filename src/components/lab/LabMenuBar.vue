<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { playground } from '../../data/playground';
import { fill, type LanguageLink } from '../../lib/lab';
import { pick, randomApp, useLab, type LabProps } from '../../lib/lab-session';
import LabIcon from './LabIcon.vue';
import LabKey from './LabKey.vue';
import LabModeSwitch from './LabModeSwitch.vue';
import LabMenu, { type MenuItem } from './LabMenu.vue';

const props = defineProps<{ homeUrl: string; themes: LabProps['themes']; languages: LanguageLink[]; lang: string; modKey: string }>();

const { apps, copy, desk, shell, opened, openApp, showCategory, focusSearch, focusTerminal } = useLab();
const menu = copy.menu;
const summary = fill(menu.summary, { total: playground.total, live: playground.statuses.live });
const openMenu = ref<string>();
const theme = ref('');

watch(openMenu, () => (theme.value = document.documentElement.dataset.themePref ?? 'light'));

function showCommands() {
	focusTerminal();
	shell.run('help');
}

const modeIcons = { tiled: 'layout-panel-left', free: 'app-window' };
const themeIcons = { light: 'sun', dark: 'moon', system: 'monitor' };
const menus = computed<{ name: string; groups: MenuItem[][] }[]>(() => [
	{
		name: menu.projects,
		groups: [
			[
				{ label: copy.finder.heading, icon: 'layout-grid', run: () => showCategory(undefined) },
				...playground.categories.map(({ key, label, icon }) => ({ label, icon, run: () => showCategory(key) })),
			],
			playground.folders.map(({ key, label, icon }) => ({ label, icon, run: () => showCategory(key) })),
			[{ label: menu.random, icon: 'shuffle', run: () => openApp(randomApp(apps, opened.value).slug) }],
		],
	},
	{
		name: menu.view,
		groups: [
			(['light', 'dark', 'system'] as const).map((key) => ({ label: props.themes[key], icon: themeIcons[key], checked: theme.value === key, run: () => pick('theme', key) })),
			props.languages.map(({ lang, label, href }) => ({ label, icon: 'languages', checked: lang === props.lang, link: { href, lang } })),
			[
				...(['tiled', 'free'] as const).map((key) => ({ label: copy.modes[key], icon: modeIcons[key], checked: desk.mode.value === key, run: () => desk.setMode(key) })),
				{ label: menu.tidy, icon: 'rotate-ccw', run: desk.tidy },
			],
		],
	},
	{
		name: menu.help,
		groups: [
			[
				{ label: menu.shortcuts, icon: 'keyboard', run: () => desk.open('help') },
				{ label: menu.commands, icon: 'terminal', run: showCommands },
				{ label: 'README.md', icon: 'file-text', run: () => desk.open('readme') },
			],
		],
	},
]);

const bars = ref<InstanceType<typeof LabMenu>[]>([]);

function step(by: number) {
	const at = menus.value.findIndex(({ name }) => name === openMenu.value);
	if (at >= 0) bars.value.at((at + by) % menus.value.length)!.show();
}

// With one menu open, moving to the next name opens that one.
function hover(index: number) {
	if (openMenu.value && openMenu.value !== menus.value[index].name) bars.value[index].show();
}
</script>

<template>
	<header class="absolute inset-x-0 top-0 z-20 flex h-9.5 items-center justify-between border-b border-glass-line bg-glass pr-2.5 pl-2 backdrop-blur-[14px]">
		<div class="flex items-center gap-4.5 text-13">
			<a data-lab-home data-astro-prefetch="load" :href="homeUrl" class="flex items-center gap-1.5 rounded-md bg-ink-strong py-1 pr-3 pl-2 font-semibold text-bg">
				<LabIcon name="arrow-left" class="size-3.5" />
				{{ menu.back }}
			</a>
			<span class="flex items-end gap-px font-display text-16 font-bold" aria-hidden="true">
				<span class="text-ink-strong">h</span>
				<span class="text-faint">r</span>
				<span class="pb-1 pl-px"><span class="block size-1.25 rounded-2xs bg-success"></span></span>
			</span>
			<p class="font-bold text-ink-strong">{{ menu.app }}</p>
			<div class="-ml-2.25 flex" @keydown.right.prevent="step(1)" @keydown.left.prevent="step(-1)">
				<LabMenu
					v-for="({ name, groups }, index) in menus"
					:key="name"
					ref="bars"
					:open="openMenu === name"
					:label="name"
					:groups="groups"
					:data-select="name === menu.view ? 'theme' : undefined"
					@update:open="(open) => (open ? (openMenu = name) : openMenu === name && (openMenu = undefined))"
					@pointerenter="hover(index)"
				/>
			</div>
		</div>
		<div class="flex items-center gap-4.5 pr-2">
			<p class="text-13 font-medium text-muted">{{ summary }}</p>
			<LabModeSwitch />
			<button type="button" :aria-label="`${menu.search}, ${modKey} K`" class="flex items-center gap-1.5 text-ink" @click="focusSearch">
				<LabIcon name="search" class="size-3.5" />
				<LabKey>{{ modKey }} K</LabKey>
			</button>
			<slot />
		</div>
	</header>
</template>
