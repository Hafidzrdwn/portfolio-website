import { ask } from '@/lib/supabase';
import { subscribe } from '@/lib/ui/push';
import { call } from './owner-call';

export type NotifyProblem = 'blocked' | 'failed';

export function registerApp() {
	navigator.serviceWorker?.register('/inbox/sw.js').catch(() => undefined);
}

const registration = () => navigator.serviceWorker?.getRegistration('/inbox/');
const subscription = async () => (await registration())?.pushManager?.getSubscription();
const addDevice = (device: string) => call<boolean>('add_push_device', { device });

export async function isNotifying(): Promise<boolean> {
	const device = Notification.permission === 'granted' && (await subscription());
	if (device) addDevice(device.endpoint).catch(() => undefined);
	return !!device;
}

export async function startNotifying(): Promise<NotifyProblem | undefined> {
	if ((await Notification.requestPermission()) !== 'granted') return 'blocked';
	try {
		await addDevice(await subscribe(await navigator.serviceWorker.ready));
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

export async function clearNotifications() {
	for (const notification of (await (await registration())?.getNotifications?.()) ?? []) notification.close();
}
