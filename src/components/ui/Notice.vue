<script setup lang="ts">
// A limit is part of how the site works, so it stays calm. Trouble is a failure and is announced at once.
defineProps<{ look: 'limit' | 'trouble'; title: string; text: string }>();
const icons = { limit: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7.5V12l3 2', trouble: 'M12 4 2.8 19.5h18.4zM12 10v4M12 16.8v.2' };
</script>

<template>
	<div :role="look === 'trouble' ? 'alert' : 'status'" class="flex w-full gap-3 rounded-xl bg-surface-raised p-4 rim rim-border">
		<svg :class="['mt-0.5 size-5 shrink-0', look === 'trouble' ? 'text-flag-red' : 'text-success-text']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="icons[look]" /></svg>
		<div class="flex min-w-0 flex-col items-start gap-3">
			<div class="flex flex-col gap-1">
				<p class="text-15 leading-normal font-semibold text-ink-strong">{{ title }}</p>
				<p class="max-w-140 text-14 leading-[1.6] text-pretty text-ink">{{ text }}</p>
			</div>
			<slot />
		</div>
	</div>
</template>
