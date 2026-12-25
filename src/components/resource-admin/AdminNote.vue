<script setup lang="ts">
import { navigate } from 'astro:transitions/client';
import { computed, ref } from 'vue';
import InboxDelete from '@/components/inbox/InboxDelete.vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import type { AdminCopy } from '@/data/resource-admin';
import type { Lang } from '@/i18n';
import { imageIds } from '@/lib/resources/note-draft';
import { deleteNote, type NoteItem, type OwnedNote } from '@/lib/resources/owner-resources';
import { tagsOf } from '@/lib/resources/resources';
import { useNote } from '@/lib/resources/use-note';
import { isPlainClick } from '@/lib/site/scroll';
import AdminShare from './AdminShare.vue';
import AdminTags from './AdminTags.vue';
import AdminText from './AdminText.vue';

const props = defineProps<{ copy: AdminCopy; figure: string; note?: OwnedNote; notes: NoteItem[]; isShared: boolean }>();

const listPath = '/inbox/resources/';
const keepPlace = (id: string) => history.replaceState(history.state, '', `${listPath}?note=${id}`);
const { draft, images, saved, status, isChanged, saving, trouble, save, saveDraft, forget, older, isRestored, restore, discard } = useNote(props.note, keepPlace);

const lang = ref<Lang>('id');
const langs = (['id', 'en'] as Lang[]).map((value) => ({ value, label: props.copy.langs[value] }));
const usedImages = computed(() => imageIds(draft.value.texts));

async function back(event: MouseEvent) {
	if (!isPlainClick(event)) return;
	event.preventDefault();
	// The list would still show the old title.
	await saveDraft();
	navigate(listPath);
}

async function remove() {
	await deleteNote(saved.value!.id);
	forget();
}
</script>

<template>
	<div data-wide class="flex flex-col gap-6">
		<a :href="listPath" class="tap-area w-fit text-14 font-medium text-muted transition-colors duration-150 ease-out hover:text-ink-strong" @click="back">← {{ copy.note.back }}</a>
		<div v-if="isRestored || older" role="status" class="flex flex-wrap items-center justify-between gap-3 rounded-panel bg-success-soft px-4 py-3">
			<p class="text-15 text-ink">{{ copy.backup[older ? 'older' : isShared ? 'shared' : 'restored'] }}</p>
			<div class="flex gap-2">
				<ActionButton v-if="older" look="main" @click="restore(older)">{{ copy.backup.use }}</ActionButton>
				<ActionButton @click="discard">{{ copy.backup.discard }}</ActionButton>
			</div>
		</div>
		<ChoiceChips v-model="lang" class="lg:hidden" name="note-lang" :label="copy.note.language" :options="langs" />
		<div class="grid gap-6 lg:grid-cols-2">
			<AdminText v-for="{ value, label } in langs" :key="value" v-model="draft.texts[value]" :class="value !== lang && 'max-lg:hidden'" :lang="value" :label="label" :copy="copy" :images="images" :used-images="usedImages" />
		</div>
		<AdminTags v-model="draft.tags" :copy="copy.tags" :known="tagsOf(notes)" />
		<AdminShare v-model="status" :copy="copy" :figure="figure" :saved="saved" :texts="draft.texts" :is-changed="isChanged" :saving="saving" :trouble="trouble" @save="save" />
		<InboxDelete v-if="saved" class="self-start" :remove="remove" :copy="copy.inbox.card" @gone="navigate(listPath)" />
	</div>
</template>
