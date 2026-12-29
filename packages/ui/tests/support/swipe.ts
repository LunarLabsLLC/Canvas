import { fireEvent } from "@testing-library/react";

export function swipe(
	element: Element,
	x: number,
	y: number,
	target: Element = element.querySelector("h2") ?? element,
) {
	const at = (clientX: number, clientY: number) => ({
		pointerId: 1,
		pointerType: "touch",
		button: 0,
		clientX,
		clientY,
	});
	(element as HTMLElement).setPointerCapture = () => {};
	fireEvent.pointerDown(target, at(200, 200));
	fireEvent.pointerMove(target, at(200 + x / 2, 200 + y / 2));
	fireEvent.pointerMove(target, at(200 + x, 200 + y));
	fireEvent.pointerUp(target, at(200 + x, 200 + y));
}
