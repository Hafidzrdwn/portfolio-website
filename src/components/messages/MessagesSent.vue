<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { Lang } from '@/i18n';
import type { MessagesCopy } from '@/lib/messages/messages';
import MessagesReceipt from './MessagesReceipt.vue';

defineProps<{ alias: string; receipt: string; copy: MessagesCopy['form']; lang: Lang }>();
defineEmits<{ again: [] }>();

const title = ref<HTMLElement>();
onMounted(() => title.value?.focus({ preventScroll: true }));
</script>

<template>
	<div class="relative flex flex-col items-center gap-5 text-center transition-[opacity,translate] delay-200 duration-300 ease-out motion-reduce:transition-opacity starting:opacity-0 motion-safe:starting:translate-y-3">
		<svg class="size-14 rounded-full bg-success p-3.5 text-on-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" class="check" /></svg>
		<div class="flex flex-col gap-2">
			<h2 ref="title" tabindex="-1" class="font-display text-28 leading-tight font-semibold text-paper outline-none">{{ copy.sent.title }}</h2>
			<p class="text-15 text-night-muted">{{ copy.sent.as }}</p>
			<p class="font-display text-24 leading-tight font-semibold text-balance text-success">{{ alias }}</p>
			<p class="max-w-80 text-14 leading-[1.6] text-night-muted">{{ copy.sent.note }}</p>
		</div>
		<!-- The card is dark in both themes. -->
		<div data-theme="dark" class="flex flex-col gap-4 rounded-xl p-4 rim rim-night-line">
			<p class="text-14 leading-[1.6] text-pretty text-night-muted">{{ copy.receipt.lead }}</p>
			<MessagesReceipt class="justify-center" :receipt="receipt" :copy="copy.receipt" :lang="lang" />
		</div>
		<button type="button" class="rounded-lg px-4 py-2.5 text-14 font-medium text-paper transition-[scale,background-color] duration-150 ease-out rim rim-night-line hover:bg-night-fill motion-safe:active:scale-96" @click="$emit('again')">{{ copy.sent.again }}</button>
	</div>
</template>

<style scoped>
.check {
	stroke-dasharray: 1;
	transition: stroke-dashoffset 300ms ease-out 350ms;

	@starting-style {
		stroke-dashoffset: 1;
	}
}
</style>
