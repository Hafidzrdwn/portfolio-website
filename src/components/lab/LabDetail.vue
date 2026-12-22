<script setup lang="ts">
import { computed } from 'vue';
import { useLab } from '../../lib/lab-session';
import LabAppInfo from './LabAppInfo.vue';
import LabLink from './LabLink.vue';
import LabWindow from './LabWindow.vue';

const { opened, copy } = useLab();
const text = copy.detail;
const address = computed(() => opened.value.site ?? opened.value.code.replace('https://', ''));
</script>

<template>
	<LabWindow id="app" :title="`${opened.slug}.app`" :meta="`${opened.categoryLabel} · ${opened.year}`" place="top-13.5 left-[calc(50%-48px)] h-[min(612px,calc(100%-176px))] w-184 shadow-[0_28px_70px_#00000033]">
		<div :key="opened.slug" class="flex min-h-0 flex-1 flex-col gap-5 px-8 pt-6 pb-6 transition-opacity duration-150 ease-out starting:opacity-0">
			<div class="-mx-8 flex min-h-0 scroll-thin flex-col gap-7 overflow-y-auto px-8">
				<LabAppInfo :app="opened" :text="text" />
			</div>
			<div class="mt-auto flex shrink-0 items-center gap-2.5 border-t border-border pt-5">
				<LabLink v-if="opened.site" :href="`https://${opened.site}`" variant="primary" size="md" icon="arrow-up-right">{{ text.visit }}</LabLink>
				<LabLink :href="opened.code" :variant="opened.site ? 'secondary' : 'primary'" size="md" leading-icon="github">{{ text.code }}</LabLink>
				<p class="ml-auto font-mono text-12 text-faint">{{ address }}</p>
			</div>
		</div>
	</LabWindow>
</template>
