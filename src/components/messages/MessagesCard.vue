<script setup lang="ts">
import ImageStrip from '@/components/images/ImageStrip.vue';
import RichText from '@/components/rich-text/RichText.vue';
import HeartButton from '@/components/ui/HeartButton.vue';
import { aliasName } from '@/data/aliases';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { bodyBlocksOf, hasReply, kindDot, sentTime, type MessagesCopy, type ShownMessage } from '@/lib/messages/messages';
import MessagesReply from './MessagesReply.vue';

defineProps<{ message: ShownMessage; copy: MessagesCopy; lang: Lang; locale: string; receipt?: string }>();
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
		<MessagesReply v-if="hasReply(message)" :message="message" :copy="copy.wall" :lang="lang" />
		<footer class="flex items-center justify-between">
			<time :datetime="message.sentAt" class="font-mono text-12 text-muted">{{ sentTime(message.sentAt, locale) }}</time>
			<HeartButton :item="{ message: message.id }" :hearts="message.hearts" :receipt="receipt" :label="copy.wall.heart" class="tap-area -mr-2 px-2 py-1.5 text-13" />
		</footer>
	</article>
</template>
