export function outline(host: HTMLElement) {
	document.querySelector(".bounds")?.remove();
	const target = host.firstElementChild;
	if (!target || host.childElementCount !== 1) return;
	const bounds = document.createElement("div");
	bounds.className = "bounds";
	bounds.setAttribute("aria-hidden", "true");
	document.body.append(bounds);
	const place = () => {
		const { left, top, width, height } = target.getBoundingClientRect();
		bounds.hidden =
			!width ||
			!height ||
			width > window.innerWidth - 32 ||
			height > window.innerHeight - 96;
		Object.assign(bounds.style, {
			left: `${left + scrollX}px`,
			top: `${top + scrollY}px`,
			width: `${width}px`,
			height: `${height}px`,
		});
		bounds.dataset.size = `${Math.round(width)} × ${Math.round(height)}`;
	};
	const observer = new ResizeObserver(() => requestAnimationFrame(place));
	observer.observe(target);
	observer.observe(host);
	return () => {
		observer.disconnect();
		bounds.remove();
	};
}
