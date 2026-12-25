<script setup lang="ts">
import { computed, ref } from 'vue';
import InboxShare from '@/components/inbox/InboxShare.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import { noteLabels } from '@/data/note-labels';
import type { AdminCopy } from '@/data/resource-admin';
import type { Lang } from '@/i18n';
import type { StoryTheme } from '@/lib/inbox/story-canvas';
import { drawResource } from '@/lib/inbox/story-resource';
import { dayOf, resourcePath, type SharedResource } from '@/lib/resources/resources';

const props = defineProps<{ copy: AdminCopy; notes: Record<Lang, SharedResource>; figure: string }>();
defineEmits<{ close: [] }>();

const lang = ref<Lang>('id');
const langs = (['id', 'en'] as Lang[]).map((value) => ({ value, label: props.copy.langs[value] }));
const { hostname } = new URL(import.meta.env.SITE);
const draw = computed(() => {
	const { title, summary, tags, sharedAt, listed } = props.notes[lang.value];
	const story = { title, summary, tags, day: dayOf(sharedAt, noteLabels[lang.value].locale), address: listed ? `${hostname}/resources` : hostname };
	const words = props.copy.story.image[lang.value];
	return (canvas: HTMLCanvasElement, theme: StoryTheme, figure: HTMLImageElement) => drawResource(canvas, theme, figure, story, words);
});
</script>

<template>
	<InboxShare :title="copy.story.title" :path="resourcePath(notes[lang].slug, lang)" :copy="copy.inbox.share" :figure="figure" file-name="resource.png" :draw="draw" @close="$emit('close')">
		<ChoiceChips v-model="lang" name="story-lang" :label="copy.story.language" :options="langs" />
	</InboxShare>
</template>
