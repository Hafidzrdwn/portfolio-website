/** What the notifications of the inbox and of /messages share. */
export const canNotify = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const patienceMs = 20_000;

/** The address at which this browser can be woken. */
export async function subscribe({ pushManager }: ServiceWorkerRegistration): Promise<string> {
	const { key } = await (await fetch('/api/push')).json();
	const options = { userVisibleOnly: true, applicationServerKey: key };
	const subscribing = pushManager.subscribe(options).catch(async () => {
		// A browser refuses a second key, so one from before a change has to go first.
		await (await pushManager.getSubscription())?.unsubscribe();
		return pushManager.subscribe(options);
	});
	// A browser that cannot reach its push service keeps trying without an end.
	const tooLate = new Promise<never>((_, reject) => setTimeout(reject, patienceMs));
	return (await Promise.race([subscribing, tooLate])).endpoint;
}
