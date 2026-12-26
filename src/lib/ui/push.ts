export const canNotify = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const patienceMs = 20_000;

export async function subscribe({ pushManager }: ServiceWorkerRegistration): Promise<string> {
	const { key } = await (await fetch('/api/push')).json();
	const options = { userVisibleOnly: true, applicationServerKey: key };
	const subscribing = pushManager.subscribe(options).catch(async () => {
		await (await pushManager.getSubscription())?.unsubscribe();
		return pushManager.subscribe(options);
	});
	const tooLate = new Promise<never>((_, reject) => setTimeout(reject, patienceMs));
	return (await Promise.race([subscribing, tooLate])).endpoint;
}
