export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'lg' | 'md' | 'lg-md' | 'touch';

export const buttonBase = 'select-none inline-flex items-center justify-center gap-2 font-medium transition-[scale] duration-150 ease-out motion-safe:active:scale-96';

export const buttonTone: Record<ButtonVariant, string> = {
	primary: 'bg-inverse text-on-inverse shadow-[0_1px_2px_#0f234b1f]',
	secondary: 'bg-bg text-ink rim rim-border-strong',
};

export const buttonScale: Record<ButtonSize, { box: string; icon: string }> = {
	lg: { box: 'rounded-xl px-5 py-3.5 text-16', icon: 'size-4' },
	md: { box: 'rounded-lg px-4 py-2.5 text-14', icon: 'size-3.75' },
	touch: { box: 'rounded-xl px-4 py-3 text-15', icon: 'size-4' },
	'lg-md': { box: 'rounded-xl px-5 py-3.5 text-16 lg:rounded-lg lg:px-4 lg:py-2.5 lg:text-14', icon: 'size-4 lg:size-3.75' },
};
