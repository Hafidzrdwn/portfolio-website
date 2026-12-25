<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import RichText from '@/components/rich-text/RichText.vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import { UploadError } from '@/lib/images/upload';
import { deleteMessage, maxReplyLength, saveReply, type InboxMessage } from '@/lib/inbox/inbox';
import { isLocked, refusalOf } from '@/lib/inbox/owner-call';
import { bodyBlocksOf, hasReply, kindDot, replyBlocksOf } from '@/lib/messages/messages';
import { blocksKey, plainText } from '@/lib/rich-text/blocks';
import ActionButton from '@/components/ui/ActionButton.vue';
import InboxDelete from './InboxDelete.vue';
import InboxGuestImage from './InboxGuestImage.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy; kindName: string; open: boolean; picking: boolean; picked: boolean; full: boolean }>();
const emit = defineEmits<{ toggle: []; keep: []; change: [changes: Partial<InboxMessage>]; gone: []; share: [] }>();

// The editor is the heaviest part of the page, so it arrives with the first message that is opened.
const InboxReply = defineAsyncComponent(() => import('./InboxReply.vue'));

const sentAt = new Date(props.message.sentAt);
const timeZone = 'Asia/Jakarta';
const time = `${sentAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone })}, ${sentAt.toLocaleTimeString('en-GB', { timeStyle: 'short', timeZone })}`;
const blocks = ref(replyBlocksOf(props.message));
const images = ref(props.message.replyImages);
const resource = ref(props.message.replyResource);
const status = ref('');
const saving = ref(false);
const keyOf = (text: typeof blocks.value, pictures: typeof images.value, note: typeof resource.value) => [blocksKey(text), ...pictures.map(({ id }) => id), note?.id].join();
const savedKey = computed(() => keyOf(replyBlocksOf(props.message), props.message.replyImages, props.message.replyResource));
const draftKey = computed(() => keyOf(blocks.value, images.value, resource.value));
const changed = computed(() => draftKey.value !== savedKey.value);
const blocked = computed(() => saving.value || plainText(blocks.value).length > maxReplyLength);
watch(savedKey, () => {
	blocks.value = replyBlocksOf(props.message);
	images.value = props.message.replyImages;
	resource.value = props.message.replyResource;
});
watch(draftKey, () => (status.value = ''));

function reasonOf(error: unknown) {
	const { card, editor, trouble } = props.copy;
	if (error instanceof UploadError) return editor.problems[error.problem];
	const refusal = refusalOf(error);
	return isLocked(refusal) ? card.locked : `${card.saveFailed} ${trouble[refusal]}`;
}

async function save(shown: boolean) {
	saving.value = true;
	try {
		emit('change', await saveReply(props.message, { blocks: blocks.value, images: images.value, resource: resource.value }, shown));
		status.value = props.copy.card.saved;
	} catch (error) {
		status.value = reasonOf(error);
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
					<span v-if="!message.read" class="shrink-0 rounded-full bg-success px-2 py-0.5 text-12 font-semibold text-on-success">{{ copy.card.unread }}</span>
					<span :class="['truncate text-15 text-ink-strong', message.read ? 'font-medium' : 'font-semibold']">{{ aliasName(message.alias, 'id') }}</span>
					<time :datetime="message.sentAt" class="ml-auto shrink-0 text-12 text-muted">{{ time }}</time>
				</span>
				<span v-if="!open" class="line-clamp-2 text-15 leading-normal font-normal wrap-anywhere text-ink">{{ message.body || copy.guestImage.only }}</span>
				<span class="flex flex-wrap gap-x-3 gap-y-1 text-12 font-normal text-muted">
					<span class="flex items-center gap-1.5"><span :class="['size-2 rounded-full', kindDot[message.kind]]"></span>{{ kindName }}</span>
					<span v-if="message.bodyImage">{{ copy.guestImage.has }}</span>
					<span v-if="message.shown">{{ copy.card.shown }}</span>
					<span v-if="hasReply(message)">{{ copy.card.replied }}</span>
					<span v-if="message.awaited" class="font-medium text-success-text">{{ copy.card.awaited }}</span>
					<span v-if="message.shared">{{ copy.card.shared }}</span>
					<span v-if="message.hearts" class="tabular-nums">♥ {{ message.hearts }}</span>
				</span>
			</button>
		</h2>
		<span v-if="picking" :class="['pointer-events-none absolute top-4 right-4 grid size-6 place-items-center rounded-full sm:top-5 sm:right-5', picked ? 'bg-success text-on-success' : 'rim rim-border-strong']" aria-hidden="true">
			<svg v-if="picked" class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
		</span>
		<button v-else type="button" :aria-label="copy.card.keep" :title="copy.card.keep" :aria-pressed="message.saved" :class="['absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-lg transition-[color,scale] duration-150 ease-out motion-safe:active:scale-90 sm:top-2.5 sm:right-2.5', message.saved ? 'text-success' : 'text-muted hover:text-ink-strong']" @click="emit('keep')">
			<svg :class="['size-5', message.saved && 'fill-current']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.5-6 4.5z" /></svg>
		</button>
		<div v-if="open" class="flex flex-col gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
			<RichText v-if="message.body" :blocks="bodyBlocksOf(message)" class="text-16 leading-[1.6] text-ink-strong" />
			<p v-else-if="!message.bodyImage" class="text-15 text-muted">{{ copy.guestImage.gone }}</p>
			<InboxGuestImage v-if="message.bodyImage" :image="message.bodyImage" :copy="copy.guestImage" :missing="copy.trouble.image" />
			<Suspense>
				<InboxReply v-model:blocks="blocks" v-model:images="images" v-model:resource="resource" :copy="copy.card" :editor-copy="copy.editor" :resource-copy="copy.resource" />
				<template #fallback><span class="h-52 rounded-xl bg-bg-muted motion-safe:animate-pulse"></span></template>
			</Suspense>
			<InboxSwitch v-model="shown" :label="copy.card.show" :disabled="blocked" />
			<div class="flex flex-wrap items-center gap-2">
				<ActionButton v-if="changed" look="main" :disabled="blocked" @click="save(message.shown)">{{ copy.card.save }}</ActionButton>
				<ActionButton @click="emit('share')">{{ copy.card.story }}</ActionButton>
				<InboxDelete :remove="() => deleteMessage(message)" :copy="copy.card" @gone="emit('gone')" />
			</div>
			<p role="status" class="text-14 text-muted empty:hidden">{{ status }}</p>
		</div>
	</article>
</template>
