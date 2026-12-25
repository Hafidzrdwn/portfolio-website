<script setup lang="ts">
import { ref } from 'vue';
import type { InboxCopy } from '@/data/inbox';
import { login } from '@/lib/inbox/owner-session';
import ActionButton from '@/components/ui/ActionButton.vue';

const props = defineProps<{ copy: InboxCopy['login']; refused: boolean }>();

const leaving = ref(false);
const problem = ref(props.refused ? props.copy.refused : '');

async function leave() {
	leaving.value = true;
	leaving.value = await login();
	if (!leaving.value) problem.value = props.copy.insecure;
}
// The back button can bring this page back exactly as it was left.
addEventListener('pageshow', () => (leaving.value = false));
</script>

<template>
	<div class="flex flex-col items-start gap-5 pt-10">
		<div class="flex flex-col gap-2">
			<h1 class="font-display text-32 leading-tight font-semibold text-ink-strong">{{ copy.title }}</h1>
			<p class="text-16 text-muted">{{ copy.lead }}</p>
		</div>
		<p v-if="problem" role="alert" class="text-15 text-ink">{{ problem }}</p>
		<ActionButton look="main" :disabled="leaving" @click="leave">{{ leaving ? copy.wait : copy.button }}</ActionButton>
	</div>
</template>
