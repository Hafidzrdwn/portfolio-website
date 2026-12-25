<script setup lang="ts">
import { computed, onMounted } from 'vue';
import Notice from '@/components/ui/Notice.vue';
import type { InboxCopy } from '@/data/inbox';
import { keptRef } from '@/lib/inbox/kept';
import { isNear, readMeters, type Meter } from '@/lib/inbox/usage';

const props = defineProps<{ copy: InboxCopy['usage'] }>();

const meters = keptRef<Meter[]>('meters');
onMounted(async () => (meters.value = await readMeters()));

const near = computed(() => meters.value?.filter(isNear) ?? []);
const state = computed(() => {
	const { loading, unknown, fine, some } = props.copy.states;
	if (!meters.value) return loading;
	if (!meters.value.length) return unknown;
	return near.value.length ? some.replace('{count}', String(near.value.length)) : fine;
});

const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
const amountOf = ({ id, used, limit }: Meter) => `${number.format(id === 'cloudinary' ? used : Math.round(used))} / ${number.format(limit)}${id === 'database' ? ' MB' : ''}`;
</script>

<template>
	<div class="flex flex-col gap-3">
		<Notice v-for="meter in near" :key="meter.id" look="limit" :title="copy[meter.used >= meter.limit ? 'full' : 'near'].replace('{name}', copy.names[meter.id])" :text="copy.advice[meter.id]" />
		<details class="group rounded-panel bg-surface-raised rim rim-border">
			<summary class="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-panel px-4 text-14 [&::-webkit-details-marker]:hidden sm:px-5">
				<span class="font-medium text-ink-strong">{{ copy.title }}</span>
				<span role="status" class="ml-auto text-muted">{{ state }}</span>
				<svg class="size-4 shrink-0 text-muted transition-[rotate] duration-150 ease-out group-open:rotate-180 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</summary>
			<div class="flex flex-col gap-4 border-t border-border p-4 sm:p-5">
				<ul v-if="meters?.length" class="grid gap-x-8 gap-y-4 sm:grid-cols-2">
					<li v-for="meter in meters" :key="meter.id" class="flex flex-col gap-1.5">
						<p class="flex justify-between gap-3 text-14 text-ink">{{ copy.names[meter.id] }}<span class="shrink-0 text-ink-strong tabular-nums">{{ amountOf(meter) }}</span></p>
						<span class="h-1.5 overflow-hidden rounded-full bg-bg-muted" aria-hidden="true">
							<span :class="['block h-full rounded-full', isNear(meter) ? 'bg-flag-red' : 'bg-success']" :style="{ width: `${Math.min(100, (meter.used / meter.limit) * 100)}%` }"></span>
						</span>
					</li>
				</ul>
				<p class="text-13 leading-normal text-pretty text-muted">{{ copy.note }}</p>
				<p class="flex flex-wrap gap-x-5 gap-y-1 text-14">
					<a v-for="{ label, href } in copy.dashboards" :key="href" :href="href" target="_blank" rel="noopener" class="tap-area font-medium text-ink underline underline-offset-4">{{ label }}</a>
				</p>
			</div>
		</details>
	</div>
</template>
