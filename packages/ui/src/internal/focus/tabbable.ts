const candidates =
	'a[href],area[href],button,input:not([type="hidden"]),select,textarea,summary,iframe,audio[controls],video[controls],[contenteditable]:not([contenteditable="false"]),[tabindex]';

const reachable = (element: HTMLElement) =>
	element.tabIndex >= 0 &&
	!element.matches(":disabled") &&
	!element.closest("[inert]") &&
	element.checkVisibility({ visibilityProperty: true });

export const tabbables = (root: HTMLElement) =>
	[...root.querySelectorAll<HTMLElement>(candidates)].filter(reachable);
