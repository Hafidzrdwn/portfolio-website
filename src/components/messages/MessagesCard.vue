<script setup lang="ts">
import ImageStrip from '@/components/images/ImageStrip.vue';
import ResourceCard from '@/components/resources/ResourceCard.vue';
import RichText from '@/components/rich-text/RichText.vue';
import HeartButton from '@/components/ui/HeartButton.vue';
import { aliasName } from '@/data/aliases';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { bodyBlocksOf, hasReply, kindDot, replyBlocksOf, type MessagesCopy, type ShownMessage } from '@/lib/messages/messages';

const props = defineProps<{ message: ShownMessage; copy: MessagesCopy; lang: Lang; locale: string; receipt?: string }>();

const sentAt = new Date(props.message.sentAt);
const day = sentAt.toLocaleDateString(props.locale, { day: 'numeric', month: 'short', year: 'numeric' });
const time = `${day}, ${sentAt.toLocaleTimeString('en-GB', { timeStyle: 'short' })}`;
</script>

<template>
	<article class="flex flex-col gap-3 rounded-panel bg-surface-raised p-5 rim rim-border">
		<header class="flex items-baseline justify-between gap-3">
			<h3 class="text-15 font-semibold text-ink-strong">{{ aliasName(message.alias, lang) }}</h3>
			<p class="flex shrink-0 items-center gap-1.5 text-12 text-muted">
				<span :class="['size-2 rounded-full', kindDot[message.kind]]" aria-hidden="true"></span>
				{{ copy.form.kinds[message.kind] }}
			</p>
		</header>
		<RichText v-if="message.body" :blocks="bodyBlocksOf(message)" class="text-15 leading-[1.6] text-ink" />
		<ImageStrip v-if="message.bodyImage" :images="[message.bodyImage]" :label="copy.wall.bodyImage" :close="copy.wall.closeImage" :missing="troubleCopy[lang].image" />
		<div v-if="hasReply(message)" class="flex flex-col gap-2 rounded-xl bg-success-soft px-4 py-3">
			<p class="text-12 font-semibold text-success-text">{{ copy.wall.reply }}</p>
			<RichText v-if="message.reply" :blocks="replyBlocksOf(message)" class="-mt-1 text-14 leading-[1.6] text-ink" />
			<ImageStrip v-if="message.replyImages.length" :images="message.replyImages" :label="copy.wall.image" :close="copy.wall.closeImage" :missing="troubleCopy[lang].image" />
			<ResourceCard v-if="message.replyResource" :resource="message.replyResource" :label="copy.wall.resource" :lang="lang" />
		</div>
		<footer class="flex items-center justify-between">
			<time :datetime="message.sentAt" class="font-mono text-12 text-muted">{{ time }}</time>
			<HeartButton :item="{ message: message.id }" :hearts="message.hearts" :receipt="receipt" :label="copy.wall.heart" class="tap-area -mr-2 px-2 py-1.5 text-13" />
		</footer>
	</article>
</template>
