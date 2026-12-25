<script setup lang="ts">
import { ref } from 'vue';
import RichText from '@/components/rich-text/RichText.vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import { aliasName } from '@/data/aliases';
import type { Lang } from '@/i18n';
import { bodyBlocksOf, hasReply, sentTime, type MessagesCopy, type OwnMessage } from '@/lib/messages/messages';
import MessagesReceipt from './MessagesReceipt.vue';
import MessagesReply from './MessagesReply.vue';

defineProps<{ message: OwnMessage; copy: MessagesCopy; lang: Lang; locale: string }>();
defineEmits<{ forget: [] }>();

const asking = ref(false);
</script>

<template>
	<article class="flex flex-col gap-3 rounded-panel bg-surface-raised p-5 rim rim-border">
		<header class="flex flex-col gap-1">
			<h3 class="text-15 font-semibold text-ink-strong">{{ aliasName(message.alias, lang) }}</h3>
			<p class="text-12 text-muted">
				{{ copy.form.kinds[message.kind] }}, <time :datetime="message.sentAt">{{ sentTime(message.sentAt, locale) }}</time>
			</p>
		</header>
		<RichText v-if="message.body" :blocks="bodyBlocksOf(message)" class="text-15 leading-[1.6] text-ink" />
		<p v-else class="text-15 text-muted">{{ copy.own.onlyImage }}</p>
		<MessagesReply v-if="hasReply(message)" :message="message" :copy="copy.wall" :lang="lang" />
		<p v-else class="text-14 text-muted">{{ copy.own.waiting }}</p>
		<div v-if="asking" role="group" :aria-label="copy.own.confirm" class="flex flex-wrap gap-2">
			<p role="status" class="w-full text-14 leading-normal text-pretty text-ink">{{ copy.own.confirm }}</p>
			<ActionButton look="danger" @click="$emit('forget')">{{ copy.own.yes }}</ActionButton>
			<ActionButton @click="asking = false">{{ copy.own.no }}</ActionButton>
		</div>
		<MessagesReceipt v-else :receipt="message.receipt" :awaited="message.awaited" :replied="hasReply(message)" :copy="copy.form.receipt" :lang="lang">
			<ActionButton @click="asking = true">{{ copy.own.forget }}</ActionButton>
		</MessagesReceipt>
	</article>
</template>
