<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import { answerMessage, maxReplyLength, type InboxMessage } from '@/lib/inbox/inbox';
import { kindDot } from '@/lib/messages/messages';
import InboxButton from './InboxButton.vue';
import InboxDelete from './InboxDelete.vue';
import InboxReply from './InboxReply.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy['card']; kindName: string; open: boolean; picking: boolean; picked: boolean; full: boolean }>();
const emit = defineEmits<{ toggle: []; keep: []; change: [changes: Partial<InboxMessage>]; gone: []; share: [] }>();

const sentAt = new Date(props.message.sentAt);
const timeZone = 'Asia/Jakarta';
const time = `${sentAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone })}, ${sentAt.toLocaleTimeString('en-GB', { timeStyle: 'short', timeZone })}`;
const draft = ref(props.message.reply ?? '');
const status = ref('');
const saving = ref(false);
const changed = computed(() => draft.value.trim() !== (props.message.reply ?? ''));
watch(() => props.message.reply, (reply) => (draft.value = reply ?? ''));
watch(draft, () => (status.value = ''));

async function save(shown: boolean) {
	saving.value = true;
	const reply = draft.value.trim() || null;
	try {
		await answerMessage(props.message.id, reply ?? '', shown);
		emit('change', { reply, shown });
		status.value = props.copy.saved;
	} catch {
		status.value = props.copy.saveFailed;
	}
	saving.value = false;
}
const shown = computed({ get: () => props.message.shown, set: save });
</script>

<template>
	<article :class="['relative rounded-panel bg-surface-raised rim transition-opacity duration-150 ease-out', picked ? 'rim-success' : 'rim-border', picking && full && !picked && 'opacity-60']">
		<h2>
			<button
				type="button"
				:aria-expanded="picking ? undefined : open"
				:aria-pressed="picking ? picked : undefined"
				:disabled="picking && full && !picked"
				class="flex w-full cursor-pointer flex-col gap-2 rounded-panel p-4 text-left disabled:cursor-default sm:p-5"
				@click="emit('toggle')"
			>
				<span class="flex w-full items-center gap-2 pr-9">
					<span v-if="!message.read" class="shrink-0 rounded-full bg-success px-2 py-0.5 text-12 font-semibold text-on-success">{{ copy.unread }}</span>
					<span :class="['truncate text-15 text-ink-strong', message.read ? 'font-medium' : 'font-semibold']">{{ aliasName(message.alias, 'id') }}</span>
					<time :datetime="message.sentAt" class="ml-auto shrink-0 text-12 text-muted">{{ time }}</time>
				</span>
				<span v-if="!open" class="line-clamp-2 text-15 leading-normal font-normal wrap-anywhere text-ink">{{ message.body }}</span>
				<span class="flex flex-wrap gap-x-3 gap-y-1 text-12 font-normal text-muted">
					<span class="flex items-center gap-1.5"><span :class="['size-2 rounded-full', kindDot[message.kind]]"></span>{{ kindName }}</span>
					<span v-if="message.shown">{{ copy.shown }}</span>
					<span v-if="message.reply">{{ copy.replied }}</span>
					<span v-if="message.shared">{{ copy.shared }}</span>
					<span v-if="message.hearts" class="tabular-nums">♥ {{ message.hearts }}</span>
				</span>
			</button>
		</h2>
		<span v-if="picking" :class="['pointer-events-none absolute top-4 right-4 grid size-6 place-items-center rounded-full sm:top-5 sm:right-5', picked ? 'bg-success text-on-success' : 'rim rim-border-strong']" aria-hidden="true">
			<svg v-if="picked" class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
		</span>
		<button v-else type="button" :aria-label="copy.keep" :title="copy.keep" :aria-pressed="message.saved" :class="['absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-lg transition-[color,scale] duration-150 ease-out motion-safe:active:scale-90 sm:top-2.5 sm:right-2.5', message.saved ? 'text-success' : 'text-muted hover:text-ink-strong']" @click="emit('keep')">
			<svg :class="['size-5', message.saved && 'fill-current']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.5-6 4.5z" /></svg>
		</button>
		<div v-if="open" class="flex flex-col gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
			<p class="text-16 leading-[1.6] wrap-anywhere whitespace-pre-line text-ink-strong select-text">{{ message.body }}</p>
			<InboxReply v-model="draft" :label="copy.reply" :placeholder="copy.placeholder" :max="maxReplyLength" />
			<InboxSwitch v-model="shown" :label="copy.show" :disabled="saving" />
			<div class="flex flex-wrap items-center gap-2">
				<InboxButton v-if="changed" look="main" :disabled="saving" @click="save(message.shown)">{{ copy.save }}</InboxButton>
				<InboxButton @click="emit('share')">{{ copy.story }}</InboxButton>
				<InboxDelete :id="message.id" :copy="copy" @gone="emit('gone')" />
			</div>
			<p role="status" class="text-14 text-muted empty:hidden">{{ status }}</p>
		</div>
	</article>
</template>
