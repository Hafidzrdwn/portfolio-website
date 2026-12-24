<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { aliasName } from '../../data/aliases';
import type { InboxCopy } from '../../data/inbox';
import { answerMessage, type InboxMessage } from '../../lib/inbox';
import { kindDot, maxLength } from '../../lib/messages';
import InboxButton from './InboxButton.vue';
import InboxDelete from './InboxDelete.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy['card']; kindName: string; open: boolean }>();
const emit = defineEmits<{ toggle: []; change: [changes: Partial<InboxMessage>]; gone: []; share: [] }>();

// The database keeps the hour only, so the minutes would always read 00.
const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', ...options }).format(new Date(props.message.sentAt));
const time = `${part({ day: 'numeric', month: 'short' })}, ${props.copy.hour} ${part({ hour: '2-digit' })}`;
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
	<article class="rounded-panel bg-surface-raised rim rim-border">
		<h2>
			<button type="button" :aria-expanded="open" class="flex w-full cursor-pointer flex-col gap-2 rounded-panel p-4 text-left sm:p-5" @click="emit('toggle')">
				<span class="flex w-full items-center gap-2">
					<span v-if="!message.read" class="shrink-0 rounded-full bg-success px-2 py-0.5 text-12 font-semibold text-on-success">{{ copy.unread }}</span>
					<span :class="['truncate text-15 text-ink-strong', message.read ? 'font-medium' : 'font-semibold']">{{ aliasName(message.alias, 'id') }}</span>
					<time :datetime="message.sentAt" class="ml-auto shrink-0 text-12 text-muted">{{ time }}</time>
				</span>
				<span v-if="!open" class="line-clamp-2 text-15 leading-normal font-normal wrap-anywhere text-ink">{{ message.body }}</span>
				<span class="flex flex-wrap gap-x-3 gap-y-1 text-12 font-normal text-muted">
					<span class="flex items-center gap-1.5"><span :class="['size-2 rounded-full', kindDot[message.kind]]"></span>{{ kindName }}</span>
					<span v-if="message.shown">{{ copy.shown }}</span>
					<span v-if="message.reply">{{ copy.replied }}</span>
				</span>
			</button>
		</h2>
		<div v-if="open" class="flex flex-col gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
			<p class="text-16 leading-[1.6] wrap-anywhere whitespace-pre-line text-ink-strong select-text">{{ message.body }}</p>
			<label class="flex flex-col gap-2 text-13 font-medium text-muted">
				{{ copy.reply }}
				<textarea v-model="draft" rows="3" :maxlength="maxLength" :placeholder="copy.placeholder" class="w-full resize-none rounded-xl bg-bg px-3.5 py-3 text-16 leading-normal font-normal text-ink rim rim-border-strong placeholder:text-muted"></textarea>
			</label>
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
