<script setup lang="ts">
import InboxGate from '@/components/inbox/InboxGate.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { isLocked } from '@/lib/inbox/owner-call';
import { useOwner } from '@/lib/inbox/use-owner';
import { notesPage, type NotesPage } from '@/lib/inbox/owner-tabs';
import { ownedNote } from '@/lib/resources/owner-resources';
import { takeShared } from '@/lib/resources/shared-draft';
import AdminList from './AdminList.vue';
import AdminNote from './AdminNote.vue';

defineProps<{ copy: AdminCopy; figure: string }>();

const isShared = takeShared();
/** The address says what is open, so a refresh and the back button keep the place. */
const id = new URLSearchParams(location.search).get('note');
const { data, refusal, loginRefused, loading, load, leave } = useOwner<NotesPage>(
	async () => {
		const [page, note] = await Promise.all([notesPage(), id && id !== 'new' ? ownedNote(id) : null]);
		return { ...page, note };
	},
	// An open resource always starts from the database, or old text could be saved over newer text.
	{ keepAs: id ? undefined : 'resources', isLive: !id },
);
</script>

<template>
	<InboxGate :copy="copy.inbox" :refusal="refusal" :login-refused="loginRefused" :has-data="!!data" @leave="leave" @retry="load">
		<AdminList v-if="!id" :copy="copy" :notes="data?.notes" :loading="loading" :trouble="refusal && !isLocked(refusal) ? refusal : undefined" @refresh="load" @leave="leave" />
		<div v-else-if="!data" data-wide class="flex flex-col gap-4" aria-busy="true"><span v-for="height in ['h-11', 'h-14', 'h-96']" :key="height" :class="[height, 'rounded-panel bg-bg-muted motion-safe:animate-pulse']"></span></div>
		<div v-else-if="id !== 'new' && !data.note" class="flex flex-col items-start gap-4 pt-10">
			<p class="text-16 text-ink">{{ copy.note.gone }}</p>
			<a href="/inbox/resources/" class="tap-area text-15 font-medium text-ink underline underline-offset-4">{{ copy.note.back }}</a>
		</div>
		<AdminNote v-else :copy="copy" :figure="figure" :note="data.note ?? undefined" :notes="data.notes" :is-shared="isShared" />
	</InboxGate>
</template>
