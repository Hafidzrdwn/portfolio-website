import { setScrollLocked } from '@/lib/site/scroll';
import { initSheetDrag } from '@/lib/ui/sheet-drag';

// The phone view of a project. Returns the switch to another project, for the photo viewer on top of it.
export function initProjectSheet(sheet: HTMLDialogElement) {
	const body = sheet.querySelector<HTMLElement>('[data-sheet-body]')!;
	const label = sheet.querySelector<HTMLElement>('[data-position-label]')!;
	const steps = sheet.querySelectorAll<HTMLButtonElement>('[data-step]');
	const parts = [...sheet.querySelectorAll<HTMLElement>('[data-project-index]')];
	const openers = [...document.querySelectorAll<HTMLButtonElement>('[data-open-project]')];
	const resetDrag = initSheetDrag(sheet, sheet.querySelector<HTMLElement>('[data-sheet-handle]')!, body);
	// The arrows walk only the projects the filter lets through.
	let order: number[] = [];
	let position = 0;

	const show = (next: number) => {
		position = next;
		const index = order[position];
		for (const part of parts) part.hidden = Number(part.dataset.projectIndex) !== index;
		body.scrollTop = 0;
		label.textContent = sheet.dataset.position!.replace('{n}', String(position + 1)).replace('{total}', String(order.length));
		steps[0].disabled = position === 0;
		steps[1].disabled = position === order.length - 1;
	};
	const showProject = (index: number) => show(order.indexOf(index));

	for (const button of openers) {
		button.addEventListener('click', () => {
			order = openers.filter((opener) => !opener.closest('[hidden]')).map((opener) => Number(opener.dataset.openProject));
			showProject(Number(button.dataset.openProject));
			resetDrag();
			sheet.showModal();
			setScrollLocked(true);
		});
	}
	for (const step of steps) step.addEventListener('click', () => show(position + Number(step.dataset.step)));
	sheet.querySelector('[data-close]')!.addEventListener('click', () => sheet.close());
	// A click that lands on the dialog itself came through the backdrop, because the content fills the whole sheet.
	sheet.addEventListener('click', (event) => event.target === sheet && sheet.close());
	sheet.addEventListener('close', () => setScrollLocked(false));
	return showProject;
}
