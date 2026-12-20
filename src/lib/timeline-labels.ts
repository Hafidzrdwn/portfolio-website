const gap = 4;

// Moves a label beside its bar when it does not fit inside: after the bar first, before it when that side is blocked.
export function fitBarLabels(chart: HTMLElement) {
	const bars = [...chart.querySelectorAll<HTMLElement>('[data-bar]:not([data-fixed])')];
	const all = [...chart.querySelectorAll<HTMLElement>('[data-bar]')];
	const chartBox = chart.getBoundingClientRect();

	for (const bar of bars) {
		bar.dataset.side = 'inside';
		const box = bar.firstElementChild as HTMLElement;
		const text = box.firstElementChild as HTMLElement;
		if (text.getBoundingClientRect().right <= box.getBoundingClientRect().right - gap) continue;

		const neighbours = all.filter((other) => other !== bar && other.dataset.lane === bar.dataset.lane).map((other) => other.getBoundingClientRect());
		const fits = (side: 'end' | 'start') => {
			bar.dataset.side = side;
			const label = (bar.lastElementChild as HTMLElement).getBoundingClientRect();
			const inChart = label.left >= chartBox.left && label.right <= chartBox.right;
			return inChart && neighbours.every((other) => label.right + gap <= other.left || label.left - gap >= other.right);
		};
		if (!fits('end') && !fits('start')) bar.dataset.side = 'inside';
	}
}
