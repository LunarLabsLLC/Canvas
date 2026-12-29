export function trackKeyboard({ style }: HTMLElement) {
	const view = window.visualViewport;
	if (!view) return () => {};
	const update = () => {
		const covered =
			document.documentElement.clientHeight - view.height - view.offsetTop;
		style.setProperty(
			"--keyboard-inset",
			`${view.scale === 1 ? Math.max(0, covered) : 0}px`,
		);
	};
	update();
	view.addEventListener("resize", update);
	view.addEventListener("scroll", update);
	return () => {
		view.removeEventListener("resize", update);
		view.removeEventListener("scroll", update);
	};
}
