<script setup lang="ts">
import { computed } from 'vue';
import type { AdminCopy } from '@/data/resource-admin';
import type { Lang } from '@/i18n';
import type { StoredImage } from '@/lib/images/limits';
import { noteLength } from '@/lib/resources/note-draft';
import { limits, type NoteText } from '@/lib/resources/owner-resources';
import AdminEditor from './AdminEditor.vue';

const props = defineProps<{ copy: AdminCopy; lang: Lang; label: string; images: Map<string, StoredImage>; usedImages: string[] }>();
const text = defineModel<NoteText>({ required: true });
const length = computed(() => noteLength(text.value.blocks));
const count = (written: number, max: number) => `${written.toLocaleString('id-ID')} / ${max.toLocaleString('id-ID')}`;

const field = 'w-full rounded-xl bg-surface-raised px-3.5 py-3 text-16 text-ink rim rim-border-strong';
const name = 'flex items-baseline justify-between gap-3 text-13 font-medium text-muted';
</script>

<template>
	<section :lang="lang" :aria-label="label" class="flex min-w-0 flex-col gap-4">
		<h2 lang="id" class="font-display text-20 font-semibold text-ink-strong max-lg:sr-only">{{ label }}</h2>
		<label class="flex flex-col gap-1.5">
			<span lang="id" :class="name">{{ copy.note.title }}<span class="tabular-nums">{{ count(text.title.length, limits.title) }}</span></span>
			<input v-model="text.title" type="text" :name="`title-${lang}`" :maxlength="limits.title" autocomplete="off" :class="field" />
		</label>
		<label class="flex flex-col gap-1.5">
			<span lang="id" :class="name">{{ copy.note.summary }}<span class="tabular-nums">{{ count(text.summary.length, limits.summary) }}</span></span>
			<textarea v-model="text.summary" rows="2" :name="`summary-${lang}`" :maxlength="limits.summary" :class="[field, 'field-sizing-content min-h-19 resize-none']" @keydown.enter.prevent></textarea>
			<span lang="id" class="text-13 text-muted">{{ copy.note.summaryHint }}</span>
		</label>
		<div class="flex flex-1 flex-col gap-1.5">
			<p lang="id" :class="name">{{ copy.note.body }}<span :class="['tabular-nums', length > limits.note && 'text-ink underline']">{{ count(length, limits.note) }}</span></p>
			<AdminEditor v-model="text.blocks" :label="`${copy.note.body}, ${label}`" :placeholder="copy.note.placeholder" :copy="copy.editor" :images="images" :used-images="usedImages" class="flex-1" />
			<p v-if="length > limits.note" lang="id" role="alert" class="text-13 text-ink">{{ copy.problems.long }}</p>
		</div>
	</section>
</template>
