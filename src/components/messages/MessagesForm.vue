<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { aliasName } from '@/data/aliases';
import type { Lang } from '@/i18n';
import { clearDraft, keepDraft, keptDraft } from '@/lib/messages/message-draft';
import { kinds, maxLength, sendMessage, type Kind, type MessagesCopy, type SendAnswer } from '@/lib/messages/messages';
import MessagesDice from './MessagesDice.vue';
import MessagesSent from './MessagesSent.vue';

const props = defineProps<{ copy: MessagesCopy['form']; lang: Lang }>();

// Nothing can be sent before the script runs, or the browser would put the message in the address.
const ready = ref(false);
const kind = ref<Kind>('hello');
const body = ref('');
const trap = ref('');
const sending = ref(false);
const error = ref<SendAnswer['error']>();
const alias = ref<number>();
const paper = ref<HTMLTextAreaElement>();

const sent = computed(() => alias.value !== undefined);
const canRoll = computed(() => !body.value.trim() || props.copy.ideas.includes(body.value));

onMounted(() => {
	({ kind: kind.value, body: body.value } = keptDraft());
	ready.value = true;
});
onBeforeUnmount(() => keepDraft(kind.value, body.value));

async function send() {
	if (sending.value) return;
	error.value = body.value.trim().length < 2 ? 'length' : undefined;
	if (error.value) return paper.value?.focus();
	sending.value = true;
	const answer = await sendMessage(kind.value, body.value, trap.value);
	sending.value = false;
	if (answer.error !== undefined) return void (error.value = answer.error);
	alias.value = answer.alias;
	body.value = '';
	clearDraft();
}

async function writeAgain() {
	alias.value = undefined;
	await nextTick();
	paper.value?.focus({ preventScroll: true });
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
			<div :class="['rounded-panel bg-paper p-1', leave, sent && 'motion-safe:-translate-y-10 motion-safe:scale-90']">
				<textarea
					ref="paper"
					v-model="body"
					name="body"
					rows="4"
					:maxlength="maxLength"
					:placeholder="copy.placeholders[kind]"
					:aria-label="copy.bodyLabel"
					:aria-invalid="!!error"
					:aria-describedby="error && 'message-error'"
					class="block w-full resize-none rounded-xl bg-transparent px-3.5 pt-3 pb-1 text-16 leading-[1.5] text-paper-ink outline-none placeholder:text-paper-ink/60"
					@input="error = undefined"
				></textarea>
				<div class="flex h-10 items-center justify-between pr-3.5 pl-1.5">
					<MessagesDice v-if="canRoll" :ideas="copy.ideas" :label="copy.dice" @roll="body = $event" />
					<span class="ml-auto font-mono text-12 text-paper-ink/65 tabular-nums">{{ body.length }}/{{ maxLength }}</span>
				</div>
			</div>
			<div class="absolute -left-[999rem]" aria-hidden="true">
				<label>{{ copy.trap }}<input v-model="trap" type="text" name="trap" tabindex="-1" autocomplete="off" /></label>
			</div>
			<p v-if="error" id="message-error" role="alert" class="text-14 text-paper">{{ copy.errors[error] }}</p>
			<button
				type="submit"
				:disabled="!ready || sending"
				class="rounded-xl bg-success px-5 py-3.5 text-16 font-semibold text-on-success transition-[scale,opacity] duration-150 ease-out disabled:opacity-70 motion-safe:enabled:active:scale-96"
			>
				{{ sending ? copy.sending : copy.send }}
			</button>
			<p class="text-center text-13 text-night-muted">{{ copy.note }}</p>
		</form>
		<MessagesSent v-if="alias !== undefined" :alias="aliasName(alias, lang)" :copy="copy.sent" @again="writeAgain" />
	</div>
</template>
