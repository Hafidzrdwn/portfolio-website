import { writeFile } from 'node:fs/promises';
import { fetchActivity } from '../src/lib/activity/github.ts';

const activity = await fetchActivity();
if (!activity.years || !activity.publicRepos || !activity.topLanguage) throw new Error('GitHub did not answer, the saved copy stays as it is.');
await writeFile('src/data/activity.json', `${JSON.stringify(activity, null, '\t')}\n`);
