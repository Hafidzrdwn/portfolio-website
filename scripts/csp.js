import { createHash } from 'node:crypto';
import { glob, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';

const inlineScript = /<script(?![^>]*\s(?:src=|type="application\/ld\+json"))[^>]*>([\s\S]*?)<\/script>/g;
const charset = /<meta charset="?utf-8"?\s*\/?>/i;

// Browsers read every line ending as \n before they hash.
const hashOf = (script) => `'sha256-${createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64')}'`;

const policyFor = (scripts, visitsUrl = '') =>
	[
		"default-src 'self'",
		`script-src 'self' ${[...scripts].join(' ')}`,
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data:",
		`connect-src 'self' ${visitsUrl}`.trim(),
		"object-src 'none'",
		"frame-src 'none'",
		"base-uri 'self'",
		"form-action 'self' https://wa.me",
	].join('; ');

// Astro's own CSP does not support the ClientRouter. Every page gets the scripts of all pages, because a page swap runs the next page's scripts under the first page's policy.
/** @returns {import('astro').AstroIntegration} */
export function csp() {
	return {
		name: 'csp',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const root = fileURLToPath(dir);
				const paths = (await Array.fromAsync(glob('**/*.html', { cwd: root }))).map((path) => `${root}/${path}`);
				const pages = await Promise.all(paths.map(async (path) => ({ path, html: await readFile(path, 'utf8') })));
				const scripts = new Set(pages.flatMap(({ html }) => [...html.matchAll(inlineScript)].map(([, script]) => hashOf(script))));
				const policy = policyFor(scripts, loadEnv('production', process.cwd(), 'PUBLIC_').PUBLIC_SUPABASE_URL);
				for (const { path, html } of pages) {
					if (!charset.test(html)) throw new Error(`No charset tag to place the policy after in ${path}`);
					await writeFile(path, html.replace(charset, (tag) => `${tag}<meta http-equiv="content-security-policy" content="${policy}">`));
				}
				logger.info(`${scripts.size} inline scripts allowed on ${pages.length} pages`);
			},
		},
	};
}
