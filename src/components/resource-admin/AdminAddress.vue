<script setup lang="ts">
import { ref, shallowRef } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { AdminCopy } from '@/data/resource-admin';
import type { Lang } from '@/i18n';
import { sharedNote } from '@/lib/resources/owner-resources';
import { resourcePath, type SharedResource } from '@/lib/resources/resources';
import { copyText } from '@/lib/ui/copy';
import AdminStory from './AdminStory.vue';

const props = defineProps<{ copy: AdminCopy; slug: string; figure: string; isChanged: boolean }>();
const status = ref('');
const sharing = shallowRef<Record<Lang, SharedResource>>();
const { origin } = new URL(import.meta.env.SITE);
const addresses = (['id', 'en'] as Lang[]).map((lang) => ({ lang: props.copy.langs[lang], path: resourcePath(props.slug, lang) }));

async function copyAddress(path: string) {
	status.value = (await copyText(origin + path)) ? props.copy.share.copied : props.copy.share.copyFailed;
}

/** The story shows what readers see, not what is being written. */
async function openStory() {
	const [id, en] = await Promise.all([sharedNote(props.slug, 'id'), sharedNote(props.slug, 'en')]);
	status.value = id && en ? '' : props.copy.share.storyFailed;
	if (id && en) sharing.value = { id, en };
}
</script>

<template>
	<div class="flex flex-col gap-3 border-t border-border pt-4">
		<h3 class="text-13 font-medium text-muted">{{ copy.share.address }}</h3>
		<ul class="flex flex-col gap-3">
			<li v-for="{ lang, path } in addresses" :key="path" class="flex items-center gap-x-4 gap-y-2 max-sm:flex-col max-sm:items-start">
				<p class="flex-1 text-14 leading-normal wrap-anywhere text-ink"><span class="text-muted">{{ lang }}</span><br />{{ path }}</p>
				<div class="flex gap-2">
					<ActionButton :aria-label="`${copy.share.copy} ${lang}`" @click="copyAddress(path)">{{ copy.share.copy }}</ActionButton>
					<ActionButton :aria-label="`${copy.share.open} ${lang}`" :href="path" target="_blank">{{ copy.share.open }}</ActionButton>
				</div>
			</li>
		</ul>
		<ActionButton class="self-start" :disabled="isChanged" @click="openStory">{{ copy.share.story }}</ActionButton>
		<p role="status" class="text-14 text-muted empty:hidden">{{ status }}</p>
		<AdminStory v-if="sharing" :notes="sharing" :copy="copy" :figure="figure" @close="sharing = undefined" />
	</div>
</template>
