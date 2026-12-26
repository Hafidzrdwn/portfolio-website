<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import type { TroubleCopy } from '@/data/trouble';
import type { Trouble } from '@/lib/supabase';
import ActionButton from './ActionButton.vue';
import Notice from './Notice.vue';

defineProps<{ title: string; trouble: Trouble; copy: TroubleCopy }>();
const emit = defineEmits<{ retry: [] }>();

const retry = () => emit('retry');
onMounted(() => addEventListener('online', retry));
onBeforeUnmount(() => removeEventListener('online', retry));
</script>

<template>
	<Notice :look="trouble === 'quota' ? 'limit' : 'trouble'" :title="title" :text="copy[trouble]">
		<ActionButton @click="retry">{{ copy.retry }}</ActionButton>
	</Notice>
</template>
