<script setup lang="ts">
import { computed, ref } from 'vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import type { InboxMessage } from '@/lib/inbox/inbox';
import { drawStory } from '@/lib/inbox/story';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import InboxShare from './InboxShare.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy; kindName: string; figure: string }>();
defineEmits<{ close: []; shared: [] }>();

const withReply = ref(!!props.message.reply);
const draw = computed(() => {
	const { alias, body, reply, shown } = props.message;
	const story = { alias: aliasName(alias, 'id'), kind: props.kindName, body, reply: (withReply.value && reply) || undefined, onWeb: shown };
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawStory(canvas, theme, figure, story);
});
</script>

<template>
	<InboxShare :title="copy.story.title" :copy="copy.share" :figure="figure" file-name="pesan-anonim.png" :draw="draw" @close="$emit('close')" @shared="$emit('shared')">
		<InboxSwitch v-if="message.reply" v-model="withReply" :label="copy.story.withReply" />
		<p v-else class="text-14 text-muted">{{ copy.story.noReply }}</p>
	</InboxShare>
</template>
