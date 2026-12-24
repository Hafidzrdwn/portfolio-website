<script setup lang="ts">
import { computed, ref } from 'vue';
import { aliasName } from '../../data/aliases';
import type { Lang } from '../../i18n';
import { heartMessage, kindDot, type MessagesCopy, type ShownMessage } from '../../lib/messages';

const props = defineProps<{ message: ShownMessage; copy: MessagesCopy; lang: Lang; locale: string; given: boolean }>();

const justGiven = ref(false);
const hearted = computed(() => props.given || justGiven.value);
const day = new Intl.DateTimeFormat(props.locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(props.message.day));

function give() {
	if (hearted.value) return;
	justGiven.value = true;
	heartMessage(props.message.id);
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
		<p class="text-15 leading-[1.6] wrap-anywhere whitespace-pre-line text-ink">{{ message.body }}</p>
		<div v-if="message.reply" class="rounded-xl bg-success-soft px-4 py-3">
			<p class="text-12 font-semibold text-success-text">{{ copy.wall.reply }}</p>
			<p class="pt-1 text-14 leading-[1.6] wrap-anywhere whitespace-pre-line text-ink">{{ message.reply }}</p>
		</div>
		<footer class="flex items-center justify-between">
			<time :datetime="message.day" class="font-mono text-12 text-muted">{{ day }}</time>
			<button
				type="button"
				:aria-pressed="hearted"
				:aria-label="copy.wall.heart"
				:class="['tap-area -mr-2 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-13 font-medium tabular-nums transition-[color,scale] duration-150 ease-out motion-safe:active:scale-90', hearted ? 'cursor-default! text-ink-strong' : 'text-muted hover:text-ink-strong']"
				@click="give"
			>
				<svg :class="['size-4 transition-[fill,color] duration-200 ease-out', hearted && 'fill-current text-success', justGiven && 'beat']" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5 4 12.6a5 5 0 0 1 7.1-7.1l.9.9.9-.9a5 5 0 0 1 7.1 7.1z" /></svg>
				{{ message.hearts + (justGiven ? 1 : 0) }}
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
