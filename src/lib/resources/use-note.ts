import { computed, onBeforeUnmount, ref, shallowReactive, shallowRef, watch } from 'vue';
import type { StoredImage } from '@/lib/images/limits';
import { sendImages, UploadError, type UploadProblem } from '@/lib/images/upload';
import { refusalOf, type Refusal } from '@/lib/inbox/owner-call';
import { requestImage } from '@/lib/inbox/owner-images';
import { dropBackup, keepBackup, readBackup, type Backup } from './note-backup';
import { copyOf, emptyDraft, imageIds, isBlank, keyOf, withImages } from './note-draft';
import { saveNote, type NoteProblem, type OwnedNote, type SavedNote, type Status } from './owner-resources';

const pauseMs = 2000;
export type SaveTrouble = { upload: UploadProblem } | { note: NoteProblem | Refusal };

/** One resource while it is written. A draft saves itself after a pause, a shared one waits for the button. */
export function useNote(start: OwnedNote | undefined, onFirstSave: (id: string) => void) {
	const original = start ? copyOf(start) : emptyDraft();
	const saved = shallowRef<SavedNote | undefined>(start);
	const savedStatus = computed(() => saved.value?.status ?? 'draft');
	const status = ref<Status>(savedStatus.value);
	const draft = ref(copyOf(original));
	// An image keeps the id it got when it was picked, also after the server gave it another one.
	const images = shallowReactive(new Map<string, StoredImage>(start?.images.map((image) => [image.id, image])));

	const key = computed(() => keyOf(draft.value));
	const savedKey = ref(key.value);
	const isChanged = computed(() => key.value !== savedKey.value);
	const saving = ref(false);
	const trouble = shallowRef<SaveTrouble>();
	let pause = 0;
	let running: Promise<boolean> = Promise.resolve(true);

	const storedId = (id: string) => (images.get(id)?.file ? undefined : images.get(id)?.id);

	async function send(as: Status) {
		const sentKey = key.value;
		const sent = copyOf(draft.value);
		saving.value = true;
		trouble.value = undefined;
		try {
			await sendImages(imageIds(sent.texts).flatMap((id) => images.get(id) ?? []), requestImage);
			const { texts, tags } = withImages(sent, storedId);
			const isFirst = !saved.value;
			const answer = await saveNote(saved.value?.id ?? null, texts, tags, as);
			if (answer.error) trouble.value = { note: answer.error };
			else {
				saved.value = answer;
				savedKey.value = sentKey;
				if (isFirst) {
					dropBackup(undefined);
					onFirstSave(answer.id);
				}
				if (isChanged.value) backUp();
				else dropBackup(answer.id);
			}
		} catch (error) {
			trouble.value = error instanceof UploadError ? { upload: error.problem } : { note: refusalOf(error) };
		}
		saving.value = false;
		return !trouble.value;
	}
	/** One after the other, or a new resource could be made twice. */
	function save(as: Status) {
		clearTimeout(pause);
		return (running = running.then(() => send(as)));
	}

	const savesItself = () => savedStatus.value === 'draft' && isChanged.value && !(isBlank(draft.value) && !saved.value);
	const saveDraft = () => running.then(() => (savesItself() ? save('draft') : true));
	const backUp = () => keepBackup(saved.value?.id, { base: saved.value?.updatedAt ?? '', draft: withImages(draft.value, storedId) });

	/** The resource is deleted, so nothing of it may be saved any more. */
	function forget() {
		clearTimeout(pause);
		savedKey.value = key.value;
		dropBackup(saved.value?.id);
	}

	watch(key, () => {
		clearTimeout(pause);
		if (isChanged.value) backUp();
		else dropBackup(saved.value?.id);
		if (savesItself()) pause = setTimeout(saveDraft, pauseMs) as unknown as number;
	});
	onBeforeUnmount(() => {
		clearTimeout(pause);
		saveDraft();
	});

	const older = shallowRef<Backup>();
	const isRestored = ref(false);
	function restore({ draft: kept }: Backup) {
		draft.value = withImages(kept, (id) => (images.has(id) ? id : undefined));
		older.value = undefined;
		isRestored.value = true;
	}
	function discard() {
		if (isRestored.value) draft.value = copyOf(original);
		older.value = undefined;
		isRestored.value = false;
		dropBackup(saved.value?.id);
	}
	const backup = readBackup(start?.id);
	if (backup?.base === (start?.updatedAt ?? '')) restore(backup);
	else older.value = backup;

	return { draft, images, saved, status, isChanged, saving, trouble, save, saveDraft, forget, older, isRestored, restore, discard };
}
