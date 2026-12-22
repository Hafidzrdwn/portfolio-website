const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const flightMs = 240;
// The reader sees the message land before the new tab covers the page. Browsers still count the send as a click this soon after it.
const openAfterMs = 400;
const glowReach = 40;

// The new message flies out of the composer while the older ones make room, and those pushed past the top leave.
function pushBubble(list: HTMLElement, bubble: HTMLElement, from: DOMRect) {
	const older = [...list.children] as HTMLElement[];
	list.style.height = `${list.offsetHeight}px`;
	list.append(bubble);
	const gone = older.filter((item) => item.offsetTop < 0);
	if (reducedMotion.matches) return gone.forEach((item) => item.remove());

	const timing = { duration: flightMs, easing: 'ease-out', fill: 'backwards' } as const;
	const to = bubble.getBoundingClientRect();
	const shift = bubble.offsetHeight + parseFloat(getComputedStyle(list).rowGap);
	bubble.animate({ translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0 0'], opacity: [0.4, 1] }, timing);
	for (const item of older) {
		const slide = item.animate({ translate: [`0 ${shift}px`, '0 0'], opacity: [1, gone.includes(item) ? 0 : 1] }, timing);
		if (gone.includes(item)) slide.onfinish = () => item.remove();
	}
}

function initComposer(card: HTMLElement) {
	const form = card.querySelector<HTMLFormElement>('[data-composer]')!;
	const field = form.querySelector<HTMLTextAreaElement>('[data-message]')!;
	const send = form.querySelector<HTMLButtonElement>('[data-send]')!;
	const chips = [...form.querySelectorAll<HTMLElement>('[data-template]')];
	const list = card.querySelector<HTMLElement>('[data-messages]')!;
	const template = card.querySelector<HTMLTemplateElement>('[data-sent-bubble]')!;

	const press = (chip?: HTMLElement) => chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
	const sync = () => {
		const filled = field.value.trim() !== '';
		send.disabled = !filled;
		form.dataset.state = filled ? 'ready' : 'idle';
		if (!filled) press();
	};

	for (const chip of chips) {
		chip.addEventListener('click', () => {
			field.value = chip.dataset.template!;
			press(chip);
			sync();
		});
	}
	field.addEventListener('input', sync);
	field.addEventListener('keydown', (event) => {
		// Touch keyboards have no Shift+Enter, so there Enter keeps adding lines.
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing || !finePointer.matches) return;
		event.preventDefault();
		form.requestSubmit();
	});
	form.addEventListener('submit', (event) => {
		event.preventDefault();
		const text = field.value.trim();
		if (!text) return;
		const url = `${form.action}?text=${encodeURIComponent(text)}`;
		const bubble = (template.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
		bubble.querySelector('[data-bubble-text]')!.textContent = text;
		bubble.querySelector<HTMLAnchorElement>('[data-bubble-link]')!.href = url;
		bubble.querySelector('time')!.textContent = new Date().toLocaleTimeString(document.documentElement.lang === 'id' ? 'id-ID' : 'en-GB', {
			hour: '2-digit',
			minute: '2-digit',
		});
		pushBubble(list, bubble, field.getBoundingClientRect());
		// The button is about to be disabled, which would drop a keyboard user's focus.
		if (send.matches(':focus-visible')) field.focus();
		field.value = '';
		sync();
		form.dataset.state = 'sent';
		if (!reducedMotion.matches) {
			for (const figure of card.querySelectorAll('[data-figure]')) figure.animate({ translate: ['0 0', '0 8px', '0 0', '0 5px', '0 0'] }, { duration: 600, easing: 'ease-in-out' });
		}
		setTimeout(() => window.open(url, '_blank', 'noopener'), reducedMotion.matches ? 0 : openAfterMs);
	});
	// The browser may restore a draft on reload.
	sync();
}

function initGlow(card: HTMLElement) {
	const glow = card.querySelector<HTMLElement>('[data-glow]')!;
	card.addEventListener('pointermove', (event) => {
		if (!finePointer.matches || reducedMotion.matches) return;
		const box = card.getBoundingClientRect();
		const reach = (at: number, start: number, size: number) => `${((at - start) / size - 0.5) * 2 * glowReach}px`;
		glow.style.translate = `${reach(event.clientX, box.x, box.width)} ${reach(event.clientY, box.y, box.height)}`;
	});
	card.addEventListener('pointerleave', () => glow.style.removeProperty('translate'));
}

export function initContact(card: HTMLElement) {
	initComposer(card);
	initGlow(card);
}
