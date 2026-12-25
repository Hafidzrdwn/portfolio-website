const doneMs = 1600;

// The clipboard API is missing outside https, such as on a phone that opens the dev server by its IP.
function copyFromField(text: string) {
	const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
	field.style.cssText = 'position: fixed; top: 0; opacity: 0; font-size: 16px';
	document.body.append(field);
	field.focus({ preventScroll: true });
	field.setSelectionRange(0, text.length);
	const copied = document.execCommand('copy');
	field.remove();
	return copied;
}

export async function copyText(text: string): Promise<boolean> {
	if (!navigator.clipboard) return copyFromField(text);
	return navigator.clipboard.writeText(text).then(() => true, () => false);
}

async function copyFrom(button: HTMLElement) {
	// A button without a text of its own copies the code in its box.
	const text = button.dataset.copy || button.closest('[data-copy-box]')?.querySelector('code')?.textContent;
	if (!text || !(await copyText(text))) return;
	button.focus({ preventScroll: true });
	const status = button.querySelector<HTMLElement>('[data-copy-status]')!;
	button.dataset.done = '';
	status.textContent = status.dataset.copyStatus!;
	setTimeout(() => {
		delete button.dataset.done;
		status.textContent = '';
	}, doneMs);
}

/** Every button with data-copy copies, and shows for a moment that it did. */
export function initCopy() {
	document.addEventListener('click', ({ target }) => {
		const button = (target as Element).closest<HTMLElement>('[data-copy]');
		if (button) copyFrom(button);
	});
}
