<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ActivityCopy } from '@/lib/activity/activity';
import { useMenu } from '@/lib/ui/menu';

const props = defineProps<{ years: { year: number; total: number }[]; copy: ActivityCopy }>();
const picked = defineModel<number>({ required: true });

const pillCount = 3;
const recent = computed(() => props.years.slice(0, pillCount));
const older = computed(() => props.years.slice(pillCount));
// The last segment names the older year that was picked, or the first one on offer.
const olderYear = computed(() => older.value.find(({ year }) => year === picked.value)?.year ?? older.value[0]?.year);
const segments = computed(() => recent.value.length + (older.value.length ? 1 : 0));
const position = computed(() => {
	const at = recent.value.findIndex(({ year }) => year === picked.value);
	return at < 0 ? pillCount : at;
});

const root = ref<HTMLElement>();
const trigger = ref<HTMLElement>();
const list = ref<HTMLElement>();
const open = ref(false);
const { show, hide, onKey } = useMenu({ root, trigger, list, open });

function choose(year: number) {
	picked.value = year;
	hide();
}

const slide = 'duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none';
const segment = (active: boolean) => [
	'relative flex w-full items-center justify-center gap-1 rounded-sm px-2.5 py-1.5 font-mono text-12 font-medium transition-colors sm:py-1',
	slide,
	active ? 'text-on-inverse' : 'text-muted hover:text-ink-strong',
];
</script>

<template>
	<div class="rounded-md p-0.5 rim rim-border-strong">
		<div class="relative grid auto-cols-fr grid-flow-col" role="group" :aria-label="copy.yearLabel">
			<span :class="['absolute inset-y-0 left-0 rounded-sm bg-inverse transition-[translate]', slide]" :style="{ width: `${100 / segments}%`, translate: `${position * 100}% 0` }" aria-hidden="true"></span>
			<button v-for="{ year } in recent" :key="year" type="button" :aria-pressed="year === picked" :class="segment(year === picked)" @click="picked = year">{{ year }}</button>
			<div v-if="older.length" ref="root" class="relative">
				<button
					ref="trigger"
					type="button"
					aria-haspopup="menu"
					:aria-expanded="open"
					:aria-label="`${copy.olderYears}, ${olderYear}`"
					:class="segment(position === pillCount)"
					@click="open ? hide() : show()"
					@keydown.down.prevent="show"
				>
					{{ olderYear }}
					<svg :class="['size-3 transition-[rotate] duration-150 ease-out motion-reduce:transition-none', open && 'rotate-180']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
				</button>
				<Transition
					enter-active-class="transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-opacity"
					enter-from-class="opacity-0 motion-safe:scale-97"
					leave-active-class="transition-opacity duration-100 ease-out"
					leave-to-class="opacity-0"
				>
					<div v-if="open" ref="list" role="menu" :aria-label="copy.olderYears" class="absolute top-[calc(100%+8px)] right-0 z-20 min-w-44 origin-top-right rounded-lg border border-border-strong bg-bg p-1 shadow-[0_12px_32px_#00000024]" @keydown="onKey">
						<button
							v-for="{ year, total } in older"
							:key="year"
							type="button"
							role="menuitemradio"
							:aria-checked="year === picked"
							tabindex="-1"
							class="flex w-full items-baseline justify-between gap-5 rounded-sm px-2.5 py-2 text-left font-mono text-13 font-medium text-ink focus:bg-bg-muted focus:text-ink-strong focus:outline-none aria-checked:text-success-text"
							@pointermove="($event.currentTarget as HTMLElement).focus()"
							@click="choose(year)"
						>
							{{ year }}
							<span class="font-sans text-12 font-normal whitespace-nowrap text-muted">{{ copy.count.many.replace('{count}', String(total)) }}</span>
						</button>
					</div>
				</Transition>
			</div>
		</div>
	</div>
</template>
