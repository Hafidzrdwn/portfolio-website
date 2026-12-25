<script setup lang="ts">
import { computed, nextTick, onBeforeMount, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import Notice from '@/components/ui/Notice.vue';
import { aliasName } from '@/data/aliases';
import type { EditorCopy } from '@/data/editor';
import type { Lang } from '@/i18n';
import type { StoredImage } from '@/lib/images/limits';
import { sendImages } from '@/lib/images/upload';
import { clearDraft, keepDraft, keptDraft } from '@/lib/messages/message-draft';
import { hasLink, kinds, maxLength, messageRoom, requestGuestImage, sendMessage, type Kind, type MessagesCopy, type Mistake, type Room } from '@/lib/messages/messages';
import { obstacleOf, type Obstacle } from '@/lib/messages/obstacle';
import { keepReceipt } from '@/lib/messages/receipts';
import { plainText, type Block } from '@/lib/rich-text/blocks';
import MessagesPaper from './MessagesPaper.vue';
import MessagesSent from './MessagesSent.vue';

const props = defineProps<{ copy: MessagesCopy['form']; editorCopy: EditorCopy; lang: Lang }>();

// Nothing can be sent before the script runs, or the browser would put the message in the address.
const ready = ref(false);
const kind = ref<Kind>('hello');
const blocks = ref<Block[]>([]);
const images = ref<StoredImage[]>([]);
const trap = ref('');
const sending = ref(false);
const mistake = ref<Mistake>();
const obstacle = ref<Obstacle>();
const sent = ref<{ alias: number; receipt: string }>();
const paper = ref<InstanceType<typeof MessagesPaper>>();
const room = ref<Room>({ messages: 'open', images: 'open' });

const text = computed(() => plainText(blocks.value));
const closed = computed(() => (room.value.messages === 'open' ? undefined : props.copy.closed[room.value.messages]));
const isBlank = computed(() => !text.value && !images.value.length);
const imageHint = computed(() => (room.value.images === 'open' || closed.value || obstacle.value ? '' : props.editorCopy.problems[room.value.images]));

// Without an answer the form stays open, the database has the last word anyway.
const lookForRoom = async () => (room.value = await messageRoom().catch(() => room.value));

onBeforeMount(() => ({ kind: kind.value, blocks: blocks.value, images: images.value } = keptDraft()));
onMounted(() => {
	ready.value = true;
	lookForRoom();
});
onBeforeUnmount(() => keepDraft({ kind: kind.value, blocks: blocks.value, images: images.value }));
watch([blocks, images], () => (mistake.value = obstacle.value = undefined));

function findMistake(): Mistake | undefined {
	if (text.value.length < 2 && !images.value.length) return 'length';
	if (text.value.length > maxLength) return 'long';
	return hasLink(text.value) ? 'link' : undefined;
}

async function send() {
	if (sending.value || closed.value) return;
	obstacle.value = undefined;
	mistake.value = findMistake();
	if (mistake.value) return paper.value?.focus();
	sending.value = true;
	try {
		if (!trap.value) await sendImages(images.value, requestGuestImage);
		const answer = await sendMessage(kind.value, blocks.value, images.value, trap.value);
		if (answer.error === 'limit' || answer.error === 'full') return void (room.value = { ...room.value, messages: answer.error });
		if (answer.error !== undefined) return void (mistake.value = answer.error);
		sent.value = answer;
		keepReceipt(answer.receipt);
	} catch (error) {
		obstacle.value = obstacleOf(error, props.lang, props.copy, props.editorCopy);
		if (obstacle.value.images) room.value = { ...room.value, images: obstacle.value.images };
		return;
	} finally {
		sending.value = false;
	}
	blocks.value = [];
	images.value = [];
	clearDraft();
	lookForRoom();
}

async function sendWithoutImage() {
	images.value = [];
	await nextTick();
	await send();
}

async function writeAgain() {
	sent.value = undefined;
	await nextTick();
	paper.value?.focus();
}

const leave = 'transition-[opacity,translate,scale] duration-200 ease-out motion-reduce:transition-opacity';
</script>

<template>
	<div class="relative grid items-center overflow-hidden rounded-sheet corner-glow-tight p-5 outline -outline-offset-1 outline-night-edge **:focus-visible:outline-paper sm:p-7">
		<form :class="['col-start-1 row-start-1 flex min-w-0 flex-col gap-4', leave, sent && 'opacity-0']" :inert="!!sent" @submit.prevent="send">
			<h2 class="font-display text-24 leading-tight font-semibold text-paper">{{ copy.title }}</h2>
			<!-- The card is dark in both themes. -->
			<div v-if="closed && isBlank && !sent" data-theme="dark"><Notice look="limit" :title="closed.title" :text="closed.text" /></div>
			<template v-else>
				<fieldset class="flex flex-wrap gap-1.5">
					<legend class="sr-only">{{ copy.kindLabel }}</legend>
					<label
						v-for="option in kinds"
						:key="option"
						class="cursor-pointer rounded-full px-3 py-2 text-13 font-medium text-night-muted transition-[background-color,color] duration-150 ease-out rim rim-night-line has-checked:bg-paper has-checked:text-paper-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paper"
					>
						<input v-model="kind" type="radio" name="kind" :value="option" class="sr-only" />
						{{ copy.kinds[option] }}
					</label>
				</fieldset>
				<MessagesPaper
					ref="paper"
					v-model:blocks="blocks"
					v-model:images="images"
					:class="[leave, sent && 'motion-safe:-translate-y-10 motion-safe:scale-90']"
					:copy="copy"
					:editor-copy="editorCopy"
					:placeholder="copy.placeholders[kind]"
					:error="mistake ? 'message-error' : undefined"
					:has-image-room="room.images === 'open'"
				/>
				<div class="absolute -left-[999rem]" aria-hidden="true">
					<label>{{ copy.trap }}<input v-model="trap" type="text" name="trap" tabindex="-1" autocomplete="off" /></label>
				</div>
				<p v-if="mistake" id="message-error" role="alert" class="text-14 text-paper">{{ copy.errors[mistake] }}</p>
				<p v-if="imageHint" class="text-13 leading-normal text-night-muted">{{ imageHint }}</p>
				<div v-if="closed && !sent" data-theme="dark"><Notice look="limit" :title="closed.title" :text="`${closed.text} ${copy.kept}`" /></div>
				<div v-else-if="obstacle" data-theme="dark">
					<Notice :look="obstacle.look" :title="copy.unsent" :text="obstacle.text">
						<ActionButton v-if="obstacle.isImage && text.length > 1" @click="sendWithoutImage">{{ copy.withoutImage }}</ActionButton>
					</Notice>
				</div>
				<button
					type="submit"
					:disabled="!ready || sending || !!closed"
					class="rounded-xl bg-success px-5 py-3.5 text-16 font-semibold text-on-success transition-[scale,opacity] duration-150 ease-out disabled:opacity-70 motion-safe:enabled:active:scale-96"
				>
					{{ sending ? copy.sending : copy.send }}
				</button>
				<p class="text-center text-13 text-night-muted">{{ copy.note }}</p>
			</template>
		</form>
		<MessagesSent v-if="sent" class="col-start-1 row-start-1" :alias="aliasName(sent.alias, lang)" :receipt="sent.receipt" :copy="copy" :lang="lang" @again="writeAgain" />
	</div>
</template>
