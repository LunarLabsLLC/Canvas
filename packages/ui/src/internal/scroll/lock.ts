let locks = 0;
let restore = () => {};

export function lockScroll() {
	if (locks++ === 0) {
		const { style, clientWidth } = document.documentElement;
		const { overflow, paddingInlineEnd } = style;
		const scrollbar = window.innerWidth - clientWidth;
		if (scrollbar > 0) style.paddingInlineEnd = `${scrollbar}px`;
		style.overflow = "hidden";
		restore = () => Object.assign(style, { overflow, paddingInlineEnd });
	}
	return () => {
		if (--locks === 0) restore();
	};
}
