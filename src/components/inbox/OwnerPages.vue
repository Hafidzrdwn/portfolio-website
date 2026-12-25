<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import AdminPage from '@/components/resource-admin/AdminPage.vue';
import { inboxCopy } from '@/data/inbox';
import { adminCopy } from '@/data/resource-admin';
import { registerApp } from '@/lib/inbox/notify';
import type { Kind } from '@/lib/messages/messages';
import InboxBoard from './InboxBoard.vue';

defineProps<{ kindNames: Record<Kind, string>; figure: string }>();

/** This island stays on the page between the addresses of the inbox, so a switch never shows an empty page. */
const place = ref(location.href);
const isResources = computed(() => new URL(place.value).pathname.startsWith('/inbox/resources'));
function follow() {
	if (location.pathname.startsWith('/inbox')) place.value = location.href;
}
onMounted(() => {
	document.addEventListener('astro:after-swap', follow);
	registerApp();
});
onBeforeUnmount(() => document.removeEventListener('astro:after-swap', follow));
</script>

<template>
	<AdminPage v-if="isResources" :key="place" :copy="adminCopy" :figure="figure" />
	<InboxBoard v-else :copy="inboxCopy" :kind-names="kindNames" :figure="figure" />
</template>
