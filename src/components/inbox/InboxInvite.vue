<script setup lang="ts">
import { computed, ref } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { drawInvite } from '@/lib/inbox/story-invite';
import InboxShare from './InboxShare.vue';

const props = defineProps<{ copy: InboxCopy; figure: string }>();
defineEmits<{ close: [] }>();

const { lines } = props.copy.invite;
const text = ref(lines[0]);
const draw = computed(() => {
	const words = text.value.trim() || lines[0];
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawInvite(canvas, theme, figure, words);
});
const nextLine = () => (text.value = lines[(lines.indexOf(text.value) + 1) % lines.length]);
</script>

<template>
	<InboxShare :title="copy.invite.title" :copy="copy.share" :figure="figure" file-name="ajakan-pesan-anonim.png" :draw="draw" @close="$emit('close')">
		<div class="flex flex-col gap-1">
			<div class="flex items-center justify-between gap-3">
				<label for="invite-text" class="text-13 font-medium text-muted">{{ copy.invite.textLabel }}</label>
				<button type="button" class="-mr-2 min-h-11 rounded-lg px-2 text-13 font-medium text-ink underline decoration-border-strong underline-offset-4" @click="nextLine">{{ copy.invite.next }}</button>
			</div>
			<textarea id="invite-text" v-model="text" rows="2" maxlength="90" class="w-full resize-none rounded-xl bg-bg px-3.5 py-3 text-16 leading-normal text-ink rim rim-border-strong" @keydown.enter.prevent></textarea>
		</div>
	</InboxShare>
</template>
