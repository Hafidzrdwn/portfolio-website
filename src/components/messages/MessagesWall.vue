<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import LoadTrouble from '@/components/ui/LoadTrouble.vue';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { shownMessages, type MessagesCopy } from '@/lib/messages/messages';
import { useLoad } from '@/lib/ui/load';
import { heartReceipts } from '@/lib/ui/hearts';
import MessagesCard from './MessagesCard.vue';

defineProps<{ copy: MessagesCopy; lang: Lang; locale: string }>();

const step = 12;
const { data: messages, trouble, load } = useLoad(shownMessages);
const receipts = ref<Record<string, string>>({});
const count = ref(step);
const visible = computed(() => messages.value?.slice(0, count.value) ?? []);

onMounted(() => {
	receipts.value = heartReceipts();
	load();
});

const button = 'self-center rounded-lg px-4 py-2.5 text-14 font-medium text-ink transition-[scale,background-color] duration-150 ease-out rim rim-border-strong hover:bg-bg motion-safe:active:scale-96';
</script>

<template>
	<div class="flex flex-col gap-8" :aria-busy="!messages && !trouble">
		<LoadTrouble v-if="trouble" :title="copy.wall.error" :trouble="trouble" :copy="troubleCopy[lang]" @retry="load" />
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
