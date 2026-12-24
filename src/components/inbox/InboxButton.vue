<script setup lang="ts">
defineProps<{ look?: 'main' | 'danger' }>();
const looks = { main: 'bg-inverse text-on-inverse', danger: 'bg-flag-red text-paper', plain: 'text-ink rim rim-border-strong hover:bg-bg-muted' };
</script>

<template>
	<button type="button" :class="['min-h-11 rounded-lg px-4 text-14 font-medium transition-[background-color,scale,opacity] duration-150 ease-out disabled:opacity-60 motion-safe:enabled:active:scale-96', looks[look ?? 'plain']]"><slot /></button>
</template>
