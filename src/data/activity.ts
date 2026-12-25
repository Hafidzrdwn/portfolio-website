import { fetchActivity } from '@/lib/activity/github';
import saved from './activity.json';

export type ActivityYear = {
	year: number;
	// Contributions per day, starting on the Monday of the week that holds 1 January.
	counts: string;
};

export type Activity = { years: ActivityYear[]; topLanguage: string; publicRepos: number; readAt?: number };

// Read from GitHub once per build. The saved copy steps in when GitHub does not answer, `npm run activity` renews it.
export const activity: Activity = { ...saved, ...(await fetchActivity()) };
