import type { useTranslations } from '../i18n';
import { ask } from './supabase';

export const kinds = ['hello', 'message', 'idea', 'critique', 'advice'] as const;
export type Kind = (typeof kinds)[number];
export type MessagesCopy = ReturnType<typeof useTranslations>['messages'];
export type SendAnswer = { alias: number; error?: undefined } | { error: keyof MessagesCopy['form']['errors'] };
export type ShownMessage = { id: string; day: string; kind: Kind; body: string; alias: number; reply: string | null; hearts: number };

export const maxLength = 500;
export const kindDot: Record<Kind, string> = { hello: 'bg-success', message: 'bg-info', idea: 'bg-building', critique: 'bg-flag-red', advice: 'bg-term-dir' };

const heartsKey = 'hearts';

export async function sendMessage(kind: Kind, body: string, trap: string): Promise<SendAnswer> {
	return (await ask<SendAnswer>('send_message', { kind, body, trap })) ?? { error: 'failed' };
}

export const shownMessages = () => ask<ShownMessage[]>('shown_messages');

export function heartedMessages(): string[] {
	try {
		return JSON.parse(localStorage.getItem(heartsKey) ?? '[]');
	} catch {
		return [];
	}
}

export function heartMessage(id: string) {
	try {
		localStorage.setItem(heartsKey, JSON.stringify([...heartedMessages(), id]));
	} catch {}
	ask('heart_message', { message: id });
}
