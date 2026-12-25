<script setup lang="ts">
import { computed } from 'vue';
import RichEditor from '@/components/rich-text/RichEditor.vue';
import type { InboxCopy } from '@/data/inbox';
import type { StoredImage } from '@/lib/images/limits';
import { maxReplyImages, maxReplyLength, requestImage } from '@/lib/inbox/inbox';
import { plainText, type Block } from '@/lib/rich-text/blocks';

defineProps<{ copy: InboxCopy['card']; editorCopy: InboxCopy['editor'] }>();
const blocks = defineModel<Block[]>('blocks', { required: true });
const images = defineModel<StoredImage[]>('images', { required: true });
const sending = defineModel<boolean>('sending', { required: true });
const length = computed(() => plainText(blocks.value).length);
</script>

<template>
	<div class="flex flex-col gap-2">
		<p class="flex justify-between gap-3 text-13 font-medium text-muted">
			{{ copy.reply }}
			<span :class="['font-mono text-12 font-normal tabular-nums', length > maxReplyLength && 'font-semibold! text-ink-strong']">{{ length }}/{{ maxReplyLength }}</span>
		</p>
		<div class="rounded-xl bg-bg rim rim-border-strong focus-within:rim-ink-strong">
			<RichEditor v-model:blocks="blocks" v-model:images="images" v-model:sending="sending" :label="copy.reply" :placeholder="copy.placeholder" :max-images="maxReplyImages" :copy="editorCopy" :request-ticket="requestImage" />
		</div>
		<p v-if="length > maxReplyLength" role="status" class="text-13 text-ink">{{ copy.tooLong }}</p>
	</div>
</template>
