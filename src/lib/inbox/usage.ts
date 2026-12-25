import { call } from './owner-call';
import { accessToken } from './owner-session';

type Report = Record<'database' | 'messages' | 'imagesToday' | 'images' | 'resources', number>;
export type Meter = { id: keyof Report | 'cloudinary'; used: number; limit: number };

/** The database has the last word on these, except for its own size, which Supabase counts in megabytes. */
const limits: Report = { database: 500, messages: 200, imagesToday: 30, images: 500, resources: 200 };
const megabyte = 1e6;
const nearShare = 0.8;

export const isNear = ({ used, limit }: Meter) => used >= limit * nearShare;

async function cloudinaryMeter(): Promise<Meter[]> {
	const response = await fetch('/api/usage', { headers: { Authorization: `Bearer ${await accessToken()}` } });
	return response.ok ? [{ id: 'cloudinary', ...(await response.json()) }] : [];
}

/** Whatever does not answer is left out. */
export async function readMeters(): Promise<Meter[]> {
	const [report, cloudinary] = await Promise.all([call<Report>('usage_report').catch(() => undefined), cloudinaryMeter().catch(() => [])]);
	if (!report) return cloudinary;
	const used: Report = { ...report, database: report.database / megabyte };
	return [...(Object.keys(limits) as (keyof Report)[]).map((id) => ({ id, used: used[id], limit: limits[id] })), ...cloudinary];
}
