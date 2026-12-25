<script setup lang="ts">
import ActionButton from '@/components/ui/ActionButton.vue';
import type { InboxCopy } from '@/data/inbox';
import LoadTrouble from '@/components/ui/LoadTrouble.vue';
import type { Refusal } from '@/lib/inbox/owner-call';
import InboxLogin from './InboxLogin.vue';

defineProps<{ copy: InboxCopy; refusal?: Refusal; loginRefused: boolean; hasData: boolean }>();
defineEmits<{ leave: []; retry: [] }>();
</script>

<template>
	<InboxLogin v-if="refusal === 'out'" :copy="copy.login" :refused="loginRefused" />
	<div v-else-if="refusal === 'denied'" role="alert" class="flex flex-col items-start gap-4 pt-10">
		<p class="text-16 text-ink">{{ copy.denied }}</p>
		<ActionButton @click="$emit('leave')">{{ copy.logout }}</ActionButton>
	</div>
	<LoadTrouble v-else-if="refusal && !hasData" :title="copy.failed" :trouble="refusal" :copy="copy.trouble" @retry="$emit('retry')" />
	<slot v-else />
</template>
