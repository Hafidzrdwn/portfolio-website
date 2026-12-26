import type { APIRoute } from 'astro';

const assistants = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-SearchBot',
	'Claude-User',
	'Google-Extended',
	'Applebot-Extended',
	'PerplexityBot',
	'Perplexity-User',
	'meta-externalagent',
	'CCBot',
];

const group = (agents: string[]) => `${agents.map((agent) => `User-agent: ${agent}`).join('\n')}\nAllow: /\nDisallow: /api/\n`;

export const GET: APIRoute = ({ site }) => new Response(`${group(['*'])}\n${group(assistants)}\nSitemap: ${new URL('sitemap.xml', site)}\n`);
