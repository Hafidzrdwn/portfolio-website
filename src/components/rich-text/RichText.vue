<script setup lang="ts">
import type { Block } from '@/lib/rich-text/blocks';
import { RichRuns } from './rich-runs';

defineProps<{ blocks: Block[] }>();
</script>

<template>
	<div class="rich-text">
		<template v-for="(block, index) in blocks" :key="index">
			<p v-if="block.kind === 'paragraph'"><RichRuns :runs="block.items[0]" /></p>
			<component :is="block.kind === 'bullets' ? 'ul' : 'ol'" v-else>
				<li v-for="(runs, item) in block.items" :key="item"><RichRuns :runs="runs" /></li>
			</component>
		</template>
	</div>
</template>
