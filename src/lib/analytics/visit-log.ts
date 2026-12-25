import { pagePath } from '@/lib/site/page-path';
import { ask } from '@/lib/supabase';

// Only the real site counts, everywhere else the numbers are just read.
export const isCounted = () => location.hostname === new URL(import.meta.env.SITE).hostname && !navigator.webdriver;
const sources = ['google', 'linkedin', 'github', 'instagram', 'whatsapp'];
const logged = new Set<string>();

const isNew = (item: string) => isCounted() && !logged.has(item) && !!logged.add(item);

// WhatsApp hides where a click came from, so a shared link can say it with ?utm_source=whatsapp.
function findSource() {
	const hint = (new URLSearchParams(location.search).get('utm_source') ?? document.referrer).toLowerCase();
	if (!hint || hint.startsWith(location.origin)) return 'direct';
	if (hint.includes('lnkd.in')) return 'linkedin';
	return sources.find((name) => hint.includes(name)) ?? 'other';
}
const source = findSource();

/** Counts the open page and gives the visits of this month, or nothing when the page was counted before. */
export async function logVisit() {
	// One resource counts as a visit of resources.
	const page = pagePath(location.pathname).split('/')[0] || 'home';
	const { lang } = document.documentElement;
	return isNew(`${page} ${lang}`) ? ask<number>('record_visit', { page, lang, source }) : undefined;
}

export function initActionLog() {
	const log = (action: string) => isNew(action) && ask('record_action', { action });
	document.addEventListener(
		'click',
		({ target }) => {
			const element = target as Element;
			if (element.closest('a[download]')) log('cv');
			if (element.closest('[data-open-project], [data-toggle-project][aria-expanded="false"]')) log('project');
		},
		{ capture: true },
	);
}
