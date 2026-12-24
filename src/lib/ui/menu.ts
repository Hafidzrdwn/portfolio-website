import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue';

interface MenuParts {
	root: Ref<HTMLElement | undefined>;
	trigger: Ref<HTMLElement | undefined>;
	list: Ref<HTMLElement | undefined>;
	open: Ref<boolean>;
}

// Focus, keys and outside clicks of a button that opens a menu.
export function useMenu({ root, trigger, list, open }: MenuParts) {
	const entries = () => [...list.value!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];

	async function show() {
		open.value = true;
		await nextTick();
		(list.value?.querySelector<HTMLElement>('[aria-checked="true"]') ?? entries()[0]).focus();
	}

	function hide() {
		open.value = false;
		trigger.value?.focus();
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'Tab') return void (open.value = false);
		const all = entries();
		const at = all.indexOf(document.activeElement as HTMLElement);
		const moves: Record<string, () => void> = {
			ArrowDown: () => all[(at + 1) % all.length].focus(),
			ArrowUp: () => all.at(at - 1)!.focus(),
			Home: () => all[0].focus(),
			End: () => all.at(-1)!.focus(),
			Escape: hide,
		};
		if (!moves[event.key]) return;
		event.preventDefault();
		moves[event.key]();
	}

	const onPointerDown = (event: PointerEvent) => {
		if (open.value && !root.value?.contains(event.target as Node)) open.value = false;
	};
	onMounted(() => document.addEventListener('pointerdown', onPointerDown));
	onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown));

	return { show, hide, onKey };
}
