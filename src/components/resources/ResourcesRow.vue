<script setup lang="ts">
import CountMark from '@/components/ui/CountMark.vue';
import { dayOf, type ListedResource, type ResourcesCopy } from '@/lib/resources/resources';

defineProps<{ resource: ListedResource; copy: ResourcesCopy; locale: string; href: string }>();
</script>

<template>
	<a :href="href" class="group/row grid gap-x-10 gap-y-3 py-5 lg:grid-cols-[1fr_auto] lg:py-6">
		<span class="flex flex-col gap-1.5">
			<span class="font-display text-20 leading-snug font-semibold text-balance wrap-anywhere text-ink-strong decoration-success decoration-2 underline-offset-4 group-hover/row:underline">{{ resource.title }}</span>
			<span class="max-w-160 text-15 leading-[1.6] wrap-anywhere text-muted">{{ resource.summary }}</span>
		</span>
		<span class="flex flex-wrap items-center gap-x-3 gap-y-1 text-13 text-muted lg:max-w-60 lg:flex-col lg:items-end lg:pt-1 lg:text-right">
			<time :datetime="resource.sharedAt" class="tabular-nums">{{ dayOf(resource.sharedAt, locale) }}</time>
			<span v-if="resource.reads || resource.hearts" class="flex gap-x-3">
				<CountMark v-if="resource.reads" icon="eye" :count="resource.reads" :label="copy.reads" :locale="locale" />
				<CountMark v-if="resource.hearts" icon="heart" :count="resource.hearts" :label="copy.hearts" :locale="locale" />
			</span>
			<span v-if="resource.tags.length" class="flex flex-wrap gap-x-2.5 lg:justify-end"><span v-for="tag in resource.tags" :key="tag">#{{ tag }}</span></span>
		</span>
	</a>
</template>
