<script setup lang="ts">
import ActionButton from '@/components/ui/ActionButton.vue';
import type { InboxCopy } from '@/data/inbox';
import InboxRefresh from './InboxRefresh.vue';
import InboxUsage from './InboxUsage.vue';

const props = defineProps<{ copy: InboxCopy; page: 'messages' | 'resources'; loading: boolean }>();
defineEmits<{ refresh: []; leave: [] }>();
const tabs = [
	{ id: 'messages', label: props.copy.tabs.messages, href: '/inbox/' },
	{ id: 'resources', label: props.copy.tabs.resources, href: '/inbox/resources/' },
];
</script>

<template>
	<header class="flex flex-col gap-4">
		<div class="flex items-center justify-between gap-4">
			<h1 class="font-display text-32 leading-tight font-semibold text-ink-strong">{{ copy.title }}</h1>
			<div class="flex gap-2">
				<InboxRefresh :label="copy.refresh" :loading="loading" @click="$emit('refresh')" />
				<ActionButton @click="$emit('leave')">{{ copy.logout }}</ActionButton>
			</div>
		</div>
		<nav :aria-label="copy.title" class="flex gap-5 border-b border-border">
			<a
				v-for="{ id, label, href } in tabs"
				:key="id"
				:href="href"
				:aria-current="id === page ? 'page' : undefined"
				class="-mb-px flex min-h-11 items-center border-b-2 border-transparent text-15 font-medium text-muted transition-colors duration-150 ease-out hover:text-ink-strong aria-[current]:border-success aria-[current]:text-ink-strong"
			>
				{{ label }}
			</a>
		</nav>
		<InboxUsage :copy="copy.usage" />
	</header>
</template>
