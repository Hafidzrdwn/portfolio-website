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
import { ref } from 'vue';
import { useMenu } from '../../lib/menu';
import LabIcon from './LabIcon.vue';

defineProps<{ label: string; groups: MenuItem[][]; alignRight?: boolean }>();
const open = defineModel<boolean>('open', { default: false });

const root = ref<HTMLElement>();
const trigger = ref<HTMLButtonElement>();
const list = ref<HTMLElement>();
const { show, hide, onKey } = useMenu({ root, trigger, list, open });

function choose(item: MenuItem) {
	hide();
	item.run?.();
}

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
