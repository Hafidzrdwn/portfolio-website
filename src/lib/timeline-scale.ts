import { timelineStart } from '../data/experience';
import { buildDate, buildMonth, monthIndex } from './roles';

// The chart in px: a study row, one lane per place, then the years.
export const studyRow = 44;
export const lane = 60;
export const yearRow = 30;
export const barTop = (index: number) => studyRow + index * lane + 15;

const start = monthIndex(timelineStart);
const span = monthIndex(buildMonth) - start + 1;
const daysInMonth = new Date(Date.UTC(buildDate.getUTCFullYear(), buildDate.getUTCMonth() + 1, 0)).getUTCDate();

export const percentAt = (month: string, monthsLater = 0) => Math.max(0, ((monthIndex(month) + monthsLater - start) / span) * 100);
export const today = percentAt(buildMonth, buildDate.getUTCDate() / daysInMonth);
export const endOf = (to?: string) => (to ? percentAt(to, 1) : today);

const firstYear = Number(timelineStart.slice(0, 4)) + 1;
export const years = Array.from({ length: Number(buildMonth.slice(0, 4)) - firstYear + 1 }, (_, i) => firstYear + i);
