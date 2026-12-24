<script setup lang="ts">
import { ref } from 'vue';
import type { InboxCopy } from '../../data/inbox';
import { deleteMessage } from '../../lib/inbox';
import InboxButton from './InboxButton.vue';

const props = defineProps<{ id: string; copy: InboxCopy['card'] }>();
const emit = defineEmits<{ gone: [] }>();

const asking = ref(false);
const deleting = ref(false);
const failed = ref(false);

async function remove() {
	deleting.value = true;
	try {
		await deleteMessage(props.id);
		emit('gone');
	} catch {
		failed.value = true;
	}
	deleting.value = false;
}
</script>

<template>
	<InboxButton v-if="!asking" @click="asking = true">{{ copy.delete }}</InboxButton>
	<div v-else role="group" :aria-label="copy.confirm" class="flex w-full flex-wrap items-center gap-2">
		<p role="status" class="w-full text-14 text-ink">{{ failed ? copy.saveFailed : copy.confirm }}</p>
		<InboxButton look="danger" :disabled="deleting" @click="remove">{{ copy.yes }}</InboxButton>
		<InboxButton @click="asking = failed = false">{{ copy.no }}</InboxButton>
	</div>
</template>
