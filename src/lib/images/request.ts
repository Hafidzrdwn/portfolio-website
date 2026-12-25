/** Checks for a picture that arrives at the server function. */

/** Other sites cannot make a visitor's browser send something here. */
export const isOwnPage = (request: Request) => request.headers.get('Origin') === new URL(request.url).origin;

/** Undefined as soon as the body is larger than allowed, whatever length the sender claims. */
export async function readUpTo(body: ReadableStream<Uint8Array> | null, max: number): Promise<Uint8Array<ArrayBuffer> | undefined> {
	if (!body) return;
	const parts: Uint8Array[] = [];
	let size = 0;
	const reader = body.getReader();
	for (let part = await reader.read(); !part.done; part = await reader.read()) {
		size += part.value.length;
		if (size > max) return void (await reader.cancel());
		parts.push(part.value);
	}
	const whole = new Uint8Array(size);
	let offset = 0;
	for (const part of parts) {
		whole.set(part, offset);
		offset += part.length;
	}
	return whole;
}

const startsWith = (file: Uint8Array, text: string, offset = 0) => [...text].every((letter, index) => file[offset + index] === letter.charCodeAt(0));

/** Reads the first bytes instead of trusting the name or type that was sent. */
export const isPicture = (file: Uint8Array) => startsWith(file, '\xff\xd8\xff') || (startsWith(file, 'RIFF') && startsWith(file, 'WEBP', 8));
