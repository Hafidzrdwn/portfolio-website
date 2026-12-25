<script setup lang="ts">
import { computed, reactive, ref, shallowRef, watch } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import type { InboxMessage } from '@/lib/inbox/inbox';
import { matches, orderOf, type InboxFilter, type Sort } from '@/lib/inbox/inbox-list';
import { maxQuestions } from '@/lib/inbox/story-questions';
import { useInbox } from '@/lib/inbox/use-inbox';
import type { Kind } from '@/lib/messages/messages';
import InboxButton from './InboxButton.vue';
import InboxCard from './InboxCard.vue';
import InboxFilters from './InboxFilters.vue';
import InboxInvite from './InboxInvite.vue';
import InboxLogin from './InboxLogin.vue';
import InboxPicked from './InboxPicked.vue';
import InboxQuestions from './InboxQuestions.vue';
import InboxRefresh from './InboxRefresh.vue';
import InboxStory from './InboxStory.vue';

const props = defineProps<{ copy: InboxCopy; kindNames: Record<Kind, string>; figure: string }>();

const step = 40;
const filter = reactive<InboxFilter>({ view: 'all', kind: 'any', search: '' });
const sort = ref<Sort>('newest');
const count = ref(step);
const openId = ref<string>();
const sharing = ref<InboxMessage>();
const inviting = ref(false);
const picking = ref(false);
const pickedIds = ref<string[]>([]);
const sharingPicked = ref(false);
const news = ref('');

// Sorted only when messages arrive or the sorting changes, so an open message stays in place when its reply is saved.
const order = shallowRef<string[]>([]);
const arrange = () => (order.value = orderOf(messages.value ?? [], sort.value));
const { messages, refusal, loginRefused, loading, load, change, remove, read, save, shared, leave } = useInbox(arrange);
watch(sort, arrange);
watch([filter, sort], () => (count.value = step));

const byId = computed(() => new Map(messages.value?.map((message) => [message.id, message])));
const find = (ids: string[]) => ids.flatMap((id) => byId.value.get(id) ?? []);
// The open message stays, even when reading it takes it out of the chosen view.
const listed = computed(() => find(order.value).filter((message) => message.id === openId.value || matches(message, filter)));
const picked = computed(() => find(pickedIds.value));

async function refresh() {
	news.value = props.copy.refreshing;
	const known = new Set(byId.value.keys());
	await load();
	const { none, some, failed } = props.copy.fresh;
	const arrived = [...byId.value.keys()].filter((id) => !known.has(id)).length;
	news.value = refusal.value ? failed : arrived ? some.replace('{count}', String(arrived)) : none;
}

function toggle(message: InboxMessage) {
	if (picking.value) {
		pickedIds.value = pickedIds.value.includes(message.id) ? pickedIds.value.filter((id) => id !== message.id) : [...pickedIds.value, message.id];
		return;
	}
	openId.value = openId.value === message.id ? undefined : message.id;
	read(message);
}

function pick(on: boolean) {
	picking.value = on;
	pickedIds.value = [];
	openId.value = undefined;
}
</script>

<template>
	<InboxLogin v-if="refusal === 'out'" :copy="copy.login" :refused="loginRefused" />
	<div v-else-if="refusal && !messages" role="alert" class="flex flex-col items-start gap-4 pt-10">
		<p class="text-16 text-ink">{{ refusal === 'denied' ? copy.denied : copy.failed }}</p>
		<InboxButton v-if="refusal === 'denied'" @click="leave">{{ copy.logout }}</InboxButton>
		<InboxButton v-else @click="load">{{ copy.retry }}</InboxButton>
	</div>
	<div v-else class="flex flex-col gap-6" :aria-busy="!messages">
		<div class="flex items-center justify-between gap-4">
			<h1 class="font-display text-32 leading-tight font-semibold text-ink-strong">{{ copy.title }}</h1>
			<div class="flex gap-2">
				<InboxRefresh :label="copy.refresh" :loading="loading" @click="refresh" />
				<InboxButton @click="leave">{{ copy.logout }}</InboxButton>
			</div>
		</div>
		<div class="flex items-center justify-between gap-4 rounded-panel bg-success-soft p-4 sm:px-5">
			<p class="text-15 leading-normal text-pretty text-ink">{{ copy.invite.lead }}</p>
			<InboxButton look="main" class="shrink-0" @click="inviting = true">{{ copy.invite.open }}</InboxButton>
		</div>
		<InboxFilters v-model:view="filter.view" v-model:kind="filter.kind" v-model:search="filter.search" v-model:sort="sort" :copy="copy" :kind-names="kindNames" :messages="messages" />
		<div class="flex min-h-11 items-center justify-between gap-4">
			<p role="status" class="text-14 text-muted">{{ picking ? copy.pick.hint.replace('{max}', String(maxQuestions)) : news }}</p>
			<InboxButton v-if="messages?.length && !picking" @click="pick(true)">{{ copy.pick.start }}</InboxButton>
		</div>
		<div v-if="!messages" class="flex flex-col gap-3" aria-hidden="true">
			<span v-for="card in 4" :key="card" class="h-26 rounded-panel bg-bg-muted motion-safe:animate-pulse"></span>
		</div>
		<p v-else-if="!listed.length" class="text-16 text-muted">{{ messages.length ? copy.noMatch : copy.empty }}</p>
		<ul v-else class="flex flex-col gap-3">
			<li v-for="message in listed.slice(0, count)" :key="message.id">
				<InboxCard
					:message="message"
					:copy="copy.card"
					:editor-copy="copy.editor"
					:kind-name="kindNames[message.kind]"
					:open="openId === message.id"
					:picking="picking"
					:picked="pickedIds.includes(message.id)"
					:full="pickedIds.length >= maxQuestions"
					@toggle="toggle(message)"
					@keep="save(message)"
					@change="change(message.id, $event)"
					@gone="remove(message.id)"
					@share="sharing = message"
				/>
			</li>
		</ul>
		<InboxButton v-if="listed.length > count" class="self-center" @click="count += step">{{ copy.more }}</InboxButton>
		<InboxPicked v-if="picking" :copy="copy.pick" :count="picked.length" :max="maxQuestions" @cancel="pick(false)" @make="sharingPicked = true" />
		<InboxStory v-if="sharing" :message="sharing" :copy="copy" :kind-name="kindNames[sharing.kind]" :figure="figure" @close="sharing = undefined" @shared="shared([sharing])" />
		<InboxQuestions v-if="sharingPicked" :messages="picked" :copy="copy" :kind-names="kindNames" :figure="figure" @close="sharingPicked = false" @shared="shared(picked)" />
		<InboxInvite v-if="inviting" :copy="copy" :figure="figure" @close="inviting = false" />
	</div>
</template>
