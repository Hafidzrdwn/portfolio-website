<script setup lang="ts">
import { computed, ref } from 'vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import { imageUrl } from '@/lib/images/limits';
import type { InboxMessage } from '@/lib/inbox/inbox';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { drawQuestions, maxAnswered, type Question } from '@/lib/inbox/story-questions';
import type { Kind } from '@/lib/messages/messages';
import InboxShare from './InboxShare.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ messages: InboxMessage[]; copy: InboxCopy; kindNames: Record<Kind, string>; figure: string }>();
defineEmits<{ close: []; shared: [] }>();

/** What stands in the bubble. Nobody else can open a draft. */
function replyText({ reply, replyResource, replyImages }: InboxMessage) {
	if (reply) return reply;
	if (replyResource && replyResource.status !== 'draft') return `${props.copy.image.resource}: ${replyResource.titles.id}`;
	return replyImages.length ? props.copy.questions.imageReply : undefined;
}
const questions: Question[] = props.messages.map((message) => {
	const { alias, kind, body, bodyImage, sentAt } = message;
	return { alias: aliasName(alias, 'id'), kind: props.kindNames[kind], body: body || props.copy.guestImage.only, image: !body && bodyImage ? imageUrl(bodyImage) : undefined, sentAt, reply: replyText(message) };
});
const hasReplies = questions.some(({ reply }) => reply);
const hasRoom = questions.length <= maxAnswered;
const withReplies = ref(hasReplies && hasRoom);
const hint = hasReplies ? !hasRoom && props.copy.questions.tooMany.replace('{max}', String(maxAnswered)) : props.copy.questions.noReplies;

const draw = computed(() => {
	const shown = withReplies.value ? questions : questions.map((question) => ({ ...question, reply: undefined }));
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawQuestions(canvas, theme, figure, shown);
});
</script>

<template>
	<InboxShare :title="copy.questions.title" :copy="copy.share" :figure="figure" file-name="pesan-anonim.png" :draw="draw" @close="$emit('close')" @shared="$emit('shared')">
		<div class="flex flex-col gap-2">
			<InboxSwitch v-model="withReplies" :label="copy.questions.withReplies" :disabled="!hasReplies || !hasRoom" />
			<p class="text-14 leading-normal text-muted">{{ hint || copy.questions.lead.replace('{count}', String(messages.length)) }}</p>
		</div>
	</InboxShare>
</template>
