<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import { linkableNotes, type LinkedNote } from '@/lib/resources/owner-resources';
import InboxSelect from './InboxSelect.vue';

const props = defineProps<{ copy: InboxCopy['resource'] }>();
const resource = defineModel<LinkedNote | null>({ required: true });

const notes = shallowRef<LinkedNote[]>([]);
const failed = shallowRef(false);
onMounted(async () => (notes.value = await linkableNotes().catch(() => ((failed.value = true), []))));

// The one in the reply stays in the list, also when it became a draft.
const listed = computed(() => (resource.value && !notes.value.some(({ id }) => id === resource.value!.id) ? [resource.value, ...notes.value] : notes.value));
const options = computed(() => [{ value: '', label: props.copy.none }, ...listed.value.map(({ id, titles, status }) => ({ value: id, label: titles.id + props.copy.marks[status] }))]);
const picked = computed({ get: () => resource.value?.id ?? '', set: (id) => (resource.value = listed.value.find((note) => note.id === id) ?? null) });
</script>

<template>
	<div class="flex flex-col gap-2">
		<p class="text-13 font-medium text-muted">{{ copy.label }}</p>
		<InboxSelect v-model="picked" :label="copy.label" :options="options" />
		<p v-if="failed" role="status" class="text-13 text-ink">{{ copy.failed }}</p>
		<p v-else-if="resource && resource.status !== 'public'" class="text-13 leading-normal text-muted">{{ copy.hints[resource.status] }}</p>
	</div>
</template>
