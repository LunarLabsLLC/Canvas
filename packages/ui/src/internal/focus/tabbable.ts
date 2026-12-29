const candidates =
	'a[href],area[href],button,input:not([type="hidden"]),select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';

const usable = (element: HTMLElement) =>
	!element.matches(":disabled") &&
	!element.closest("[inert]") &&
	element.checkVisibility({ visibilityProperty: true });

export const focusables = (root: HTMLElement) =>
	[...root.querySelectorAll<HTMLElement>(candidates)].filter(usable);

export const tabbables = (root: HTMLElement) =>
	focusables(root).filter(({ tabIndex }) => tabIndex >= 0);
