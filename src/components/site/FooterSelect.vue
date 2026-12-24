<script setup lang="ts">
import { prefetch } from 'astro:prefetch';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';

export type SelectOption = { value: string; label: string; code?: string; href?: string };

const props = defineProps<{
	name: string;
	label: string;
	options: SelectOption[];
	value: string;
	syncAttribute?: string;
}>();

const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const list = ref<HTMLUListElement>();
const open = ref(false);
const selected = ref(props.value);
const active = ref(0);
const id = useId();
const current = computed(() => props.options.find(({ value }) => value === selected.value) ?? props.options[0]);
const indexOf = (value: string) => Math.max(0, props.options.findIndex((option) => option.value === value));

function show() {
	active.value = indexOf(selected.value);
	open.value = true;
	props.options.forEach(({ href }) => href && prefetch(href));
	nextTick(() => list.value?.focus());
}

function close(refocus: boolean) {
	if (!open.value) return;
	open.value = false;
	if (refocus) trigger.value?.focus();
}

function choose(option: SelectOption) {
	const changed = option.value !== selected.value;
	selected.value = option.value;
	close(true);
	if (changed) root.value?.dispatchEvent(new CustomEvent('select-change', { bubbles: true, detail: { value: option.value, href: option.href } }));
}

function onTriggerKey(event: KeyboardEvent) {
	if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
	event.preventDefault();
	show();
}

function onListKey(event: KeyboardEvent) {
	const last = props.options.length - 1;
	const moves: Record<string, () => number> = {
		ArrowDown: () => Math.min(last, active.value + 1),
		ArrowUp: () => Math.max(0, active.value - 1),
		Home: () => 0,
		End: () => last,
	};
	if (moves[event.key]) {
		event.preventDefault();
		active.value = moves[event.key]();
	} else if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault();
		choose(props.options[active.value]);
	} else if (event.key === 'Escape') {
		event.preventDefault();
		close(true);
	} else if (event.key === 'Tab') {
		close(false);
	}
}

function onPointerDown(event: PointerEvent) {
	if (!root.value?.contains(event.target as Node)) close(false);
}

let observer: MutationObserver | undefined;

onMounted(() => {
	document.addEventListener('pointerdown', onPointerDown);
	const attribute = props.syncAttribute;
	if (!attribute) return;
	const sync = () => (selected.value = document.documentElement.getAttribute(attribute) ?? props.value);
	sync();
	observer = new MutationObserver(sync);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
});

onBeforeUnmount(() => {
	document.removeEventListener('pointerdown', onPointerDown);
	observer?.disconnect();
});
</script>

<template>
	<div ref="root" class="relative" :data-select="name">
		<button
			ref="trigger"
			type="button"
			aria-haspopup="listbox"
			:aria-expanded="open"
			:aria-controls="`${id}-list`"
			:aria-label="`${label}: ${current.label}`"
			:class="['group/select flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition-[background-color,outline-color] duration-150 ease-out rim hover:bg-bg-subtle', open ? 'rim-ink' : 'rim-border-strong hover:rim-faint']"
			@click="open ? close(true) : show()"
			@keydown="onTriggerKey"
		>
			<span class="grid size-3.75 place-items-center text-muted transition-colors duration-150 group-hover/select:text-success-text"><slot name="icon" /></span>
			<span class="flex-1 text-14 font-medium text-ink">{{ current.label }}</span>
			<svg class="size-3.5 text-faint" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path v-if="open" d="m18 15-6-6-6 6" />
				<template v-else><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></template>
			</svg>
		</button>

		<Transition
			enter-active-class="transition-[opacity,scale,translate] duration-200 ease-out motion-reduce:transition-opacity"
			enter-from-class="opacity-0 motion-safe:-translate-y-1 motion-safe:scale-97"
			leave-active-class="transition-opacity duration-150 ease-out"
			leave-to-class="opacity-0"
		>
			<ul
				v-show="open"
				:id="`${id}-list`"
				ref="list"
				role="listbox"
				tabindex="-1"
				:aria-label="label"
				:aria-activedescendant="`${id}-${active}`"
				class="absolute inset-x-0 top-[calc(100%+6px)] z-10 flex origin-top flex-col rounded-lg border border-border-strong bg-bg p-0.75 shadow-[0_4px_12px_#0f234b12] outline-none"
				@keydown="onListKey"
				@focusout="(event) => !root?.contains(event.relatedTarget as Node) && close(false)"
			>
				<li
					v-for="(option, index) in options"
					:id="`${id}-${index}`"
					:key="option.value"
					role="option"
					:aria-selected="option.value === selected"
					:class="['flex cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2', index === active && 'bg-bg-muted']"
					@click="choose(option)"
					@pointermove="active = index"
				>
					<span v-if="option.code" class="font-mono text-11 text-faint">{{ option.code }}</span>
					<span v-else class="grid size-3.75 place-items-center text-faint"><slot :name="`item-${option.value}`" /></span>
					<span class="flex-1 text-14 font-medium text-ink">{{ option.label }}</span>
					<svg v-if="option.value === selected" class="size-3.5 text-ink-strong" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M20 6 9 17l-5-5" />
					</svg>
				</li>
			</ul>
		</Transition>
	</div>
</template>
