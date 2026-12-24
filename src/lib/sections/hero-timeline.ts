// The opening of the hero line, in ms after the first paint: typed, struck out, corrected by hand, stamped. It has to end before introMs in greeting.ts.
export const charMs = 28;
const typingAt = 700;
const pauseMs = 80;
const strikeMs = 240;
const writeMs = 340;

export function heroTimeline(typed: string, typedAfter = '') {
	const strike = typingAt + typed.length * charMs + pauseMs;
	const aside = strike + strikeMs;
	const after = aside + writeMs;
	return { typing: typingAt, strike, aside, after, stamp: after + typedAfter.length * charMs + pauseMs };
}
