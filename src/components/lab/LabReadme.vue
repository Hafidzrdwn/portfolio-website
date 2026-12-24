<script setup lang="ts">
import { useLab } from '../../lib/lab-session';
import LabReadmeText from './LabReadmeText.vue';
import LabWindow from './LabWindow.vue';

const { copy } = useLab();
</script>

<template>
	<LabWindow id="readme" title="README.md" meta="Markdown" floating frame="top-22 left-[calc(50%-290px)] max-h-[calc(100%-210px)] w-145 shadow-[0_28px_70px_#00000040]">
		<div data-copyable class="flex min-h-0 scroll-thin flex-col gap-6 overflow-y-auto px-8 pt-6 pb-7">
			<LabReadmeText :copy="copy" :tips="copy.readme.tips" />
		</div>
	</LabWindow>
</template>
