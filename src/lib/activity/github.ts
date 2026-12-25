import type { Activity } from '../../data/activity';

const user = 'hafidzrdwn';
// The account was made in March 2021.
const firstYear = 2021;
const dayMs = 86_400_000;

async function request(url: string) {
	// GitHub turns away requests without a name, and Cloudflare sends none of its own.
	const response = await fetch(url, { headers: { 'User-Agent': 'portfolio-website' }, signal: AbortSignal.timeout(8000) });
	if (!response.ok) throw new Error(`${url} answered ${response.status}`);
	return response;
}
// GitHub turns away a request now and then, mostly from the shared addresses of Cloudflare.
const get = (url: string) => request(url).catch(() => request(url));

// GitHub has no API for this without a token, so the counts come from the calendar on the public profile.
async function contributionsIn(year: number) {
	const page = await (await get(`https://github.com/users/${user}/contributions?from=${year}-01-01&to=${year}-12-31`)).text();
	const dates = new Map([...page.matchAll(/data-date="([\d-]+)" id="([^"]+)"/g)].map(([, date, id]) => [id, date]));
	const counts = new Map([...page.matchAll(/<tool-tip[^>]* for="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)].map(([, id, count]) => [dates.get(id), count === 'No' ? 0 : Number(count.replace(',', ''))]));
	if (counts.size < 365) throw new Error(`Only ${counts.size} days of ${year} could be read`);

	const newYear = Date.UTC(year, 0, 1);
	const monday = newYear - ((new Date(newYear).getUTCDay() + 6) % 7) * dayMs;
	const weeks = Math.ceil((Date.UTC(year + 1, 0, 1) - monday) / (7 * dayMs));
	return Array.from({ length: weeks * 7 }, (_, index) => counts.get(new Date(monday + index * dayMs).toISOString().slice(0, 10)) ?? 0).join(' ');
}

async function fetchYears(count: number) {
	const thisYear = Number(new Date().toLocaleDateString('en', { year: 'numeric', timeZone: 'Asia/Jakarta' }));
	const years = await Promise.all(Array.from({ length: Math.min(count, thisYear - firstYear + 1) }, async (_, back) => ({ year: thisYear - back, counts: await contributionsIn(thisYear - back) })));
	// A new year only gets its tab with the first contribution.
	return { years: years.filter(({ counts }) => /[1-9]/.test(counts)), readAt: Date.now() };
}

// Read from the profile page, because the API allows 60 requests an hour per address and Cloudflare shares its addresses.
async function fetchRepoCount() {
	const profile = await (await get(`https://github.com/${user}`)).text();
	const count = profile.match(/Repositories\s*<span title="([\d,]+)"/)?.[1];
	if (!count) throw new Error('The profile shows no repository count');
	return { publicRepos: Number(count.replace(',', '')) };
}

async function fetchTopLanguage() {
	const repos: { language: string | null; fork: boolean }[] = await (await get(`https://api.github.com/users/${user}/repos?per_page=100`)).json();
	const totals = new Map<string, number>();
	for (const { language, fork } of repos) if (language && !fork) totals.set(language, (totals.get(language) ?? 0) + 1);
	const [[topLanguage]] = [...totals].sort(([, a], [, b]) => b - a);
	return { topLanguage };
}

// Whatever GitHub does not answer is left out, so the caller can keep what it already has.
async function settle(parts: Promise<Partial<Activity>>[]): Promise<Partial<Activity>> {
	const answers = await Promise.allSettled(parts);
	return Object.assign({}, ...answers.map((answer) => (answer.status === 'fulfilled' ? answer.value : {})));
}

export const fetchCounts = (yearCount = Infinity) => settle([fetchYears(yearCount), fetchRepoCount()]);
export const fetchActivity = () => settle([fetchCounts(), fetchTopLanguage()]);
