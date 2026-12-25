<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import { isNotifying, startNotifying, stopNotifying, type NotifyProblem } from '@/lib/inbox/notify';
import { canNotify } from '@/lib/ui/push';
import InboxSwitch from './InboxSwitch.vue';

defineProps<{ copy: InboxCopy['notify'] }>();

const isPossible = canNotify();
const on = ref(false);
const busy = ref(true);
const problem = ref<NotifyProblem>();

onMounted(async () => {
	if (isPossible) on.value = await isNotifying();
	busy.value = false;
});

async function turn(wanted: boolean) {
	on.value = wanted;
	busy.value = true;
	problem.value = undefined;
	if (wanted) problem.value = await startNotifying();
	else await stopNotifying();
	if (problem.value) on.value = false;
	busy.value = false;
}
</script>

<template>
	<div v-if="isPossible" class="rounded-panel bg-surface-raised px-4 rim rim-border sm:px-5">
		<InboxSwitch :model-value="on" :label="copy.label" :disabled="busy" @update:model-value="turn" />
		<p v-if="problem" role="alert" class="pb-3 text-14 leading-normal text-pretty text-muted">{{ copy[problem] }}</p>
	</div>
</template>
