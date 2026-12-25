<script setup lang="ts">
import ActionButton from '@/components/ui/ActionButton.vue';
import type { InboxCopy } from '@/data/inbox';
import { useInstall } from '@/lib/inbox/use-install';

defineProps<{ copy: InboxCopy['install'] }>();
const { offer, install, later } = useInstall();
</script>

<template>
	<section v-if="offer" :aria-label="copy.title" class="flex flex-col gap-4 rounded-panel bg-surface-raised p-4 rim rim-border sm:flex-row sm:items-center sm:px-5">
		<div class="flex flex-1 items-center gap-3.5">
			<img src="/inbox/icon-192.png" alt="" width="44" height="44" class="size-11 shrink-0" />
			<div>
				<h2 class="text-15 font-medium text-ink-strong">{{ copy.title }}</h2>
				<p class="text-14 leading-normal text-pretty text-muted">{{ copy.lead }}</p>
			</div>
		</div>
		<div class="flex shrink-0 gap-2 max-sm:*:flex-auto">
			<ActionButton @click="later">{{ copy.later }}</ActionButton>
			<ActionButton look="main" @click="install">{{ copy.start }}</ActionButton>
		</div>
	</section>
</template>
