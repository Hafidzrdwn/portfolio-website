<script setup lang="ts">
import type { InboxCopy } from '@/data/inbox';
import InboxButton from './InboxButton.vue';

defineProps<{ copy: InboxCopy['pick']; count: number; max: number }>();
defineEmits<{ cancel: []; make: [] }>();
</script>

<template>
	<div class="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-panel bg-surface-raised py-3 pr-3 pl-4 shadow-[0_10px_30px_#0f172a2e] rim rim-border-strong sm:pl-5">
		<p role="status" class="text-14 font-medium text-ink tabular-nums">{{ copy.count.replace('{count}', String(count)).replace('{max}', String(max)) }}</p>
		<div class="flex shrink-0 gap-2">
			<InboxButton @click="$emit('cancel')">{{ copy.cancel }}</InboxButton>
			<InboxButton look="main" :disabled="!count" @click="$emit('make')">{{ copy.make }}</InboxButton>
		</div>
	</div>
</template>
