import type { APIRoute } from 'astro';
import { llmsText } from '@/lib/site/llms';

export const GET: APIRoute = ({ site }) => new Response(llmsText(site!));
