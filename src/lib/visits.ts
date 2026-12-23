const { PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey, SITE } = import.meta.env;
const refreshMs = 30_000;
// Only visits to the real site count, everywhere else the number is just read.
const live = location.hostname === new URL(SITE).hostname && !navigator.webdriver;

let total: number | undefined;

const label = () => document.querySelector<HTMLElement>('[data-visits]');

function show() {
	const visits = label();
	if (!visits || total === undefined) return;
	visits.textContent = visits.dataset.visits!.replace('{count}', total.toLocaleString(document.documentElement.lang === 'id' ? 'id-ID' : 'en-GB'));
	visits.parentElement!.dataset.ready = '';
}

async function ask(name: 'record_visit' | 'visits_this_month') {
	const response = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey } }).catch(() => undefined);
	if (!response?.ok) return;
	total = await response.json();
	show();
}

function refresh() {
	const visits = label();
	if (document.hidden || !visits) return;
	const { top, bottom } = visits.getBoundingClientRect();
	if (bottom > 0 && top < innerHeight) ask('visits_this_month');
}

export function initVisits() {
	if (!url || !apikey) return;
	ask(live ? 'record_visit' : 'visits_this_month');
	// The footer is new after a page swap.
	document.addEventListener('astro:page-load', show);
	setInterval(refresh, refreshMs);
}
