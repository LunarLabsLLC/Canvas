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

export function onHover(element: HTMLElement, set: (active: boolean) => void) {
	const touch = (event: PointerEvent) => {
		if (event.pointerType === "touch") set(event.type === "pointerdown");
	};
	const controller = capture(element, touch, () => {}, touch);
	const { signal } = controller;
	for (const type of ["pointerenter", "pointerleave"] as const)
		element.addEventListener(
			type,
			(event) => {
				if (event.pointerType !== "touch") set(type === "pointerenter");
			},
			{ signal },
		);
	element.addEventListener(
		"focus",
		() => {
			if (element.matches(":focus-visible")) set(true);
		},
		{ signal },
	);
	element.addEventListener("blur", () => set(false), { signal });
	return () => controller.abort();
}
