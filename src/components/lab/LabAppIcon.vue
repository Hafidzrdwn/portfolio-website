<script setup lang="ts">
import { statusFill, tileTone, type LabApp } from '../../lib/lab';
import type { ShelfItem } from '../../lib/lab-shelf';
import LabIcon from './LabIcon.vue';

const props = defineProps<{ item: ShelfItem; app?: LabApp; moreLabel: string; statuses: Record<LabApp['status'], string>; selected?: boolean }>();

const special = { more: { icon: 'folder', tile: 'folder' }, readme: { icon: 'file-text', tile: 'file' } } as const;
const look = props.app ?? special[props.item as keyof typeof special];
const name = () => (props.item === 'more' ? props.moreLabel : props.item === 'readme' ? 'README.md' : props.item);
</script>

<template>
	<button type="button" :title="name()" :aria-pressed="selected" class="group/icon flex w-18 flex-col items-center gap-1.5 outline-none xs:w-20 lg:w-24.5">
		<span :class="['rounded-2xl p-1 group-focus-visible/icon:outline-2 group-focus-visible/icon:outline-ink-strong', selected && 'bg-glass-sep']">
			<span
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
				'max-w-full truncate rounded-xs px-1.5 py-0.5 font-mono text-11 font-medium max-lg:leading-[15px] lg:max-w-27 lg:text-12',
				selected ? 'bg-ink-strong text-bg' : 'bg-bg text-ink-strong',
			]"
		>
			{{ name() }}
		</span>
		<span v-if="app" class="sr-only">, {{ statuses[app.status] }}</span>
	</button>
</template>
