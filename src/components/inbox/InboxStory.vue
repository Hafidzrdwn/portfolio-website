<script setup lang="ts">
import { computed, ref } from 'vue';
import { aliasName } from '@/data/aliases';
import type { InboxCopy } from '@/data/inbox';
import type { InboxMessage } from '@/lib/inbox/inbox';
import { imageUrl } from '@/lib/images/limits';
import { drawStory } from '@/lib/inbox/story';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { hasReply } from '@/lib/messages/messages';
import { resourcePath } from '@/lib/resources/resources';
import InboxShare from './InboxShare.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy; kindName: string; figure: string }>();
defineEmits<{ close: []; shared: [] }>();

const { body, bodyImage, replyImages, replyResource } = props.message;
// A message that is only a picture is nothing without it.
const withBodyImage = ref(!body);
const withReply = ref(hasReply(props.message));
const withImage = ref(false);
// Nobody else can open a draft.
const resource = replyResource?.status === 'draft' ? null : replyResource;
const pickedImage = ref(replyImages[0]);
const draw = computed(() => {
	const { alias, sentAt, reply, repliedAt, shown } = props.message;
	const shownBodyImage = withBodyImage.value && bodyImage ? imageUrl(bodyImage) : undefined;
	const message = { alias: aliasName(alias, 'id'), kind: props.kindName, sentAt, body: body || (shownBodyImage ? undefined : props.copy.guestImage.only), bodyImage: shownBodyImage, onWeb: shown };
	const answer = { reply: reply ?? undefined, repliedAt: repliedAt ?? undefined, replyImage: withImage.value ? imageUrl(pickedImage.value) : undefined, resource: resource?.titles.id };
	const story = { ...message, ...(withReply.value && answer) };
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawStory(canvas, theme, figure, story);
});
const path = computed(() => (withReply.value && resource ? resourcePath(resource.slug!, 'id') : undefined));
</script>

<template>
	<InboxShare :title="copy.story.title" :path="path" :copy="copy.share" :figure="figure" file-name="pesan-anonim.png" :draw="draw" @close="$emit('close')" @shared="$emit('shared')">
		<div v-if="hasReply(message) || (body && bodyImage)">
			<InboxSwitch v-if="body && bodyImage" v-model="withBodyImage" :label="copy.story.withBodyImage" />
			<InboxSwitch v-if="hasReply(message)" v-model="withReply" :label="copy.story.withReply" />
			<InboxSwitch v-if="replyImages.length" v-model="withImage" :label="copy.story.withImage" :disabled="!withReply" />
			<fieldset v-if="withReply && withImage && replyImages.length > 1" class="flex gap-2 pt-1">
				<legend class="sr-only">{{ copy.story.whichImage }}</legend>
				<label v-for="(image, index) in replyImages" :key="image.id" class="cursor-pointer rounded-lg p-0.5 rim rim-border-strong has-checked:rim-success has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink-strong">
					<input v-model="pickedImage" type="radio" name="story-image" :value="image" class="sr-only" />
					<img :src="imageUrl(image, true)" :alt="`${copy.editor.image} ${index + 1}`" width="64" height="64" class="size-16 rounded-md object-cover" />
				</label>
			</fieldset>
		</div>
		<p v-if="!hasReply(message)" class="text-14 text-muted">{{ copy.story.noReply }}</p>
	</InboxShare>
</template>
