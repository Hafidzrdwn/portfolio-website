<script lang="ts">
export interface MenuItem {
	label: string;
	icon?: string;
	checked?: boolean;
	link?: { href: string; lang: string };
	run?: () => void;
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import LabIcon from './LabIcon.vue';

defineProps<{ label: string; groups: MenuItem[][]; alignRight?: boolean }>();
const open = defineModel<boolean>('open', { default: false });

const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const list = ref<HTMLElement>();
const entries = () => [...list.value!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];

async function show() {
	open.value = true;
	await nextTick();
	(list.value?.querySelector<HTMLElement>('[aria-checked="true"]') ?? entries()[0]).focus();
}

function hide() {
	open.value = false;
	trigger.value?.focus();
}

function choose(item: MenuItem) {
	hide();
	item.run?.();
}

function onKey(event: KeyboardEvent) {
	if (event.key === 'Tab') return void (open.value = false);
	const all = entries();
	const at = all.indexOf(document.activeElement as HTMLElement);
	const moves: Record<string, () => void> = {
		ArrowDown: () => all[(at + 1) % all.length].focus(),
		ArrowUp: () => all.at(at - 1)!.focus(),
		Home: () => all[0].focus(),
		End: () => all.at(-1)!.focus(),
		Escape: hide,
	};
	if (!moves[event.key]) return;
	event.preventDefault();
	moves[event.key]();
}

const onPointerDown = (event: PointerEvent) => {
	if (open.value && !root.value?.contains(event.target as Node)) open.value = false;
};
onMounted(() => document.addEventListener('pointerdown', onPointerDown));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown));
defineExpose({ show });
</script>

<template>
	<div ref="root" class="relative">
		<button
			ref="trigger"
			type="button"
			aria-haspopup="menu"
			:aria-expanded="open"
			:aria-label="$slots.default ? label : undefined"
			:class="$slots.default ? 'flex items-center gap-1 text-13 font-medium text-ink' : ['rounded-md px-2.25 py-1 font-medium text-ink', open && 'bg-glass-sep']"
			@click="open ? hide() : show()"
			@keydown.down.prevent="show"
		>
			<slot>{{ label }}</slot>
		</button>
		<Transition leave-active-class="transition-opacity duration-100 ease-out" leave-to-class="opacity-0">
			<div
				v-if="open"
				ref="list"
				role="menu"
				:aria-label="label"
				:class="['absolute top-[calc(100%+6px)] z-30 min-w-44 rounded-lg border border-border-strong bg-bg p-1 shadow-[0_12px_32px_#00000024]', alignRight ? 'right-0' : 'left-0']"
				@keydown="onKey"
			>
				<div v-for="(items, index) in groups" :key="index" role="group" :class="index > 0 && 'mt-1 border-t border-border pt-1'">
					<component
						:is="item.link ? 'a' : 'button'"
						v-for="item in items"
						:key="item.label"
						:type="item.link ? undefined : 'button'"
						:href="item.link?.href"
						:hreflang="item.link?.lang"
						:aria-current="item.link && item.checked ? 'page' : undefined"
						:role="item.checked === undefined ? 'menuitem' : 'menuitemradio'"
						:aria-checked="item.checked"
						tabindex="-1"
						class="flex w-full items-center gap-2.5 rounded-sm px-2.5 py-1.75 text-left text-13 font-medium whitespace-nowrap text-ink focus:bg-bg-muted focus:text-ink-strong focus:outline-none"
						@pointermove="($event.currentTarget as HTMLElement).focus()"
						@click="choose(item)"
					>
						<LabIcon v-if="item.icon" :name="item.icon" class="size-3.75 text-muted" />
						<span class="flex-1">{{ item.label }}</span>
						<LabIcon v-if="item.checked" name="check" class="size-3.5 text-success-text" />
					</component>
				</div>
			</div>
		</Transition>
	</div>
</template>
