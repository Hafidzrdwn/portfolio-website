<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import { setScrollLocked } from '@/lib/site/scroll';
import { copyText } from '@/lib/ui/copy';
import { storySize, type StoryTheme } from '@/lib/inbox/story-canvas';
import ActionButton from '@/components/ui/ActionButton.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';

const props = defineProps<{ title: string; path?: string; copy: InboxCopy['share']; figure: string; fileName: string; draw: (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => Promise<void> }>();
const emit = defineEmits<{ close: []; shared: [] }>();

const link = () => `${new URL(import.meta.env.SITE).origin}${props.path ?? '/id/messages/'}?utm_source=instagram`;
const type = 'image/png';
const dialog = ref<HTMLDialogElement>();
const canvas = ref<HTMLCanvasElement>();
const theme = ref<StoryTheme>('dark');
const opensApps = ref(false);
const status = ref('');
const themes = (Object.keys(props.copy.themes) as StoryTheme[]).map((value) => ({ value, label: props.copy.themes[value] }));
const figure = new Image();
figure.src = props.figure;

// Made ahead of the tap: a browser only opens the share sheet right after one.
let file: Promise<File>;
async function makeFile() {
	await props.draw(canvas.value!, theme.value, figure);
	const blob = await new Promise<Blob | null>((resolve) => canvas.value!.toBlob(resolve, type));
	return new File([blob!], props.fileName, { type });
}
const redraw = () => (file = makeFile());

onMounted(() => {
	dialog.value!.showModal();
	setScrollLocked(true);
	// A computer can have a share menu too, but Instagram is not in it.
	opensApps.value = matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [new File([], props.fileName, { type })] });
	redraw();
});
onBeforeUnmount(() => setScrollLocked(false));
watch([theme, () => props.draw], redraw);

async function share() {
	const copying = copyText(link());
	try {
		await navigator.share({ files: [await file] });
		emit('shared');
	} catch (error) {
		// Closing the share sheet is no failure.
		if ((error as Error).name !== 'AbortError') return void (status.value = props.copy.shareFailed);
	}
	status.value = (await copying) ? props.copy.shared : props.copy.copyFailed;
}

async function download() {
	const href = URL.createObjectURL(await file);
	Object.assign(document.createElement('a'), { href, download: props.fileName }).click();
	setTimeout(() => URL.revokeObjectURL(href), 10_000);
	status.value = props.copy.downloaded;
	emit('shared');
}

async function copyLink() {
	status.value = (await copyText(link())) ? props.copy.copied : props.copy.copyFailed;
}
</script>

<template>
	<dialog
		ref="dialog"
		:aria-label="title"
		class="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(44rem,100vw-1.5rem)] max-w-none overscroll-contain rounded-sheet bg-surface-raised text-ink rim rim-border backdrop:bg-scrim"
		@close="emit('close')"
		@click.self="dialog!.close()"
	>
		<div class="flex flex-col gap-5 p-5 sm:flex-row sm:gap-7 sm:p-6">
			<canvas ref="canvas" v-bind="storySize" role="img" :aria-label="copy.preview" class="mx-auto h-[min(42dvh,26rem)] rounded-xl bg-bg-muted sm:h-auto sm:max-h-[calc(100dvh-5rem)] sm:w-64 sm:self-start"></canvas>
			<div class="flex flex-1 flex-col gap-4">
				<!-- Takes the focus, or a phone would open its keyboard for the first text field. -->
				<h2 tabindex="-1" autofocus class="font-display text-24 leading-tight font-semibold text-ink-strong outline-none max-sm:sr-only">{{ title }}</h2>
				<slot />
				<ChoiceChips v-model="theme" name="story-theme" :label="copy.themeLabel" :options="themes" />
				<div class="grid grid-cols-2 gap-2">
					<ActionButton look="main" class="col-span-2" :disabled="!opensApps" @click="share">{{ copy.share }}</ActionButton>
					<ActionButton @click="download">{{ copy.download }}</ActionButton>
					<ActionButton @click="copyLink">{{ copy.copyLink }}</ActionButton>
				</div>
				<p role="status" class="text-14 leading-normal text-muted">{{ status || (opensApps ? copy.hint : copy.phoneOnly) }}</p>
				<ActionButton class="sm:mt-auto sm:self-start" @click="dialog!.close()">{{ copy.close }}</ActionButton>
			</div>
		</div>
	</dialog>
</template>
