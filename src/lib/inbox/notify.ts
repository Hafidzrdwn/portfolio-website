import { ask } from '@/lib/supabase';
import { call } from './owner-call';

/** Notifications of new messages on this device. */
export type NotifyProblem = 'blocked' | 'failed';

export const canNotify = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** Makes the inbox installable with its offline page. The page works without it. */
export function registerApp() {
	navigator.serviceWorker?.register('/inbox/sw.js').catch(() => undefined);
}

const registration = () => navigator.serviceWorker?.getRegistration('/inbox/');
const subscription = async () => (await registration())?.pushManager?.getSubscription();
const addDevice = ({ endpoint }: PushSubscription) => call<boolean>('add_push_device', { device: endpoint });

/** The database hears about this device at every visit, because a browser can change the address by itself. */
export async function isNotifying(): Promise<boolean> {
	const device = Notification.permission === 'granted' && (await subscription());
	if (device) addDevice(device).catch(() => undefined);
	return !!device;
}

export async function startNotifying(): Promise<NotifyProblem | undefined> {
	if ((await Notification.requestPermission()) !== 'granted') return 'blocked';
	try {
		const { key } = await (await fetch('/api/push')).json();
		await (await subscription())?.unsubscribe();
		const { pushManager } = await navigator.serviceWorker.ready;
		await addDevice(await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
	} catch {
		await stopNotifying();
		return 'failed';
	}
}

export async function stopNotifying() {
	const device = await subscription();
	if (!device) return;
	await device.unsubscribe().catch(() => undefined);
	await ask('forget_push_devices', { gone: [device.endpoint] });
}

/** The messages are on screen now. This also takes the dot off the app icon. */
export async function clearNotifications() {
	for (const notification of (await (await registration())?.getNotifications?.()) ?? []) notification.close();
}
