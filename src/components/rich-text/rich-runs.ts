import { h, type FunctionalComponent } from 'vue';
import type { Run } from '@/lib/rich-text/blocks';

/** The words of one line. */
export const RichRuns: FunctionalComponent<{ runs: Run[] }> = ({ runs }) =>
	runs.map(({ text, bold, italic }) => {
		const slanted = italic ? h('em', text) : text;
		return bold ? h('strong', [slanted]) : slanted;
	});
RichRuns.props = ['runs'];
