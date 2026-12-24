<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { aliasName } from '../../data/aliases';
import type { InboxCopy } from '../../data/inbox';
import type { InboxMessage } from '../../lib/inbox';
import { setScrollLocked } from '../../lib/scroll';
import { drawStory, storyFile, storySize, type StoryTheme } from '../../lib/story';
import InboxButton from './InboxButton.vue';
import InboxChoice from './InboxChoice.vue';
import InboxSwitch from './InboxSwitch.vue';

const props = defineProps<{ message: InboxMessage; copy: InboxCopy['story']; kindName: string; figure: string }>();
const emit = defineEmits<{ close: [] }>();

const link = `${new URL(import.meta.env.SITE).origin}/messages?utm_source=instagram`;
const dialog = ref<HTMLDialogElement>();
const canvas = ref<HTMLCanvasElement>();
const theme = ref<StoryTheme>('dark');
const withReply = ref(!!props.message.reply);
const canShare = ref(false);
const linkStatus = ref('');
const themes = (Object.keys(props.copy.themes) as StoryTheme[]).map((value) => ({ value, label: props.copy.themes[value] }));
const figure = new Image();
figure.src = props.figure;

const draw = () =>
	drawStory(canvas.value!, {
		alias: aliasName(props.message.alias, 'id'),
		kind: props.kindName,
		body: props.message.body,
		reply: (withReply.value && props.message.reply) || undefined,
		theme: theme.value,
		figure,
	});

onMounted(() => {
	dialog.value!.showModal();
	setScrollLocked(true);
	canShare.value = !!navigator.canShare?.({ files: [new File([], 'story.png', { type: 'image/png' })] });
	draw();
});
onBeforeUnmount(() => setScrollLocked(false));
watch([theme, withReply], draw);

async function share() {
	// Closing the share sheet rejects, which needs no message.
	await navigator.share({ files: [await storyFile(canvas.value!)] }).catch(() => {});
}

async function download() {
	const href = URL.createObjectURL(await storyFile(canvas.value!));
	Object.assign(document.createElement('a'), { href, download: 'pesan-anonim.png' }).click();
	setTimeout(() => URL.revokeObjectURL(href), 10_000);
}

async function copyLink() {
	linkStatus.value = await navigator.clipboard?.writeText(link).then(() => props.copy.copied, () => props.copy.copyFailed) ?? props.copy.copyFailed;
}
</script>

<template>
	<dialog
		ref="dialog"
		:aria-label="copy.title"
		class="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(44rem,100vw-1.5rem)] max-w-none overscroll-contain rounded-sheet bg-surface-raised text-ink rim rim-border backdrop:bg-scrim"
		@close="emit('close')"
		@click.self="dialog!.close()"
	>
		<div class="flex flex-col gap-5 p-5 sm:flex-row sm:gap-7 sm:p-6">
			<canvas ref="canvas" v-bind="storySize" role="img" :aria-label="copy.preview" class="mx-auto h-[min(46dvh,26rem)] rounded-xl bg-bg-muted sm:h-auto sm:max-h-[calc(100dvh-5rem)] sm:w-64 sm:self-start"></canvas>
			<div class="flex flex-1 flex-col gap-4">
				<h2 class="font-display text-24 leading-tight font-semibold text-ink-strong max-sm:sr-only">{{ copy.title }}</h2>
				<InboxChoice v-model="theme" name="story-theme" :label="copy.themeLabel" :options="themes" />
				<InboxSwitch v-if="message.reply" v-model="withReply" :label="copy.withReply" />
				<p v-else class="text-14 text-muted">{{ copy.noReply }}</p>
				<div class="flex flex-wrap gap-2">
					<InboxButton v-if="canShare" look="main" @click="share">{{ copy.share }}</InboxButton>
					<InboxButton :look="canShare ? undefined : 'main'" @click="download">{{ copy.download }}</InboxButton>
					<InboxButton @click="copyLink">{{ copy.copyLink }}</InboxButton>
				</div>
				<p role="status" class="text-14 leading-normal text-muted">{{ linkStatus || copy.hint }}</p>
				<InboxButton class="sm:mt-auto sm:self-start" @click="dialog!.close()">{{ copy.close }}</InboxButton>
			</div>
		</div>
	</dialog>
</template>
