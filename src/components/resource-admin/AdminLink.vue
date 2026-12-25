<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import type { AdminCopy } from '@/data/resource-admin';
import { safeLink } from '@/lib/resources/safe-link';

const props = defineProps<{ copy: AdminCopy['editor']['link']; address: string }>();
const emit = defineEmits<{ set: [href: string]; remove: []; close: [] }>();

const input = ref<HTMLInputElement>();
const typed = ref(props.address);
const refused = ref(false);
onMounted(() => input.value!.focus());

function apply() {
	const href = safeLink(typed.value);
	if (href) emit('set', href);
	else refused.value = true;
}
</script>

<template>
	<div class="flex flex-wrap gap-2 border-b border-border p-2" @keydown.esc.prevent="emit('close')">
		<input
			ref="input"
			v-model="typed"
			type="url"
			name="link"
			inputmode="url"
			autocomplete="off"
			placeholder="https://"
			:aria-label="copy.label"
			:aria-invalid="refused"
			class="h-11 min-w-40 flex-1 rounded-lg bg-surface-raised px-3 text-16 text-ink rim rim-border-strong placeholder:text-muted"
			@input="refused = false"
			@keydown.enter.prevent="apply"
		/>
		<ActionButton look="main" @click="apply">{{ copy.set }}</ActionButton>
		<ActionButton v-if="address" @click="emit('remove')">{{ copy.remove }}</ActionButton>
		<p v-if="refused" role="alert" class="w-full text-13 text-ink">{{ copy.refused }}</p>
	</div>
</template>
