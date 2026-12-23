<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { PlaygroundStatus } from '../../data/playground';
import { useLab } from '../../lib/lab-session';
import LabKey from './LabKey.vue';
import LabWindow from './LabWindow.vue';

const { shell, copy, openApp } = useLab();
const { lines, history } = shell;
const text = copy.terminal;
const scroller = ref<HTMLElement>();
const input = ref<HTMLInputElement>();
const typed = ref('');
const typing = ref(false);
// How far back in the history the reader is, 0 is the line being typed.
const back = ref(0);

const nameTone: Record<PlaygroundStatus, string> = { live: 'text-term-live', building: 'text-term-building', code: 'text-term-code', archived: 'text-night-muted' };
const hints = computed(() =>
	typing.value
		? [
				{ keys: ['↑', '↓'], label: text.hints.history },
				{ keys: ['tab'], label: text.hints.complete },
				{ keys: ['↵'], label: text.hints.run },
				{ keys: ['esc'], label: text.hints.done },
			]
		: [
				{ keys: ['↑', '↓'], label: text.hints.move },
				{ keys: ['↵'], label: text.hints.open },
				{ keys: ['G'], label: text.hints.code },
				{ keys: ['esc'], label: text.hints.exit },
			],
);

async function toEnd() {
	await nextTick();
	scroller.value?.scrollTo({ top: scroller.value.scrollHeight });
}
watch(lines, toEnd);

function submit() {
	shell.run(typed.value);
	typed.value = '';
	back.value = 0;
}

function recall(by: number) {
	back.value = Math.min(history.length, Math.max(0, back.value + by));
	typed.value = back.value ? history.at(-back.value)! : '';
}

function onKey(event: KeyboardEvent) {
	if (event.isComposing) return;
	const completed = event.key === 'Tab' && !event.shiftKey ? shell.complete(typed.value) : typed.value;
	const act = {
		ArrowUp: () => recall(1),
		ArrowDown: () => recall(-1),
		// Tab still leaves the terminal when there is nothing to fill in.
		Tab: completed !== typed.value ? () => (typed.value = completed) : undefined,
		Escape: typed.value ? () => (typed.value = '') : () => input.value?.blur(),
	}[event.key];
	if (!act) return;
	event.preventDefault();
	act();
}

function focusPrompt() {
	if (!getSelection()?.toString()) input.value?.focus({ preventScroll: true });
}
</script>

<template>
	<LabWindow id="terminal" :title="text.title" :meta="text.meta" dark place="top-[min(550px,calc(100%-298px))] left-[calc(50%-688px)] h-44 w-155 shadow-[0_18px_44px_#00000033]">
		<div data-select="language" class="flex min-h-0 flex-1 flex-col font-mono text-13">
			<div data-select="theme" class="min-h-0 flex-1 cursor-text overflow-y-auto scroll-thin px-4 pt-3" ref="scroller" @click="focusPrompt">
				<div role="log" class="flex flex-col gap-1.5">
					<template v-for="{ id, kind, text: line, apps } in lines" :key="id">
						<p v-if="kind === 'command'" class="wrap-anywhere"><span class="font-medium text-term-live">~/playground </span><span class="text-night-ink">% {{ line }}</span></p>
						<p v-else-if="kind === 'note'" class="whitespace-pre-wrap text-night-faint">{{ line }}</p>
						<ul v-else class="flex flex-wrap gap-x-4 gap-y-1">
							<li v-for="app in apps" :key="app.slug">
								<button type="button" :class="['hover:underline', nameTone[app.status]]" @click.stop="openApp(app.slug)">{{ app.slug }}</button>
							</li>
						</ul>
					</template>
				</div>
				<form class="flex items-center py-1.5" @submit.prevent="submit">
					<span class="font-medium whitespace-pre text-term-live" aria-hidden="true">~/playground </span>
					<span class="whitespace-pre text-night-ink" aria-hidden="true">% </span>
					<span class="relative flex flex-1">
						<span v-if="!typing && !typed" class="pointer-events-none absolute inset-y-0 my-auto h-3.75 w-2 bg-term-live" aria-hidden="true"></span>
						<input
							ref="input"
							v-model="typed"
							data-lab-prompt
							type="text"
							:aria-label="text.input"
							autocomplete="off"
							autocapitalize="off"
							spellcheck="false"
							class="min-w-0 flex-1 bg-transparent text-night-ink caret-term-live outline-none [caret-shape:block]"
							@focus="typing = true"
							@blur="typing = false"
							@keydown="onKey"
						/>
					</span>
				</form>
			</div>
			<ul class="mx-4 flex shrink-0 items-center gap-4 border-t border-night-line pt-2 pb-2.5 font-sans">
				<li v-for="{ keys, label } in hints" :key="label" class="flex items-center gap-1">
					<LabKey v-for="key in keys" :key="key">{{ key }}</LabKey>
					<span class="text-12 text-night-faint">{{ label }}</span>
				</li>
			</ul>
		</div>
	</LabWindow>
</template>
