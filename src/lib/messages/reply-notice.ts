import { reactive } from 'vue';
import type { Lang } from '@/i18n';
import { subscribe } from '@/lib/ui/push';
import { awaitReply } from './messages';

/** One notification for a sender, when their message gets its reply. */
export type NoticeProblem = 'blocked' | 'failed' | 'answered';

/** What changed on this page, by receipt. The same message can stand on it twice. */
export const waiting = reactive(new Map<string, boolean>());

async function startWorker(lang: Lang) {
	const registration = await navigator.serviceWorker.register(`/messages/sw.js?lang=${lang}`, { scope: '/messages/' });
	const worker = registration.installing ?? registration.waiting;
	// serviceWorker.ready never comes on /id/messages/, which is outside the scope.
	if (!registration.active && worker) await new Promise<void>((resolve) => worker.addEventListener('statechange', () => ['activated', 'redundant'].includes(worker.state) && resolve()));
	return registration;
}

export async function startWaiting(receipt: string, lang: Lang): Promise<NoticeProblem | undefined> {
	if ((await Notification.requestPermission()) !== 'granted') return 'blocked';
	try {
		if (!(await awaitReply(receipt, await subscribe(await startWorker(lang))))) return 'answered';
		waiting.set(receipt, true);
	} catch {
		return 'failed';
	}
}

export async function stopWaiting(receipt: string): Promise<NoticeProblem | undefined> {
	try {
		await awaitReply(receipt, null);
		waiting.set(receipt, false);
	} catch {
		return 'failed';
	}
}
