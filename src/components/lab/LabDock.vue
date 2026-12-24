<script lang="ts">
export interface DockItem {
	id: string;
	label: string;
	icon: string;
	href?: string;
	download?: boolean;
	badge?: number;
	tile?: string;
	// Shown on screen, or put away but still running.
	state?: 'open' | 'minimized';
	press?: (event: Event) => void;
}
</script>

<script setup lang="ts">
import LabIcon from './LabIcon.vue';

defineProps<{ label: string; groups: DockItem[][]; phone?: boolean }>();
</script>

<template>
	<nav
		:aria-label="label"
		:class="[
			'flex items-start rounded-sheet bg-glass pt-3 pb-1.5 backdrop-blur-[14px]',
			phone
				? 'fixed inset-x-3.5 bottom-1.5 mx-auto max-w-90.5 justify-between px-2.5 shadow-[0_10px_30px_#0000001f] rim rim-glass-rim'
				: 'absolute bottom-4 left-1/2 z-20 -translate-x-1/2 gap-1.5 px-3.5 shadow-[0_12px_40px_#0000001f] rim rim-glass-rim/70',
		]"
	>
		<template v-for="(items, index) in groups" :key="index">
			<span v-if="index > 0" class="h-12 w-px bg-glass-sep" aria-hidden="true" />
			<component
				:is="item.href ? 'a' : 'button'"
				v-for="item in items"
				:key="item.id"
				:href="item.href"
				:download="item.download || undefined"
				:type="item.href ? undefined : 'button'"
				:title="item.label"
				:class="['group/dock flex flex-col items-center gap-1', phone ? 'w-13 xs:w-15.5' : 'w-16']"
				@click="item.press?.($event)"
			>
				<span
					:data-dock="item.id"
					:class="[
						'relative grid size-12 place-items-center rounded-xl rim rim-border transition-[scale,translate] duration-150 ease-out motion-safe:group-hover/dock:-translate-y-1 motion-safe:group-active/dock:translate-y-0 motion-safe:group-active/dock:scale-94',
						item.tile ?? (item.state === 'open' ? 'bg-ink-strong text-bg' : 'bg-bg text-ink'),
					]"
				>
					<LabIcon :name="item.icon" class="size-5.5" />
					<span v-if="item.badge" class="absolute -top-1.5 left-8 flex h-5 items-center rounded-lg bg-success px-1.5 font-mono text-11 font-semibold text-on-success inset-ring-2 inset-ring-bg">{{ item.badge }}</span>
				</span>
				<span :class="['max-w-full truncate text-11', item.state === 'open' ? 'font-semibold text-ink-strong' : 'font-medium text-muted']">{{ item.label }}</span>
				<span :class="['h-0.75 rounded-full', item.state === 'minimized' ? 'w-1.5 bg-faint' : 'w-3.5', item.state === 'open' && 'bg-success']" aria-hidden="true" />
			</component>
		</template>
	</nav>
</template>
