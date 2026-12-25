<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import LoadTrouble from '@/components/ui/LoadTrouble.vue';
import Notice from '@/components/ui/Notice.vue';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { ownMessages, type MessagesCopy, type OwnMessage } from '@/lib/messages/messages';
import { dropReceipts, keepReceipt, readReceipts, receiptFromAddress, receipts } from '@/lib/messages/receipts';
import { stopWaiting, waiting } from '@/lib/messages/reply-notice';
import { useLoad } from '@/lib/ui/load';
import MessagesOwnCard from './MessagesOwnCard.vue';

defineProps<{ copy: MessagesCopy; lang: Lang; locale: string }>();

const section = ref<HTMLElement>();
const isLinkOver = ref(false);
const { data: answers, trouble, load } = useLoad(async () => {
	const asked = receipts.value;
	const found = asked.length ? await ownMessages(asked) : [];
	// What the database no longer knows was deleted, or is older than the 90 days.
	const gone = asked.filter((receipt) => !found.some((message) => message.receipt === receipt));
	if (gone.length) dropReceipts(gone);
	return found;
});
const own = computed(() => answers.value?.filter(({ receipt }) => receipts.value.includes(receipt)) ?? []);

const show = () => section.value?.scrollIntoView();
const hear = ({ data }: MessageEvent) => (data === 'open' ? show() : load());

async function open() {
	const linked = receiptFromAddress();
	const isAskedFor = linked || location.hash === '#replies';
	if (linked) keepReceipt(linked);
	await load();
	isLinkOver.value = !!linked && !trouble.value && !receipts.value.includes(linked);
	await nextTick();
	if (isAskedFor) show();
}

function forget({ receipt, awaited }: OwnMessage) {
	if (waiting.get(receipt) ?? awaited) stopWaiting(receipt);
	dropReceipts([receipt]);
}

onMounted(() => {
	readReceipts();
	open();
	// The worker reports a new reply, and a tap on its notification.
	navigator.serviceWorker?.addEventListener('message', hear);
	addEventListener('hashchange', open);
});
onBeforeUnmount(() => {
	navigator.serviceWorker?.removeEventListener('message', hear);
	removeEventListener('hashchange', open);
});
// The form has sent one more.
watch(receipts, (now, before) => before.length < now.length && answers.value && load());
</script>

<template>
	<section v-if="own.length || isLinkOver || (trouble && receipts.length)" ref="section" class="page-x flex scroll-mt-24 flex-col gap-8 pb-16 lg:pb-24">
		<div class="flex flex-col gap-2">
			<h2 class="font-display text-28 leading-tight font-semibold tracking-[-0.4px] text-ink-strong lg:text-36">{{ copy.own.title }}</h2>
			<p class="max-w-140 text-16 leading-[1.6] text-pretty text-muted">{{ copy.own.lead }}</p>
		</div>
		<LoadTrouble v-if="trouble" :title="copy.own.error" :trouble="trouble" :copy="troubleCopy[lang]" @retry="load" />
		<Notice v-if="isLinkOver" look="limit" :title="copy.own.over.title" :text="copy.own.over.text" />
		<ul v-if="own.length" class="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<li v-for="message in own" :key="message.receipt"><MessagesOwnCard :message="message" :copy="copy" :lang="lang" :locale="locale" @forget="forget(message)" /></li>
		</ul>
	</section>
</template>
