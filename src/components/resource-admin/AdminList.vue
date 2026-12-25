<script setup lang="ts">
import { computed, ref } from 'vue';
import InboxHeader from '@/components/inbox/InboxHeader.vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { statuses, type NoteItem, type Status } from '@/lib/resources/owner-resources';
import { dayOf, hasWords } from '@/lib/resources/resources';
import type { Trouble } from '@/lib/supabase';

const props = defineProps<{ copy: AdminCopy; notes?: NoteItem[]; loading: boolean; trouble?: Trouble }>();
defineEmits<{ refresh: []; leave: [] }>();

const view = ref<Status | 'all'>('all');
const search = ref('');
const inView = (note: NoteItem, wanted: Status | 'all') => wanted === 'all' || note.status === wanted;
const views = computed(() =>
	(['all', ...statuses] as const).map((value) => ({ value, label: `${value === 'all' ? props.copy.list.all : props.copy.statuses[value]} ${props.notes?.filter((note) => inView(note, value)).length ?? 0}` })),
);
const listed = computed(() => props.notes?.filter((note) => inView(note, view.value) && hasWords([note.titles.id, note.titles.en, ...note.tags], search.value)) ?? []);
const newNote = '/inbox/resources/?note=new';
</script>

<template>
	<div class="flex flex-col gap-6" :aria-busy="!notes">
		<InboxHeader :copy="copy.inbox" page="resources" :loading="loading" @refresh="$emit('refresh')" @leave="$emit('leave')" />
		<p v-if="trouble" role="status" class="text-14 text-ink">{{ copy.list.failed }} {{ copy.inbox.trouble[trouble] }}</p>
		<div v-if="!notes" class="flex flex-col gap-3" aria-hidden="true"><span v-for="row in 4" :key="row" class="h-22 rounded-panel bg-bg-muted motion-safe:animate-pulse"></span></div>
		<div v-else-if="!notes.length" class="flex flex-col items-start gap-4 rounded-panel p-6 rim rim-border sm:p-8">
			<div class="flex flex-col gap-1.5">
				<h2 class="font-display text-20 font-semibold text-ink-strong">{{ copy.list.empty }}</h2>
				<p class="max-w-120 text-15 leading-[1.6] text-muted">{{ copy.list.emptyLead }}</p>
			</div>
			<ActionButton look="main" :href="newNote">{{ copy.list.first }}</ActionButton>
		</div>
		<template v-else>
			<div class="flex flex-col gap-3">
				<ChoiceChips v-model="view" name="status-view" :label="copy.list.filterLabel" :options="views" />
				<div class="flex gap-2">
					<input v-model="search" type="search" name="search" enterkeyhint="search" :placeholder="copy.list.search" :aria-label="copy.list.search" class="h-11 min-w-0 flex-1 rounded-lg bg-surface-raised px-3.5 text-16 text-ink rim rim-border-strong placeholder:text-14 placeholder:text-muted" />
					<ActionButton look="main" class="shrink-0" :href="newNote">{{ copy.list.new }}</ActionButton>
				</div>
			</div>
			<p v-if="!listed.length" role="status" class="text-16 text-muted">{{ copy.list.noMatch }}</p>
			<ul v-else class="flex flex-col gap-3">
				<li v-for="note in listed" :key="note.id">
					<a :href="`/inbox/resources/?note=${note.id}`" class="flex flex-col gap-2 rounded-panel bg-surface-raised p-4 transition-[background-color] duration-150 ease-out rim rim-border hover:bg-bg-muted sm:px-5">
						<span class="text-16 font-medium wrap-anywhere text-ink-strong">{{ note.titles.id || note.titles.en || copy.list.untitled }}</span>
						<span class="flex flex-wrap items-center gap-x-3 gap-y-1 text-13 text-muted">
							<span class="flex items-center gap-1.5 text-ink"><span :class="['size-2 rounded-full', { draft: 'bg-border-strong', link: 'bg-info', public: 'bg-success' }[note.status]]"></span>{{ copy.statuses[note.status] }}</span>
							<span>{{ copy.list.updated.replace('{date}', dayOf(note.updatedAt, 'id-ID')) }}</span>
							<span v-if="note.reads" class="tabular-nums">{{ copy.list.reads.replace('{count}', String(note.reads)) }}</span>
							<span v-if="note.hearts" class="tabular-nums">♥ {{ note.hearts }}</span>
							<span v-for="tag in note.tags" :key="tag">#{{ tag }}</span>
						</span>
					</a>
				</li>
			</ul>
		</template>
	</div>
</template>
