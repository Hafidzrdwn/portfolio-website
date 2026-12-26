<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue';
import CountMark from '@/components/ui/CountMark.vue';
import HeartButton from '@/components/ui/HeartButton.vue';
import type { Counts } from '@/lib/resources/resources';
import { ask } from '@/lib/supabase';
import { heartReceipts } from '@/lib/ui/hearts';

const props = defineProps<{ slug: string; labels: { heart: string; reads: string }; locale: string }>();
const counts = shallowRef<Counts>();
const receipt = ref<string>();

onMounted(async () => {
	const { isCounted } = await import('@/lib/analytics/visit-log');
	receipt.value = heartReceipts()[props.slug];
	counts.value = (await ask<Counts | null>('open_resource', { slug: props.slug, counts: isCounted() })) ?? undefined;
});
</script>

<template>
	<HeartButton :key="String(!counts)" :item="{ slug }" :hearts="counts?.hearts" :receipt="receipt" :label="labels.heart" :disabled="!counts" class="min-h-11 px-3.5 text-14 rim rim-border-strong hover:bg-bg-muted" />
	<Teleport v-if="counts?.reads" to="#note-reads"><CountMark icon="eye" :count="counts.reads" :label="labels.reads" :locale="locale" /></Teleport>
</template>
