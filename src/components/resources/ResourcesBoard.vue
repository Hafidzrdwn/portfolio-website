<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import ActionButton from '@/components/ui/ActionButton.vue';
import ChoiceChips from '@/components/ui/ChoiceChips.vue';
import type { Lang } from '@/i18n';
import { hasWords, sameTag, tagsOf, type ListedResource, type ResourcesCopy } from '@/lib/resources/resources';
import { ask } from '@/lib/supabase';
import ResourcesRow from './ResourcesRow.vue';

const props = defineProps<{ copy: ResourcesCopy; lang: Lang; locale: string; home: string; messages: string }>();

const resources = shallowRef<ListedResource[]>();
const failed = ref(false);
const search = ref('');
// Empty means every tag.
const tag = ref('');
const tags = computed(() => tagsOf(resources.value ?? []));
const options = computed(() => [{ value: '', label: props.copy.all }, ...tags.value.map((name) => ({ value: name, label: name }))]);
const listed = computed(() => resources.value?.filter((resource) => (!tag.value || resource.tags.some((name) => sameTag(name, tag.value))) && hasWords([resource.title, resource.summary, ...resource.tags], search.value)) ?? []);

async function load() {
	failed.value = false;
	resources.value = await ask<ListedResource[]>('shown_resources', { lang: props.lang });
	failed.value = !resources.value;
	const wanted = new URLSearchParams(location.search).get('tag');
	tag.value = tags.value.find((name) => wanted && sameTag(name, wanted)) ?? '';
}
onMounted(load);
watch(tag, (name) => history.replaceState(history.state, '', name ? `?tag=${encodeURIComponent(name)}` : location.pathname));

function reset() {
	search.value = '';
	tag.value = '';
}
</script>

<template>
	<div class="flex flex-col gap-6" :aria-busy="!resources && !failed">
		<div v-if="failed" role="alert" class="flex flex-col items-start gap-4">
			<p class="text-16 text-ink">{{ copy.error }}</p>
			<ActionButton @click="load">{{ copy.retry }}</ActionButton>
		</div>
		<div v-else-if="!resources" class="flex flex-col gap-3" aria-hidden="true"><span v-for="row in 3" :key="row" class="h-26 rounded-panel bg-bg-muted motion-safe:animate-pulse"></span></div>
		<div v-else-if="!resources.length" class="flex flex-col items-start gap-5 border-t border-border pt-8">
			<div class="flex flex-col gap-1.5">
				<h2 class="font-display text-24 leading-tight font-semibold text-ink-strong">{{ copy.empty }}</h2>
				<p class="max-w-110 text-16 leading-[1.6] text-pretty text-muted">{{ copy.emptyLead }}</p>
			</div>
			<ActionButton look="main" :href="messages">{{ copy.ask }}</ActionButton>
		</div>
		<template v-else>
			<div class="flex flex-col gap-3 lg:flex-row-reverse lg:items-center lg:justify-between">
				<input v-model="search" type="search" name="search" enterkeyhint="search" :placeholder="copy.search" :aria-label="copy.search" class="h-11 w-full rounded-lg bg-surface-raised px-3.5 text-16 text-ink rim rim-border-strong placeholder:text-14 placeholder:text-muted lg:w-80" />
				<ChoiceChips v-if="tags.length" v-model="tag" name="tag" :label="copy.filterLabel" :options="options" />
			</div>
			<div v-if="!listed.length" role="status" class="flex flex-col items-start gap-4 border-t border-border pt-8">
				<p class="text-16 text-ink">{{ copy.noMatch }}</p>
				<ActionButton @click="reset">{{ copy.reset }}</ActionButton>
			</div>
			<ul v-else class="border-b border-border">
				<li v-for="resource in listed" :key="resource.slug" class="border-t border-border"><ResourcesRow :resource="resource" :locale="locale" :href="`${home.replace(/\/$/, '')}/${resource.slug}/`" /></li>
			</ul>
		</template>
	</div>
</template>
