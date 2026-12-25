<script setup lang="ts">
import type { Lang } from '@/i18n';
import type { LinkedNote } from '@/lib/resources/owner-resources';
import { resourcePath } from '@/lib/resources/resources';

defineProps<{ resource: LinkedNote; label: string; lang: Lang }>();
</script>

<template>
	<a :href="resourcePath(resource.slug!, lang)" class="group/card flex items-center justify-between gap-3 rounded-lg bg-surface-raised px-3.5 py-3 transition-[scale] duration-150 ease-out rim rim-border motion-safe:active:scale-98">
		<span class="flex min-w-0 flex-col gap-0.5">
			<span class="text-12 text-muted">{{ label }}</span>
			<span class="text-14 leading-snug font-semibold wrap-anywhere text-ink-strong decoration-success decoration-2 underline-offset-4 group-hover/card:underline">{{ resource.titles[lang] }}</span>
		</span>
		<svg class="size-4 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
	</a>
</template>
