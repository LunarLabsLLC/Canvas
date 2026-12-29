import type { RefObject } from "react";
import { isRtl } from "../focus/roving.js";
import { computePlacement, type PlacementProps } from "./compute.js";

let anchors = 0;

function nameAnchor(anchor: HTMLElement) {
	const known = getComputedStyle(anchor).getPropertyValue("anchor-name");
	const [first] = known.split(",");
	if (first?.startsWith("--")) return first;
	const name = `--canvas-anchor-${++anchors}`;
	anchor.style.setProperty("anchor-name", name);
	return name;
}

export function anchorTo(
	anchor: HTMLElement,
	popup: HTMLElement,
	placement: RefObject<PlacementProps>,
) {
	const { style } = popup;
	const anchored = CSS.supports("left: anchor(left)");
	if (anchored) style.setProperty("position-anchor", nameAnchor(anchor));

	let [shiftX, shiftY] = [0, 0];
	const update = () => {
		const box = anchor.getBoundingClientRect();
		const { scrollTop } = popup;
		style.setProperty("--anchor-width", `${box.width}px`);
		style.removeProperty("--available-height");
		const { offsetWidth: width, offsetHeight: height } = popup;
		const { clientWidth, clientHeight } = document.documentElement;
		const { side, left, top, availableHeight, originX, originY } =
			computePlacement(
				box,
				{ width, height },
				{ width: clientWidth, height: clientHeight },
				placement.current,
				isRtl(anchor),
			);
		popup.dataset.side = side;
		style.setProperty("--available-height", `${availableHeight}px`);
		style.setProperty("--transform-origin", `${originX}px ${originY}px`);
		popup.scrollTop = scrollTop;

		const [fromX, fromY] = anchored
			? ["anchor(left)", "anchor(top)"]
			: [`${box.left}px`, `${box.top}px`];
		style.left = `calc(${fromX} + ${left - box.left + shiftX}px)`;
		style.top = `calc(${fromY} + ${top - box.top + shiftY}px)`;
		return { left, top };
	};
	const onScroll = ({ target }: Event) => {
		if (!popup.contains(target as Node)) update();
	};

	const wanted = update();
	const landed = popup.getBoundingClientRect();
	shiftX = wanted.left - landed.left;
	shiftY = wanted.top - landed.top;
	update();
	const resized = new ResizeObserver(update);
	resized.observe(anchor);
	resized.observe(popup);
	window.addEventListener("resize", update);
	document.addEventListener("scroll", onScroll, true);
	return () => {
		resized.disconnect();
		window.removeEventListener("resize", update);
		document.removeEventListener("scroll", onScroll, true);
	};
}
