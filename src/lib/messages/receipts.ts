import { ref } from 'vue';

const storageKey = 'message-receipts';
const most = 20;
const linkShape = /^#reply=([0-9a-f-]{36})$/;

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

export const receiptLink = (receipt: string) => `${location.origin}${location.pathname}#reply=${receipt}`;

export function receiptFromAddress() {
	const receipt = location.hash.match(linkShape)?.[1];
	if (receipt) history.replaceState(history.state, '', location.pathname + location.search);
	return receipt;
}
