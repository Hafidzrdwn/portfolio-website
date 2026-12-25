<script setup lang="ts">
import ActionButton from '@/components/ui/ActionButton.vue';
import type { InboxCopy } from '@/data/inbox';
import type { Refusal } from '@/lib/inbox/owner-call';
import InboxLogin from './InboxLogin.vue';

defineProps<{ copy: InboxCopy; refusal?: Refusal; loginRefused: boolean; hasData: boolean }>();
defineEmits<{ leave: []; retry: [] }>();
</script>

<template>
	<InboxLogin v-if="refusal === 'out'" :copy="copy.login" :refused="loginRefused" />
	<div v-else-if="refusal && !hasData" role="alert" class="flex flex-col items-start gap-4 pt-10">
		<p class="text-16 text-ink">{{ refusal === 'denied' ? copy.denied : copy.failed }}</p>
		<ActionButton v-if="refusal === 'denied'" @click="$emit('leave')">{{ copy.logout }}</ActionButton>
		<ActionButton v-else @click="$emit('retry')">{{ copy.retry }}</ActionButton>
	</div>
	<slot v-else />
</template>
