<script setup lang="ts">
import { computed, nextTick, onBeforeMount, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { aliasName } from '@/data/aliases';
import type { EditorCopy } from '@/data/editor';
import type { Lang } from '@/i18n';
import type { StoredImage } from '@/lib/images/limits';
import { clearDraft, keepDraft, keptDraft } from '@/lib/messages/message-draft';
import { kinds, maxLength, sendMessage, type Kind, type MessagesCopy, type SendAnswer } from '@/lib/messages/messages';
import { plainText, type Block } from '@/lib/rich-text/blocks';
import MessagesPaper from './MessagesPaper.vue';
import MessagesSent from './MessagesSent.vue';

const props = defineProps<{ copy: MessagesCopy['form']; editorCopy: EditorCopy; lang: Lang }>();

// Nothing can be sent before the script runs, or the browser would put the message in the address.
const ready = ref(false);
const kind = ref<Kind>('hello');
const blocks = ref<Block[]>([]);
const images = ref<StoredImage[]>([]);
const uploading = ref(false);
const trap = ref('');
const sending = ref(false);
const error = ref<SendAnswer['error']>();
const alias = ref<number>();
const paper = ref<InstanceType<typeof MessagesPaper>>();

const sent = computed(() => alias.value !== undefined);

onBeforeMount(() => ({ kind: kind.value, blocks: blocks.value, images: images.value } = keptDraft()));
onMounted(() => (ready.value = true));
onBeforeUnmount(() => keepDraft({ kind: kind.value, blocks: blocks.value, images: images.value }));
watch(blocks, () => (error.value = undefined));

async function send() {
	if (sending.value || uploading.value) return;
	const { length } = plainText(blocks.value);
	error.value = length < 2 ? 'length' : length > maxLength ? 'long' : undefined;
	if (error.value) return paper.value?.focus();
	sending.value = true;
	const answer = await sendMessage(kind.value, blocks.value, images.value, trap.value);
	sending.value = false;
	if (answer.error !== undefined) return void (error.value = answer.error);
	alias.value = answer.alias;
	blocks.value = [];
	images.value = [];
	clearDraft();
}

async function writeAgain() {
	alias.value = undefined;
	await nextTick();
	paper.value?.focus();
}

const leave = 'transition-[opacity,translate,scale] duration-200 ease-out motion-reduce:transition-opacity';
</script>

<template>
	<div class="relative overflow-hidden rounded-sheet corner-glow-tight p-5 outline -outline-offset-1 outline-night-edge **:focus-visible:outline-paper sm:p-7">
		<form :class="['flex flex-col gap-4', leave, sent && 'opacity-0']" :inert="sent" @submit.prevent="send">
			<h2 class="font-display text-24 leading-tight font-semibold text-paper">{{ copy.title }}</h2>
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
				v-model:sending="uploading"
				:class="[leave, sent && 'motion-safe:-translate-y-10 motion-safe:scale-90']"
				:copy="copy"
				:editor-copy="editorCopy"
				:placeholder="copy.placeholders[kind]"
				:error="error && 'message-error'"
			/>
			<div class="absolute -left-[999rem]" aria-hidden="true">
				<label>{{ copy.trap }}<input v-model="trap" type="text" name="trap" tabindex="-1" autocomplete="off" /></label>
			</div>
			<p v-if="error" id="message-error" role="alert" class="text-14 text-paper">{{ copy.errors[error] }}</p>
			<button
				type="submit"
				:disabled="!ready || sending || uploading"
				class="rounded-xl bg-success px-5 py-3.5 text-16 font-semibold text-on-success transition-[scale,opacity] duration-150 ease-out disabled:opacity-70 motion-safe:enabled:active:scale-96"
			>
				{{ sending ? copy.sending : copy.send }}
			</button>
			<p class="text-center text-13 text-night-muted">{{ copy.note }}</p>
		</form>
		<MessagesSent v-if="alias !== undefined" :alias="aliasName(alias, lang)" :copy="copy.sent" @again="writeAgain" />
	</div>
</template>
