<script setup lang="ts">
import { computed } from 'vue';
import { statusFill, type LabApp, type LabCopy } from '../../lib/lab';
import LabIcon from './LabIcon.vue';

const props = defineProps<{ app: LabApp; text: LabCopy['detail']; titleId?: string }>();

const specs = computed(() => [
	{ label: props.text.specs.stack, value: props.app.stack.join(', ') },
	{ label: props.text.specs.made, value: props.app.made },
	{ label: props.text.specs.learned, value: props.app.learned },
]);
</script>

<template>
	<div class="flex flex-col gap-3">
		<div class="flex items-center justify-between gap-3">
			<p class="font-mono text-12 text-faint">{{ app.category }} / {{ app.slug }}</p>
			<p :class="['flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-12 font-semibold max-lg:leading-[15px]', app.status === 'live' ? 'bg-success-soft text-success-text' : 'bg-bg-muted text-ink']">
				<span :class="['size-1.5 rounded-2xs', statusFill[app.status]]" aria-hidden="true"></span>
				{{ text.status[app.status] }}
			</p>
		</div>
		<h2 :id="titleId" class="font-display text-32 font-semibold tracking-[-0.54px] text-ink-strong max-lg:leading-[42px] lg:text-44 lg:tracking-[-0.7px]">{{ app.slug }}</h2>
		<p class="text-15 leading-[1.6] text-muted lg:text-16">{{ app.description }}</p>
	</div>
	<div class="flex flex-col gap-2.5">
		<h3 class="font-mono text-11 tracking-[0.6px] text-faint uppercase">{{ text.features }}</h3>
		<ul class="flex flex-col gap-2.5">
			<li v-for="feature in app.features" :key="feature" class="flex items-center gap-2.5 text-14 text-ink-strong max-lg:leading-[17px] lg:text-15">
				<LabIcon name="check" class="size-3.75 shrink-0 text-success" />
				{{ feature }}
			</li>
		</ul>
	</div>
	<dl>
		<div v-for="{ label, value } in specs" :key="label" class="flex border-t border-border pt-2.25 pb-2.5 text-13 lg:text-14">
			<dt class="w-24 shrink-0 text-muted lg:w-42.5">{{ label }}</dt>
			<dd class="font-medium text-ink-strong">{{ value }}</dd>
		</div>
	</dl>
</template>
