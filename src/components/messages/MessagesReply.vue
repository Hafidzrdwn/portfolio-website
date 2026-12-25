<script setup lang="ts">
import ImageStrip from '@/components/images/ImageStrip.vue';
import ResourceCard from '@/components/resources/ResourceCard.vue';
import RichText from '@/components/rich-text/RichText.vue';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { replyBlocksOf, type MessagesCopy, type Reply } from '@/lib/messages/messages';

defineProps<{ message: Reply; copy: MessagesCopy['wall']; lang: Lang }>();
</script>

<template>
	<div class="flex flex-col gap-2 rounded-xl bg-success-soft px-4 py-3">
		<p class="text-12 font-semibold text-success-text">{{ copy.reply }}</p>
		<RichText v-if="message.reply" :blocks="replyBlocksOf(message)" class="-mt-1 text-14 leading-[1.6] text-ink" />
		<ImageStrip v-if="message.replyImages.length" :images="message.replyImages" :label="copy.image" :close="copy.closeImage" :missing="troubleCopy[lang].image" />
		<ResourceCard v-if="message.replyResource" :resource="message.replyResource" :label="copy.resource" :lang="lang" />
	</div>
</template>
