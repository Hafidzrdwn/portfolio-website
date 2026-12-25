<script setup lang="ts">
import { computed, ref } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { limits } from '@/lib/resources/owner-resources';
import { sameTag } from '@/lib/resources/resources';

const props = defineProps<{ copy: AdminCopy['tags']; known: string[] }>();
const tags = defineModel<string[]>({ required: true });

const typed = ref('');
const isFull = computed(() => tags.value.length >= limits.tags);
const suggestions = computed(() => props.known.filter((tag) => !tags.value.some((used) => sameTag(tag, used))));

function add() {
	const name = typed.value.replace(/^[\s#]+|\s+$/g, '');
	typed.value = '';
	if (!name || isFull.value || tags.value.some((tag) => sameTag(tag, name))) return;
	// An existing tag keeps its spelling, or the public filter would list it twice.
	tags.value = [...tags.value, props.known.find((tag) => sameTag(tag, name)) ?? name];
}
</script>

<template>
	<div class="flex flex-col gap-2">
		<label for="note-tag" class="text-13 font-medium text-muted">{{ copy.label }}</label>
		<ul v-if="tags.length" class="flex flex-wrap gap-2">
			<li v-for="tag in tags" :key="tag" class="flex items-center rounded-full pl-3.5 text-14 font-medium text-ink rim rim-border-strong">
				{{ tag }}
				<button type="button" :aria-label="copy.remove.replace('{tag}', tag)" class="grid h-10 w-9 place-items-center rounded-full text-muted hover:text-ink-strong" @click="tags = tags.filter((other) => other !== tag)">
					<svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
				</button>
			</li>
		</ul>
		<div v-if="!isFull" class="flex max-w-100 gap-2">
			<input id="note-tag" v-model="typed" type="text" list="known-tags" autocomplete="off" autocapitalize="none" enterkeyhint="done" :maxlength="limits.tag" aria-describedby="note-tag-hint" class="h-11 min-w-0 flex-1 rounded-lg bg-surface-raised px-3.5 text-16 text-ink rim rim-border-strong" @keydown.enter.prevent="add" />
			<ActionButton :disabled="!typed.trim()" @click="add">{{ copy.add }}</ActionButton>
		</div>
		<datalist id="known-tags"><option v-for="tag in suggestions" :key="tag" :value="tag"></option></datalist>
		<p id="note-tag-hint" class="text-13 text-muted">{{ copy.hint.replace('{max}', String(limits.tags)) }}</p>
	</div>
</template>
