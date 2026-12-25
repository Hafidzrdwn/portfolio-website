<script setup lang="ts">
import { computed } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { login } from '@/lib/inbox/owner-session';
import { missingIn, noteLength } from '@/lib/resources/note-draft';
import { limits, statuses, type NoteTexts, type SavedNote, type Status } from '@/lib/resources/owner-resources';
import type { SaveTrouble } from '@/lib/resources/use-note';
import type { Trouble } from '@/lib/supabase';
import AdminAddress from './AdminAddress.vue';

const props = defineProps<{ copy: AdminCopy; figure: string; saved?: SavedNote; texts: NoteTexts; isChanged: boolean; saving: boolean; trouble?: SaveTrouble }>();
const emit = defineEmits<{ save: [as: Status] }>();
const status = defineModel<Status>({ required: true });

const options = statuses.map((value) => ({ value, label: props.copy.statuses[value] }));
const isDraft = computed(() => (props.saved?.status ?? 'draft') === 'draft');
const staysDraft = computed(() => isDraft.value && status.value === 'draft');
const isTooLong = computed(() => Object.values(props.texts).some(({ blocks }) => noteLength(blocks) > limits.note));
const missing = computed(() => (status.value === 'draft' ? [] : missingIn(props.texts)));
const canSave = computed(() => !props.saving && !missing.value.length && !isTooLong.value && (props.isChanged || status.value !== (props.saved?.status ?? 'draft')));

const problem = computed(() => {
	if (!props.trouble) return '';
	const { editor, problems, inbox } = props.copy;
	if ('upload' in props.trouble) return editor.problems[props.trouble.upload];
	const { note } = props.trouble;
	return note in problems ? problems[note as keyof typeof problems] : `${problems.failed} ${inbox.trouble[note as Trouble]}`;
});
const needsLogin = computed(() => !!props.trouble && 'note' in props.trouble && props.trouble.note === 'out');
const state = computed(() => {
	const { saving, saved, waiting, unsaved } = props.copy.states;
	if (props.saving) return saving;
	if (props.isChanged) return isDraft.value ? waiting : unsaved;
	return props.saved ? saved : '';
});
</script>

<template>
	<section :aria-label="copy.share.title" class="flex flex-col gap-4 rounded-panel bg-surface-raised p-4 rim rim-border sm:p-5">
		<div class="flex flex-col gap-3">
			<h2 class="font-display text-20 font-semibold text-ink-strong">{{ copy.share.title }}</h2>
			<ChoiceChips v-model="status" name="note-status" :label="copy.list.filterLabel" :options="options" />
			<p class="text-14 leading-normal text-muted">{{ copy.share.hints[status] }}</p>
		</div>
		<div v-if="missing.length" class="flex flex-col gap-1 text-14 leading-normal text-ink">
			<p>{{ copy.share.missing }}</p>
			<ul class="list-disc pl-5"><li v-for="{ lang, part } in missing" :key="lang + part">{{ copy.note[part] }}, {{ copy.langs[lang] }}</li></ul>
		</div>
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
			<ActionButton v-if="needsLogin" look="main" @click="login">{{ copy.inbox.login.button }}</ActionButton>
			<ActionButton v-else-if="!staysDraft" look="main" :disabled="!canSave" @click="emit('save', status)">{{ isDraft ? copy.share.publish : copy.share.save }}</ActionButton>
			<ActionButton v-else-if="trouble" look="main" :disabled="!canSave" @click="emit('save', 'draft')">{{ copy.share.retry }}</ActionButton>
			<p role="status" class="text-14 text-muted">{{ state }}</p>
		</div>
		<p v-if="problem" role="alert" class="text-14 leading-normal text-ink">{{ problem }}</p>
		<AdminAddress v-if="saved?.slug && !isDraft" :slug="saved.slug" :copy="copy" :figure="figure" :is-changed="isChanged" />
	</section>
</template>
