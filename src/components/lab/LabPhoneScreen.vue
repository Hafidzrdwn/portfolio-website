<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { setScrollLocked } from '@/lib/site/scroll';
import LabIcon from './LabIcon.vue';

defineProps<{ title: string; meta?: string; back: string; titleId: string }>();

const dialog = ref<HTMLDialogElement>();
// The screen grows out of the icon that was tapped.
const origin = ref('50% 50%');

function open(from?: Element) {
	if (from) {
		const { left, top, width, height } = from.getBoundingClientRect();
		origin.value = `${left + width / 2}px ${top + height / 2}px`;
	}
	dialog.value!.style.transformOrigin = origin.value;
	dialog.value!.showModal();
	setScrollLocked(true);
}

// Turning a tablet to landscape shows the desktop lab, and a hidden modal would freeze it.
let desktop: MediaQueryList;
const closeOnDesktop = () => desktop.matches && dialog.value?.close();

onMounted(() => {
	desktop = matchMedia('(width >= 64rem)');
	desktop.addEventListener('change', closeOnDesktop);
});
onBeforeUnmount(() => {
	desktop.removeEventListener('change', closeOnDesktop);
	if (dialog.value?.open) setScrollLocked(false);
});
defineExpose({ open });
</script>

<template>
	<dialog
		ref="dialog"
		:aria-labelledby="titleId"
		class="m-0 size-full max-h-none max-w-none flex-col bg-bg text-ink opacity-0 transition-[opacity,scale,display,overlay] transition-discrete duration-200 ease-out open:flex open:opacity-100 open:duration-300 open:ease-[cubic-bezier(0.23,1,0.32,1)] motion-safe:scale-85 motion-safe:open:scale-100 lg:hidden starting:open:opacity-0 motion-safe:starting:open:scale-85"
		@close="setScrollLocked(false)"
	>
		<div class="border-b border-border bg-bg-subtle pt-2.5">
			<div class="flex h-10 items-center px-3.5">
				<button type="button" class="flex items-center gap-1 rounded-lg bg-bg py-1.5 pr-2.5 pl-1.5 text-13 leading-4 font-semibold text-ink-strong rim rim-border" @click="dialog?.close()">
					<LabIcon name="chevron-left" class="size-4" />
					{{ back }}
				</button>
				<p class="flex-1 truncate px-2 text-center font-mono text-12 font-medium text-muted">{{ title }}</p>
				<p class="min-w-9 text-right font-mono text-11 text-faint">{{ meta }}</p>
			</div>
		</div>
		<div class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 pt-5 pb-4">
			<slot />
		</div>
		<div v-if="$slots.actions" class="flex gap-2.5 border-t border-border px-5 pt-3 pb-7">
			<slot name="actions" />
		</div>
	</dialog>
</template>
