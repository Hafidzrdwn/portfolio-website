<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import { InboxError, inboxMessages, readMessage, type InboxMessage, type Refusal } from '@/lib/inbox/inbox';
import { kinds, type Kind } from '@/lib/messages/messages';
import { finishLogin, logout } from '@/lib/inbox/owner-session';
import InboxButton from './InboxButton.vue';
import InboxCard from './InboxCard.vue';
import InboxChoice from './InboxChoice.vue';
import InboxInvite from './InboxInvite.vue';
import InboxLogin from './InboxLogin.vue';
import InboxStory from './InboxStory.vue';

const props = defineProps<{ copy: InboxCopy; kindNames: Record<Kind, string>; figure: string }>();

type View = keyof InboxCopy['views'];
const messages = ref<InboxMessage[]>();
const refusal = ref<Refusal>();
const loginRefused = ref(false);
const view = ref<View>('all');
const kind = ref<Kind | 'any'>('any');
const openId = ref<string>();
const sharing = ref<InboxMessage>();
const inviting = ref(false);

const inView: Record<View, (message: InboxMessage) => boolean> = { all: () => true, unread: ({ read }) => !read, shown: ({ shown }) => shown };
const views = computed(() => (Object.keys(inView) as View[]).map((value) => ({ value, label: `${props.copy.views[value]} ${messages.value?.filter(inView[value]).length ?? 0}` })));
const kindOptions = [{ value: 'any' as const, label: props.copy.anyKind }, ...kinds.map((value) => ({ value, label: props.kindNames[value] }))];
// The open message stays, even when reading it takes it out of the chosen view.
const listed = computed(() => messages.value?.filter((message) => message.id === openId.value || (inView[view.value](message) && (kind.value === 'any' || message.kind === kind.value))) ?? []);

async function load() {
	try {
		messages.value = await inboxMessages();
		refusal.value = undefined;
	} catch (error) {
		refusal.value = error instanceof InboxError ? error.refusal : 'failed';
		// Messages on screen survive a lost connection, but not a lost session.
		if (refusal.value !== 'failed') messages.value = undefined;
	}
}

function toggle(message: InboxMessage) {
	openId.value = openId.value === message.id ? undefined : message.id;
	if (message.read) return;
	message.read = true;
	readMessage(message.id).catch(() => (message.read = false));
}

function change(id: string, changes: Partial<InboxMessage>) {
	messages.value = messages.value?.map((message) => (message.id === id ? { ...message, ...changes } : message));
}

async function leave() {
	await logout();
	messages.value = undefined;
	loginRefused.value = false;
	refusal.value = 'out';
}

const loadWhenBack = () => document.visibilityState === 'visible' && messages.value && load();
onMounted(async () => {
	loginRefused.value = !(await finishLogin());
	document.addEventListener('visibilitychange', loadWhenBack);
	load();
});
onBeforeUnmount(() => document.removeEventListener('visibilitychange', loadWhenBack));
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
			<InboxButton @click="leave">{{ copy.logout }}</InboxButton>
		</div>
		<div class="flex items-center justify-between gap-4 rounded-panel bg-success-soft p-4 sm:px-5">
			<p class="text-15 leading-normal text-pretty text-ink">{{ copy.invite.lead }}</p>
			<InboxButton look="main" class="shrink-0" @click="inviting = true">{{ copy.invite.open }}</InboxButton>
		</div>
		<div class="flex flex-col gap-2.5">
			<InboxChoice v-model="view" name="view" :label="copy.viewLabel" :options="views" />
			<InboxChoice v-model="kind" name="kind" :label="copy.kindLabel" :options="kindOptions" />
		</div>
		<div v-if="!messages" class="flex flex-col gap-3" aria-hidden="true">
			<span v-for="card in 4" :key="card" class="h-26 rounded-panel bg-bg-muted motion-safe:animate-pulse"></span>
		</div>
		<p v-else-if="!listed.length" class="text-16 text-muted">{{ messages.length ? copy.noMatch : copy.empty }}</p>
		<ul v-else class="flex flex-col gap-3">
			<li v-for="message in listed" :key="message.id">
				<InboxCard
					:message="message"
					:copy="copy.card"
					:kind-name="kindNames[message.kind]"
					:open="openId === message.id"
					@toggle="toggle(message)"
					@change="change(message.id, $event)"
					@gone="messages = messages.filter(({ id }) => id !== message.id)"
					@share="sharing = message"
				/>
			</li>
		</ul>
		<InboxStory v-if="sharing" :message="sharing" :copy="copy" :kind-name="kindNames[sharing.kind]" :figure="figure" @close="sharing = undefined" />
		<InboxInvite v-if="inviting" :copy="copy" :figure="figure" @close="inviting = false" />
	</div>
</template>
