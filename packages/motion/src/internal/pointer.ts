export function capture(
	element: HTMLElement,
	down: (event: PointerEvent) => void,
	move: (event: PointerEvent) => void,
	up: (event: PointerEvent) => void,
) {
	const controller = new AbortController();
	const { signal } = controller;
	let id: number | undefined;
	element.addEventListener(
		"pointerdown",
		(event) => {
			if (id !== undefined || event.button !== 0 || event.isPrimary === false)
				return;
			id = event.pointerId;
			element.setPointerCapture?.(id);
			down(event);
		},
		{ signal },
	);
	element.addEventListener(
		"pointermove",
		(event) => {
			if (event.pointerId === id) move(event);
		},
		{ signal },
	);
	function release(event: PointerEvent) {
		if (event.pointerId !== id) return;
		id = undefined;
		up(event);
	}
	for (const type of [
		"pointerup",
		"pointercancel",
		"lostpointercapture",
	] as const)
		element.addEventListener(type, release, { signal });
	signal.addEventListener("abort", () => {
		if (id !== undefined && element.hasPointerCapture?.(id))
			element.releasePointerCapture(id);
	});
	return controller;
}
