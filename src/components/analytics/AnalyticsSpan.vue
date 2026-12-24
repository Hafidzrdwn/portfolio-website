<script setup lang="ts">
import { spans, type Span, type StatsCopy } from '@/lib/analytics/stats';

defineProps<{ copy: StatsCopy }>();
const picked = defineModel<Span>({ required: true });

const slide = 'duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none';
</script>

<template>
	<div class="rounded-md p-0.5 rim rim-border-strong">
		<div class="relative grid grid-cols-3" role="group" :aria-label="copy.spanLabel">
			<span :class="['absolute inset-y-0 left-0 w-1/3 rounded-sm bg-inverse transition-[translate]', slide]" :style="{ translate: `${spans.indexOf(picked) * 100}% 0` }" aria-hidden="true"></span>
			<button
				v-for="span in spans"
				:key="span"
				type="button"
				:aria-pressed="span === picked"
				:class="['relative rounded-sm px-3 py-2 font-mono text-12 font-medium whitespace-nowrap transition-colors lg:py-1.5', slide, span === picked ? 'text-on-inverse' : 'text-muted hover:text-ink-strong']"
				@click="picked = span"
			>
				{{ copy.spans[span] }}
			</button>
		</div>
	</div>
</template>
