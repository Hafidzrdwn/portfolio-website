// Every [data-clock] shows the time in Surabaya, and the root carries the matching sky and clock hands.
const timeZone = 'Asia/Jakarta';
const minuteMs = 60_000;

export const formatTime = (date: Date, zone?: string) =>
	date.toLocaleTimeString(document.documentElement.lang === 'id' ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone });

// Mirrored by the inline script in Layout.astro.
const skyAt = (hour: number) => (hour < 5 || hour >= 18 ? 'night' : hour < 10 ? 'morning' : hour < 15 ? 'noon' : 'dusk');

function show() {
	const now = new Date();
	const [hour, minute] = now.toLocaleTimeString('en-GB', { timeZone }).split(':').map(Number);
	const root = document.documentElement;
	root.dataset.sky = skyAt(hour);
	root.style.setProperty('--hour-hand', `${hour * 30 + minute / 2}deg`);
	root.style.setProperty('--minute-hand', `${minute * 6}deg`);
	for (const clock of document.querySelectorAll('[data-clock]')) clock.textContent = formatTime(now, timeZone);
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
