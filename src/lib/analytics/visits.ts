import { ask } from '@/lib/supabase';
import { initActionLog, logVisit } from './visit-log';

const refreshMs = 30_000;
let total: number | undefined;

const label = () => document.querySelector<HTMLElement>('[data-visits]');

function show(visits: number | undefined) {
	total = visits ?? total;
	const text = label();
	if (!text || total === undefined) return;
	text.textContent = text.dataset.visits!.replace('{count}', total.toLocaleString(document.documentElement.lang === 'id' ? 'id-ID' : 'en-GB'));
	text.parentElement!.dataset.ready = '';
}

const read = async () => show(await ask<number>('visits_this_month'));

function refresh() {
	const text = label();
	if (document.hidden || !text) return;
	const { top, bottom } = text.getBoundingClientRect();
	if (bottom > 0 && top < innerHeight) read();
}

async function open() {
	show(await logVisit());
	if (total === undefined) read();
}

export function initVisits() {
	initActionLog();
	// Fires on the first load too, and the footer is new after a page swap.
	document.addEventListener('astro:page-load', () => {
		show(total);
		open();
	});
	setInterval(refresh, refreshMs);
}
