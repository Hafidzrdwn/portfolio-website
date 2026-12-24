// Every [data-clock] shows the time in Surabaya, every [data-activity] what that hour usually looks like, every [data-clock-face] turns its hands, and the root carries the matching sky.
const timeZone = 'Asia/Jakarta';
const minuteMs = 60_000;

export const formatTime = (date: Date, zone?: string) =>
	date.toLocaleTimeString(document.documentElement.lang === 'id' ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone });

// Mirrored by the inline script in Layout.astro.
const skyAt = (hour: number) => (hour < 5 || hour >= 18 ? 'night' : hour < 10 ? 'morning' : hour < 15 ? 'noon' : 'dusk');

const activityAt = (hour: number) => {
	if (hour < 5 || hour >= 23) return 'asleep';
	if (hour < 8) return 'coffee';
	if (hour === 12) return 'lunch';
	if (hour < 17) return 'coding';
	return hour < 19 ? 'resting' : 'sideProject';
};

function show() {
	const now = new Date();
	const [hour, minute] = now.toLocaleTimeString('en-GB', { timeZone }).split(':').map(Number);
	const root = document.documentElement;
	root.dataset.sky = skyAt(hour);
	// On the clocks themselves, a variable on the root would make the browser restyle the whole page.
	for (const face of document.querySelectorAll<SVGElement>('[data-clock-face]')) {
		face.style.setProperty('--hour-hand', `${hour * 30 + minute / 2}deg`);
		face.style.setProperty('--minute-hand', `${minute * 6}deg`);
	}
	for (const clock of document.querySelectorAll('[data-clock]')) clock.textContent = formatTime(now, timeZone);
	const activity = activityAt(hour);
	for (const label of document.querySelectorAll<HTMLElement>('[data-activity]')) {
		label.textContent = JSON.parse(label.dataset.activity!)[activity];
		label.toggleAttribute('data-asleep', activity === 'asleep');
	}
}

function tick() {
	show();
	setTimeout(tick, minuteMs - (Date.now() % minuteMs));
}

export function initClock() {
	tick();
	document.addEventListener('astro:after-swap', show);
	document.addEventListener('visibilitychange', show);
}
