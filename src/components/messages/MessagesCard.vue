<script setup lang="ts">
import { computed, ref } from 'vue';
import ImageStrip from '@/components/images/ImageStrip.vue';
import RichText from '@/components/rich-text/RichText.vue';
import { aliasName } from '@/data/aliases';
import type { Lang } from '@/i18n';
import { giveHeart, takeHeart } from '@/lib/messages/hearts';
import { bodyBlocksOf, hasReply, kindDot, replyBlocksOf, type MessagesCopy, type ShownMessage } from '@/lib/messages/messages';

const props = defineProps<{ message: ShownMessage; copy: MessagesCopy; lang: Lang; locale: string; receipt?: string }>();

const hearted = ref(props.receipt !== undefined);
const touched = ref(false);
const hearts = computed(() => props.message.hearts - (props.receipt ? 1 : 0) + (hearted.value ? 1 : 0));

const sentAt = new Date(props.message.sentAt);
const day = sentAt.toLocaleDateString(props.locale, { day: 'numeric', month: 'short', year: 'numeric' });
const time = `${day}, ${sentAt.toLocaleTimeString('en-GB', { timeStyle: 'short' })}`;

// One request at a time. Taps in between only decide what the last one asks for.
let saved = hearted.value;
let saving = false;
async function toggle() {
	touched.value = true;
	hearted.value = !hearted.value;
	if (saving) return;
	saving = true;
	while (hearted.value !== saved) {
		const arrived = await (saved ? takeHeart : giveHeart)(props.message.id);
		if (arrived) saved = !saved;
		else hearted.value = saved;
	}
	saving = false;
}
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
		<ImageStrip v-if="message.bodyImage" :images="[message.bodyImage]" :label="copy.wall.bodyImage" :close="copy.wall.closeImage" />
		<div v-if="hasReply(message)" class="flex flex-col gap-2 rounded-xl bg-success-soft px-4 py-3">
			<p class="text-12 font-semibold text-success-text">{{ copy.wall.reply }}</p>
			<RichText v-if="message.reply" :blocks="replyBlocksOf(message)" class="-mt-1 text-14 leading-[1.6] text-ink" />
			<ImageStrip v-if="message.replyImages.length" :images="message.replyImages" :label="copy.wall.image" :close="copy.wall.closeImage" />
		</div>
		<footer class="flex items-center justify-between">
			<time :datetime="message.sentAt" class="font-mono text-12 text-muted">{{ time }}</time>
			<button
				type="button"
				:aria-pressed="hearted"
				:aria-label="copy.wall.heart"
				:class="['tap-area -mr-2 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-13 font-medium tabular-nums transition-[color,scale] duration-150 ease-out motion-safe:active:scale-90', hearted ? 'text-ink-strong' : 'text-muted hover:text-ink-strong']"
				@click="toggle"
			>
				<svg :class="['size-4 transition-[fill,color] duration-200 ease-out', hearted && 'fill-current text-success', touched && hearted && 'beat']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5 4 12.6a5 5 0 0 1 7.1-7.1l.9.9.9-.9a5 5 0 0 1 7.1 7.1z" /></svg>
				{{ hearts }}
			</button>
		</footer>
	</article>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
	.beat {
		animation: beat 320ms ease-out;
	}
}

@keyframes beat {
	40% {
		scale: 1.35;
	}
}
</style>
