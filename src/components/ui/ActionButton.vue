<script setup lang="ts">
defineProps<{ look?: 'main' | 'danger'; href?: string }>();
const looks = { main: 'bg-inverse text-on-inverse', danger: 'bg-flag-red text-paper', plain: 'text-ink rim rim-border-strong hover:bg-bg-muted' };
</script>

<template>
	<component
		:is="href ? 'a' : 'button'"
		:href="href"
		:type="href ? undefined : 'button'"
		:class="['inline-grid min-h-11 place-items-center rounded-lg px-4 text-14 font-medium transition-[background-color,scale,opacity] duration-150 ease-out disabled:opacity-60 motion-safe:not-disabled:active:scale-96', looks[look ?? 'plain']]"
	>
		<slot />
	</component>
</template>
