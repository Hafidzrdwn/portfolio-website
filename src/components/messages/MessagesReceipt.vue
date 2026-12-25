<script setup lang="ts">
import { computed, ref } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { Lang } from '@/i18n';
import type { MessagesCopy } from '@/lib/messages/messages';
import { receiptLink } from '@/lib/messages/receipts';
import { startWaiting, stopWaiting, waiting } from '@/lib/messages/reply-notice';
import { copyText } from '@/lib/ui/copy';
import { canNotify } from '@/lib/ui/push';

/** What a sender can do with a message: take its secret link, and ask to be told about the reply. */
const props = defineProps<{ receipt: string; awaited?: boolean; replied?: boolean; copy: MessagesCopy['form']['receipt']; lang: Lang }>();

const status = ref('');
const busy = ref(false);
const isWaiting = computed(() => waiting.get(props.receipt) ?? props.awaited ?? false);

async function copyLink() {
	status.value = (await copyText(receiptLink(props.receipt))) ? props.copy.copied : props.copy.copyFailed;
}

async function toggleNotice() {
	busy.value = true;
	status.value = props.copy.working;
	const problem = isWaiting.value ? await stopWaiting(props.receipt) : await startWaiting(props.receipt, props.lang);
	status.value = problem ? props.copy[problem] : isWaiting.value ? props.copy.waiting : props.copy.stopped;
	busy.value = false;
}
</script>

<template>
	<div class="flex flex-wrap gap-2">
		<ActionButton v-if="!replied && canNotify()" :look="isWaiting ? undefined : 'main'" :disabled="busy" @click="toggleNotice">{{ isWaiting ? copy.stop : copy.notify }}</ActionButton>
		<ActionButton @click="copyLink">{{ copy.copyLink }}</ActionButton>
		<slot />
		<p role="status" class="w-full text-14 leading-normal text-pretty text-muted empty:hidden">{{ status }}</p>
	</div>
</template>
