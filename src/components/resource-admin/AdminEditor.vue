<script setup lang="ts">
import type { EditorView } from 'prosemirror-view';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import RichToolbar from '@/components/rich-text/RichToolbar.vue';
import type { AdminCopy } from '@/data/resource-admin';
import type { StoredImage } from '@/lib/images/limits';
import { createEditor, stateOf } from '@/lib/rich-text/editor';
import { activeNoteTools, addressAt, insert, linkOfPaste, noteTools, removeLink, setLink, type NoteTool } from '@/lib/resources/note-commands';
import { noteFormat, noteSchema } from '@/lib/resources/note-format';
import { noteImage } from '@/lib/resources/note-image';
import { noteLook } from '@/lib/resources/note-look';
import type { NoteBlock } from '@/lib/resources/resources';
import AdminImages from './AdminImages.vue';
import AdminLink from './AdminLink.vue';

const props = defineProps<{ label: string; placeholder: string; copy: AdminCopy['editor']; images: Map<string, StoredImage>; usedImages: string[] }>();
const blocks = defineModel<NoteBlock[]>({ required: true });

const buttons = ['bold', 'italic', 'link', 'heading', 'bullets', 'numbers', 'code', 'divider', 'image'] as const;
const place = ref<HTMLElement>();
const active = ref<Partial<Record<NoteTool, boolean>>>({});
const isEmpty = ref(false);
const panel = ref<'link' | 'image'>();
const address = ref('');

let view: EditorView;
function show() {
	const { doc } = view.state;
	active.value = activeNoteTools(view.state);
	isEmpty.value = doc.childCount === 1 && doc.firstChild!.type === noteSchema.nodes.paragraph && !doc.textContent;
}
onMounted(() => {
	const attributes = { role: 'textbox', 'aria-multiline': 'true', 'aria-label': props.label, class: `${noteLook.text} min-h-80 px-3.5 py-3 outline-none [&_.ProseMirror-selectednode]:rounded-xl [&_.ProseMirror-selectednode]:outline-success` };
	const nodeViews = { image: noteImage((id) => props.images.get(id), props.copy) };
	const handlePaste = ({ state, dispatch }: EditorView, event: ClipboardEvent) => {
		const href = state.selection.empty ? undefined : linkOfPaste(event);
		return !!href && setLink(href)(state, dispatch);
	};
	view = createEditor(place.value!, noteFormat, blocks.value, { attributes, nodeViews, handlePaste }, (_, isEdited) => {
		show();
		if (isEdited) blocks.value = noteFormat.blocksOf(view.state.doc);
	});
	show();
});
onBeforeUnmount(() => view.destroy());
// The text changed elsewhere, when unsaved writing is restored or thrown away.
watch(blocks, (changed) => {
	if (JSON.stringify(changed) === JSON.stringify(noteFormat.blocksOf(view.state.doc))) return;
	view.updateState(stateOf(noteFormat, changed));
	show();
});

function use(tool: NoteTool) {
	if (tool === 'link' || tool === 'image') {
		address.value = addressAt(view.state);
		panel.value = panel.value === tool ? undefined : tool;
		return;
	}
	run(noteTools[tool]);
}
function run(command: ReturnType<typeof setLink>) {
	panel.value = undefined;
	command(view.state, view.dispatch);
	view.focus();
}
function add(image: StoredImage) {
	props.images.set(image.id, image);
	run(insert(noteSchema.nodes.image.create({ id: image.id })));
}
function close() {
	panel.value = undefined;
	view.focus();
}
</script>

<template>
	<div class="flex flex-col rounded-xl border border-border-strong bg-surface-raised has-[.ProseMirror-focused]:outline-2 has-[.ProseMirror-focused]:outline-offset-2 has-[.ProseMirror-focused]:outline-ink-strong">
		<div lang="id" class="sticky top-0 z-10 rounded-t-xl bg-surface-raised">
			<RichToolbar class="max-sm:grid max-sm:grid-cols-5 max-sm:justify-items-center" :tools="buttons" :copy="copy.tools" :label="copy.toolbar" :active="active" :disabled="active.heading || active.code ? ['link'] : []" @use="use" />
			<AdminLink v-if="panel === 'link'" :copy="copy.link" :address="address" @set="run(setLink($event))" @remove="run(removeLink)" @close="close" />
			<AdminImages v-if="panel === 'image'" :copy="copy" :images="usedImages.flatMap((id) => images.get(id) ?? [])" :ids="usedImages" @picked="add" @use="run(insert(noteSchema.nodes.image.create({ id: $event })))" @close="close" />
		</div>
		<div class="relative flex flex-1 flex-col">
			<p v-if="isEmpty" lang="id" class="pointer-events-none absolute top-3 left-3.5 text-16 leading-[1.7] text-muted" aria-hidden="true">{{ placeholder }}</p>
			<div ref="place" class="flex-1"></div>
		</div>
	</div>
</template>
