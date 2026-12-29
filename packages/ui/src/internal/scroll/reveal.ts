export function reveal(list: HTMLElement, option: Element) {
	const view = list.getBoundingClientRect();
	const { top, bottom } = option.getBoundingClientRect();
	if (top < view.top) list.scrollTop += top - view.top;
	else if (bottom > view.bottom) list.scrollTop += bottom - view.bottom;
}
