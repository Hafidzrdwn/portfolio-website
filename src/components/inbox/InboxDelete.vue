<script setup lang="ts">
import { ref } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import ActionButton from '@/components/ui/ActionButton.vue';

const props = defineProps<{ remove: () => Promise<void>; copy: Pick<InboxCopy['card'], 'delete' | 'confirm' | 'yes' | 'no' | 'deleteFailed'> }>();
const emit = defineEmits<{ gone: [] }>();

const asking = ref(false);
const deleting = ref(false);
const failed = ref(false);

async function confirm() {
	deleting.value = true;
	try {
		await props.remove();
		emit('gone');
	} catch {
		failed.value = true;
	}
	deleting.value = false;
}
</script>

<template>
	<ActionButton v-if="!asking" @click="asking = true">{{ copy.delete }}</ActionButton>
	<div v-else role="group" :aria-label="copy.confirm" class="flex w-full flex-wrap items-center gap-2">
		<p role="status" class="w-full text-14 text-ink">{{ failed ? copy.deleteFailed : copy.confirm }}</p>
		<ActionButton look="danger" :disabled="deleting" @click="confirm">{{ copy.yes }}</ActionButton>
		<ActionButton @click="asking = failed = false">{{ copy.no }}</ActionButton>
	</div>
</template>
