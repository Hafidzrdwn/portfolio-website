<script setup lang="ts">
import { playground } from '../../data/playground';
import { fill, statusFill, tileTone, type LabApp, type LabCopy } from '../../lib/lab';
import type { ShelfItem } from '../../lib/lab-shelf';
import LabIcon from './LabIcon.vue';

const props = defineProps<{ item: ShelfItem; app?: LabApp; text: LabCopy['finder']; hiddenCount: number; selected?: boolean }>();

const special = { more: { icon: 'folder', tile: 'folder' }, up: { icon: 'folder-up', tile: 'folder' }, readme: { icon: 'file-text', tile: 'file' } } as const;
const folder = playground.folders.find(({ key }) => key === props.item);
const look = props.app ?? (folder ? { icon: folder.icon, tile: 'folder' as const } : special[props.item as keyof typeof special]);
const names: Record<string, () => string> = { more: () => fill(props.text.more, { count: props.hiddenCount }), up: () => '..', readme: () => 'README.md' };
const name = () => folder?.label ?? names[props.item]?.() ?? props.item;
</script>

<template>
	<button type="button" :title="name()" :aria-pressed="selected" class="group/icon flex w-18 flex-col items-center gap-1.5 outline-none xs:w-20 lg:w-24.5">
		<span :class="['rounded-2xl p-1 group-focus-visible/icon:outline-2 group-focus-visible/icon:outline-ink-strong', selected && 'bg-glass-sep']">
			<span
				:data-picked="selected ? '' : undefined"
				:class="[
					'relative grid size-14.5 place-items-center rounded-panel rim rim-border transition-[scale] duration-150 ease-out motion-safe:group-active/icon:scale-94',
					tileTone[look.tile],
				]"
			>
				<LabIcon :name="look.icon" class="size-6.5" />
				<span v-if="app" :class="['absolute -top-0.75 left-11.25 size-3.5 rounded-xs inset-ring-2 inset-ring-bg', statusFill[app.status]]" />
			</span>
		</span>
		<span
			:class="[
				'line-clamp-3 max-w-full rounded-xs px-1.5 text-center max-lg:px-1 max-lg:tracking-[-0.3px] max-xs:px-0.5 max-xs:tracking-[-0.5px] py-0.5 font-mono text-11 font-medium max-lg:leading-[15px] lg:max-w-27 lg:text-12',
				selected ? 'bg-ink-strong text-bg' : 'bg-bg text-ink-strong',
			]"
		>
			<template v-for="(part, index) in name().split(/(?<=_)/)" :key="part"><wbr v-if="index" />{{ part }}</template>
		</span>
		<span v-if="app" class="sr-only">, {{ text.statuses[app.status] }}</span>
		<span v-else-if="item === 'up'" class="sr-only">{{ text.heading }}</span>
	</button>
</template>
