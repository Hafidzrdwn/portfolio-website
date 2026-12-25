<script setup lang="ts">
import { onMounted, ref } from 'vue';
import HeartButton from '@/components/ui/HeartButton.vue';
import { ask } from '@/lib/supabase';
import { heartReceipts } from '@/lib/ui/hearts';

const props = defineProps<{ slug: string; label: string }>();
const hearts = ref<number>();
const receipt = ref<string>();

// The page itself comes from a cache, so the browser of the reader counts the visit and asks for the hearts.
onMounted(async () => {
	const { isCounted } = await import('@/lib/analytics/visit-log');
	receipt.value = heartReceipts()[props.slug];
	hearts.value = (await ask<number | null>('read_resource', { slug: props.slug, counts: isCounted() })) ?? undefined;
});
</script>

<template>
	<HeartButton :key="String(hearts === undefined)" :item="{ slug }" :hearts="hearts" :receipt="receipt" :label="label" :disabled="hearts === undefined" class="min-h-11 px-3.5 text-14 rim rim-border-strong hover:bg-bg-muted" />
</template>
