<script setup lang="ts">
import { computed } from 'vue';
import { useLab } from '../../lib/lab-session';
import LabKey from './LabKey.vue';
import LabWindow from './LabWindow.vue';

const props = defineProps<{ modKey: string }>();
const { copy } = useLab();
const text = copy.help;
const shortcuts = computed(() => [
	{ keys: [`${props.modKey} K`], label: text.keys.search },
	{ keys: ['←', '↑', '↓', '→'], label: text.keys.move },
	{ keys: ['↵'], label: text.keys.open },
	{ keys: ['G'], label: text.keys.code },
	{ keys: ['esc'], label: text.keys.exit },
]);
</script>

<template>
	<LabWindow id="help" :title="text.title" :meta="copy.menu.app.toLowerCase()" floating place="top-20 left-[calc(50%-250px)] max-h-[calc(100%-206px)] w-125 shadow-[0_28px_70px_#00000040]">
		<div class="flex min-h-0 scroll-thin flex-col gap-5 overflow-y-auto px-6 pt-5 pb-6 text-13">
			<div class="flex flex-col gap-2">
				<h2 class="text-15 font-semibold text-ink-strong">{{ text.keysTitle }}</h2>
				<dl class="flex flex-col gap-2">
					<div v-for="{ keys, label } in shortcuts" :key="label" class="flex items-center">
						<dt class="flex w-42 shrink-0 gap-1"><LabKey v-for="key in keys" :key="key">{{ key }}</LabKey></dt>
						<dd class="text-ink">{{ label }}</dd>
					</div>
				</dl>
			</div>
			<div class="flex flex-col gap-2 border-t border-border pt-5">
				<h2 class="text-15 font-semibold text-ink-strong">{{ text.commandsTitle }}</h2>
				<dl class="flex flex-col gap-2">
					<div v-for="(label, command) in text.commands" :key="command" class="flex items-baseline">
						<dt class="w-42 shrink-0 font-mono text-12 text-success-text">{{ command }}</dt>
						<dd class="text-ink">{{ label }}</dd>
					</div>
				</dl>
			</div>
		</div>
	</LabWindow>
</template>
