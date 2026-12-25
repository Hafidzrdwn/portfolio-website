// Works behind the installed inbox: the offline page and the notifications. It never keeps a message.
const offlinePage = '/inbox/offline/';
// Count up when the offline page changes, or devices keep the old one.
const cacheName = 'inbox-1';

const isOurs = ({ url }) => new URL(url).pathname.startsWith('/inbox/');
const openPages = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(isOurs);

async function prepare() {
	const cache = await caches.open(cacheName);
	await cache.add(offlinePage);
	await self.skipWaiting();
}

async function tidy() {
	const names = await caches.keys();
	await Promise.all(names.filter((name) => name.startsWith('inbox-') && name !== cacheName).map((name) => caches.delete(name)));
}

async function announce() {
	// The push carries no content, so the text is always the same.
	await self.registration.showNotification('Pesan baru', {
		body: 'Ada pesan anonim yang masuk ke inbox.',
		tag: 'message',
		renotify: true,
		icon: '/inbox/icon-192.png',
		badge: '/inbox/badge.png',
	});
	for (const page of await openPages()) page.postMessage('message');
}

async function openInbox() {
	const page = (await openPages()).find(({ url }) => new URL(url).pathname === '/inbox/');
	await (page ? page.focus() : self.clients.openWindow('/inbox/'));
}

self.addEventListener('install', (event) => event.waitUntil(prepare()));
self.addEventListener('activate', (event) => event.waitUntil(tidy()));
self.addEventListener('fetch', (event) => {
	if (event.request.mode === 'navigate') event.respondWith(fetch(event.request).catch(() => caches.match(offlinePage)));
});
self.addEventListener('push', (event) => event.waitUntil(announce()));
self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	event.waitUntil(openInbox());
});
