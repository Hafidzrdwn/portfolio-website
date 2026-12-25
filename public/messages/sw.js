// Tells a sender that their message has a reply. The push carries no content, so the text is always the same.
const lang = new URL(self.location.href).searchParams.get('lang') === 'id' ? 'id' : 'en';
const texts = {
	en: { title: 'Your message has a reply', body: 'Open it to read what Hafidz wrote.', page: '/messages/#replies' },
	id: { title: 'Pesanmu sudah dibalas', body: 'Buka untuk membaca balasan Hafidz.', page: '/id/messages/#replies' },
};
const { title, body, page } = texts[lang];

const isMessages = ({ url }) => /^\/(id\/)?messages\//.test(new URL(url).pathname);
const openPages = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(isMessages);

async function announce() {
	await self.registration.showNotification(title, { body, lang, tag: 'reply', renotify: true, icon: '/apple-touch-icon.png', badge: '/inbox/badge.png' });
	for (const client of await openPages()) client.postMessage('reply');
}

async function openReplies() {
	const [client] = await openPages();
	if (!client) return self.clients.openWindow(page);
	await client.focus();
	client.postMessage('open');
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', (event) => event.waitUntil(announce()));
self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	event.waitUntil(openReplies());
});
