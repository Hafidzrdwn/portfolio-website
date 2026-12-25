<script setup lang="ts">
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import { imageUrl } from '@/lib/images/limits';
import type { InboxMessage } from '@/lib/inbox/inbox';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { drawQuestions } from '@/lib/inbox/story-questions';
import type { Kind } from '@/lib/messages/messages';
import InboxShare from './InboxShare.vue';

const props = defineProps<{ messages: InboxMessage[]; copy: InboxCopy; kindNames: Record<Kind, string>; figure: string }>();
defineEmits<{ close: []; shared: [] }>();

const questions = props.messages.map(({ alias, kind, body, bodyImage, sentAt }) => ({ alias: aliasName(alias, 'id'), kind: props.kindNames[kind], body: body || props.copy.guestImage.only, image: !body && bodyImage ? imageUrl(bodyImage) : undefined, sentAt }));
const draw = (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawQuestions(canvas, theme, figure, questions);
</script>

<template>
	<InboxShare :title="copy.questions.title" :copy="copy.share" :figure="figure" file-name="pesan-anonim.png" :draw="draw" @close="$emit('close')" @shared="$emit('shared')">
		<p class="text-14 leading-normal text-muted">{{ copy.questions.lead.replace('{count}', String(messages.length)) }}</p>
	</InboxShare>
</template>
