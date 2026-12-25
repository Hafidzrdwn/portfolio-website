import { ref } from 'vue';

const storageKey = 'message-receipts';
/** The database answers for no more than this at once. */
const most = 20;
const linkShape = /^#reply=([0-9a-f-]{36})$/;

/** The receipts of the messages this browser sent, newest first. The form and the list of own messages share them. */
export const receipts = ref<string[]>([]);

function stored(): string[] {
	try {
		return JSON.parse(localStorage.getItem(storageKey) ?? '[]');
	} catch {
		return receipts.value;
	}
}

function store(next: string[]) {
	receipts.value = next;
	try {
		localStorage.setItem(storageKey, JSON.stringify(next));
	} catch {}
}

export const readReceipts = () => (receipts.value = stored());
export const keepReceipt = (receipt: string) => store([receipt, ...stored().filter((kept) => kept !== receipt)].slice(0, most));
export const dropReceipts = (gone: string[]) => store(stored().filter((kept) => !gone.includes(kept)));

/** The receipt stands behind the #, a part of the address that a browser never sends to a server. */
export const receiptLink = (receipt: string) => `${location.origin}${location.pathname}#reply=${receipt}`;

/** Takes the receipt out of the address as well, so the address can be shared again without it. */
export function receiptFromAddress() {
	const receipt = location.hash.match(linkShape)?.[1];
	if (receipt) history.replaceState(history.state, '', location.pathname + location.search);
	return receipt;
}
