import { fetchActivity } from '@/lib/activity/github';
import saved from './activity.json';

export type ActivityYear = {
	year: number;
	counts: string;
};

export type Activity = { years: ActivityYear[]; topLanguage: string; publicRepos: number; readAt?: number };

export const activity: Activity = { ...saved, ...(await fetchActivity()) };
