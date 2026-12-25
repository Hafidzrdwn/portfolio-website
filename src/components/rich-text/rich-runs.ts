import { h, type FunctionalComponent } from 'vue';
import { safeLink, type Run } from '@/lib/rich-text/blocks';

/** The words of one line. The address of a link is checked again here, right before it can be clicked. */
export const RichRuns: FunctionalComponent<{ runs: Run[] }> = ({ runs }) =>
	runs.map(({ text, bold, italic, link }) => {
		const slanted = italic ? h('em', text) : text;
		const words = bold ? h('strong', [slanted]) : slanted;
		const href = link && safeLink(link);
		return href ? h('a', { href, target: '_blank', rel: 'nofollow ugc noopener noreferrer' }, [words]) : words;
	});
RichRuns.props = ['runs'];
