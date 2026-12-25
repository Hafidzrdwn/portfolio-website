import type { EditorCopy } from '@/data/editor';
import { troubleCopy } from '@/data/trouble';
import type { Lang } from '@/i18n';
import { UploadError } from '@/lib/images/upload';
import { RequestError } from '@/lib/supabase';
import type { Closed, MessagesCopy } from './messages';

/** Why a message did not go through although nothing in it is wrong. */
export type Obstacle = { look: 'limit' | 'trouble'; text: string; isImage: boolean; images?: Closed };

export function obstacleOf(error: unknown, lang: Lang, { kept }: MessagesCopy['form'], { problems }: EditorCopy): Obstacle {
	if (error instanceof UploadError) {
		const { problem } = error;
		const images = problem === 'limit' || problem === 'full' ? problem : undefined;
		return { look: images ? 'limit' : 'trouble', text: problems[problem], isImage: true, images };
	}
	const trouble = error instanceof RequestError ? error.trouble : 'down';
	return { look: trouble === 'quota' ? 'limit' : 'trouble', text: `${troubleCopy[lang][trouble]} ${kept}`, isImage: false };
}
