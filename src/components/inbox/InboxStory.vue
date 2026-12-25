<script setup lang="ts">
import { computed, ref } from 'vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import type { InboxMessage } from '@/lib/inbox/inbox';
import { imageUrl } from '@/lib/images/limits';
import { drawStory } from '@/lib/inbox/story';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { hasReply } from '@/lib/messages/messages';
import InboxShare from './InboxShare.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy; kindName: string; figure: string }>();
defineEmits<{ close: []; shared: [] }>();

const withReply = ref(hasReply(props.message));
const withImage = ref(false);
const { replyImages } = props.message;
const pickedImage = ref(replyImages[0]);
const draw = computed(() => {
	const { alias, body, sentAt, reply, repliedAt, shown } = props.message;
	const story = { alias: aliasName(alias, 'id'), kind: props.kindName, body: body || props.copy.guestImage.only, sentAt, reply: (withReply.value && reply) || undefined, repliedAt: repliedAt ?? undefined, image: withReply.value && withImage.value ? imageUrl(pickedImage.value) : undefined, onWeb: shown };
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawStory(canvas, theme, figure, story);
});
</script>

<template>
	<InboxShare :title="copy.story.title" :copy="copy.share" :figure="figure" file-name="pesan-anonim.png" :draw="draw" @close="$emit('close')" @shared="$emit('shared')">
		<div v-if="hasReply(message)">
			<InboxSwitch v-model="withReply" :label="copy.story.withReply" />
			<InboxSwitch v-if="replyImages.length" v-model="withImage" :label="copy.story.withImage" :disabled="!withReply" />
			<fieldset v-if="withReply && withImage && replyImages.length > 1" class="flex gap-2 pt-1">
				<legend class="sr-only">{{ copy.story.whichImage }}</legend>
				<label v-for="(image, index) in replyImages" :key="image.id" class="cursor-pointer rounded-lg p-0.5 rim rim-border-strong has-checked:rim-success has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink-strong">
					<input v-model="pickedImage" type="radio" name="story-image" :value="image" class="sr-only" />
					<img :src="imageUrl(image, true)" :alt="`${copy.editor.image} ${index + 1}`" width="64" height="64" class="size-16 rounded-md object-cover" />
				</label>
			</fieldset>
		</div>
		<p v-else class="text-14 text-muted">{{ copy.story.noReply }}</p>
	</InboxShare>
</template>
