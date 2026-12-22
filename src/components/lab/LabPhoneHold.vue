<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { LabApp, LabCopy } from '../../lib/lab';
import LabIcon from './LabIcon.vue';

const props = defineProps<{ app: LabApp; from: DOMRect; copy: LabCopy }>();
const emit = defineEmits<{ open: []; close: [] }>();

const root = ref<HTMLElement>();
const width = 176;
const height = 92;
const margin = 14;

// Below the icon, or above it when the dock is in the way.
const place = computed(() => {
	const center = props.from.left + props.from.width / 2;
	const left = Math.min(innerWidth - width - margin, Math.max(margin, center - width / 2));
	const above = props.from.bottom + height + 110 > innerHeight;
	const top = above ? props.from.top - height - 8 : props.from.bottom + 8;
	return { left: `${left}px`, top: `${top}px`, width: `${width}px`, transformOrigin: `${center - left}px ${above ? '100%' : '0%'}` };
});

const close = () => emit('close');
const closeOutside = (event: Event) => !root.value?.contains(event.target as Node) && close();

onMounted(() => {
	document.addEventListener('pointerdown', closeOutside);
	addEventListener('scroll', close, { passive: true });
});
onBeforeUnmount(() => {
	document.removeEventListener('pointerdown', closeOutside);
	removeEventListener('scroll', close);
});
</script>

<template>
	<div
		ref="root"
		role="group"
		:aria-label="app.slug"
		:style="place"
		class="fixed z-10 rounded-xl border border-border-strong bg-bg p-1 shadow-[0_16px_40px_#00000033] transition-[opacity,scale] duration-150 ease-out starting:opacity-0 motion-safe:starting:scale-90"
	>
		<button type="button" class="flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-14 font-medium text-ink-strong active:bg-bg-muted" @click="emit('open')">
			<LabIcon name="app-window" class="size-4 text-muted" />
			{{ copy.phone.open }}
		</button>
		<a :href="app.code" target="_blank" rel="noopener" class="flex h-10 items-center gap-2.5 rounded-lg px-3 text-14 font-medium text-ink-strong active:bg-bg-muted" @click="close">
			<LabIcon name="github" class="size-4 text-muted" />
			{{ copy.detail.code }}
		</a>
	</div>
</template>
