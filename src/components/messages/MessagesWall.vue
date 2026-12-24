<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue';
import type { Lang } from '@/i18n';
import { heartReceipts } from '@/lib/messages/hearts';
import { shownMessages, type MessagesCopy, type ShownMessage } from '@/lib/messages/messages';
import MessagesCard from './MessagesCard.vue';

defineProps<{ copy: MessagesCopy; lang: Lang; locale: string }>();

const step = 12;
const messages = shallowRef<ShownMessage[]>();
const failed = ref(false);
const receipts = ref<Record<string, string>>({});
const count = ref(step);
const visible = computed(() => messages.value?.slice(0, count.value) ?? []);

async function load() {
	failed.value = false;
	messages.value = await shownMessages();
	failed.value = !messages.value;
}
onMounted(() => {
	receipts.value = heartReceipts();
	load();
});

const button = 'self-center rounded-lg px-4 py-2.5 text-14 font-medium text-ink transition-[scale,background-color] duration-150 ease-out rim rim-border-strong hover:bg-bg motion-safe:active:scale-96';
</script>

<template>
	<div class="flex flex-col gap-8" :aria-busy="!messages && !failed">
		<div v-if="failed" role="alert" class="flex flex-col items-start gap-4">
			<p class="text-15 text-ink">{{ copy.wall.error }}</p>
			<button type="button" :class="[button, 'self-start!']" @click="load">{{ copy.wall.retry }}</button>
		</div>
		<div v-else-if="!messages" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
			<span v-for="card in 3" :key="card" class="h-40 rounded-panel bg-bg-muted motion-safe:animate-pulse"></span>
		</div>
		<p v-else-if="!messages.length" class="text-16 leading-[1.6] text-muted">{{ copy.wall.empty }}</p>
		<template v-else>
			<ul class="gap-4 sm:columns-2 lg:columns-3">
				<!-- Firefox ignores break-inside on the last card and carries its padding into the next column. An inline block never splits. -->
				<li v-for="message in visible" :key="message.id" class="mb-4 inline-block w-full align-top">
					<MessagesCard :message="message" :copy="copy" :lang="lang" :locale="locale" :receipt="receipts[message.id]" />
				</li>
			</ul>
			<button v-if="messages.length > count" type="button" :class="button" @click="count += step">{{ copy.wall.more }}</button>
		</template>
	</div>
</template>
