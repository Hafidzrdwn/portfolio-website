<script setup lang="ts">
import { ref } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { copyText } from '@/lib/ui/copy';

const props = defineProps<{ copy: AdminCopy; slug: string }>();
const status = ref('');
const { origin } = new URL(import.meta.env.SITE);
const addresses = [
	{ lang: props.copy.langs.id, path: `/id/resources/${props.slug}/` },
	{ lang: props.copy.langs.en, path: `/resources/${props.slug}/` },
];

async function copyAddress(path: string) {
	status.value = (await copyText(origin + path)) ? props.copy.share.copied : props.copy.share.copyFailed;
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
		<p role="status" class="text-14 text-muted empty:hidden">{{ status }}</p>
	</div>
</template>
