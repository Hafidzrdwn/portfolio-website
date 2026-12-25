<script setup lang="ts">
import { computed } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import type { InboxMessage } from '@/lib/inbox/inbox';
import { views, type Sort, type View } from '@/lib/inbox/inbox-list';
import { kinds, type Kind } from '@/lib/messages/messages';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import InboxSelect from './InboxSelect.vue';

const props = defineProps<{ copy: InboxCopy; kindNames: Record<Kind, string>; messages?: InboxMessage[] }>();
const view = defineModel<View>('view', { required: true });
const kind = defineModel<Kind | 'any'>('kind', { required: true });
const sort = defineModel<Sort>('sort', { required: true });
const search = defineModel<string>('search', { required: true });

const viewOptions = computed(() => (Object.keys(views) as View[]).map((value) => ({ value, label: `${props.copy.views[value]} ${props.messages?.filter(views[value]).length ?? 0}` })));
const kindOptions = [{ value: 'any' as const, label: props.copy.anyKind }, ...kinds.map((value) => ({ value, label: props.kindNames[value] }))];
const sortOptions = (Object.keys(props.copy.sorts) as Sort[]).map((value) => ({ value, label: props.copy.sorts[value] }));
</script>

<template>
	<div class="flex flex-col gap-3">
		<ChoiceChips v-model="view" name="view" :label="copy.viewLabel" :options="viewOptions" />
		<div class="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto]">
			<input
				v-model="search"
				type="search"
				name="search"
				enterkeyhint="search"
				:placeholder="copy.search"
				:aria-label="copy.search"
				class="col-span-2 h-11 min-w-0 rounded-lg bg-surface-raised px-3.5 text-16 text-ink rim rim-border-strong placeholder:text-14 placeholder:text-muted sm:col-span-1"
			/>
			<InboxSelect v-model="kind" :label="copy.kindLabel" :options="kindOptions" />
			<InboxSelect v-model="sort" :label="copy.sortLabel" :options="sortOptions" />
		</div>
	</div>
</template>
