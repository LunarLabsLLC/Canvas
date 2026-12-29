export type Side =
	| "top"
	| "bottom"
	| "left"
	| "right"
	| "start"
	| "end"
	| "inline-start"
	| "inline-end";
export type Align = "start" | "center" | "end";

export interface PlacementProps {
	side?: Side;
	align?: Align;
	sideOffset?: number;
	alignOffset?: number;
	collisionPadding?: number;
}

type PhysicalSide = "top" | "bottom" | "left" | "right";

interface Size {
	width: number;
	height: number;
}

interface Box extends Size {
	left: number;
	top: number;
}

const opposite = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left",
} as const;

export const physical = (side: Side, rtl: boolean): PhysicalSide => {
	if (side.endsWith("start")) return rtl ? "right" : "left";
	if (side.endsWith("end")) return rtl ? "left" : "right";
	return side as PhysicalSide;
};

export function computePlacement(
	anchor: Box,
	popup: Size,
	view: Size,
	{
		side: wanted = "bottom",
		align = "center",
		sideOffset = 4,
		alignOffset = 0,
		collisionPadding = 8,
	}: PlacementProps,
	rtl = false,
) {
	const right = anchor.left + anchor.width;
	const bottom = anchor.top + anchor.height;
	const gap = sideOffset + collisionPadding;
	const room = {
		top: anchor.top - gap,
		bottom: view.height - bottom - gap,
		left: anchor.left - gap,
		right: view.width - right - gap,
	};
	const preferred = physical(wanted, rtl);
	const vertical = preferred === "top" || preferred === "bottom";
	const other = opposite[preferred];
	const flips =
		room[preferred] < (vertical ? popup.height : popup.width) &&
		room[other] > room[preferred];
	const side = flips ? other : preferred;
	const availableHeight = Math.max(
		0,
		vertical ? room[side] : view.height - collisionPadding * 2,
	);
	const height = Math.min(popup.height, availableHeight);

	const inView = (start: number, size: number, limit: number) =>
		Math.max(
			collisionPadding,
			Math.min(start, limit - size - collisionPadding),
		);
	const mirrored = vertical && rtl;
	const along = (
		start: number,
		extent: number,
		size: number,
		limit: number,
	) => {
		const aligned =
			align === "center"
				? start + (extent - size) / 2 + (mirrored ? -alignOffset : alignOffset)
				: (align === "end") === mirrored
					? start + alignOffset
					: start + extent - size - alignOffset;
		return inView(aligned, size, limit);
	};
	const place = {
		top: anchor.top - sideOffset - height,
		bottom: bottom + sideOffset,
		left: anchor.left - sideOffset - popup.width,
		right: right + sideOffset,
	}[side];
	const [left, top] = vertical
		? [along(anchor.left, anchor.width, popup.width, view.width), place]
		: [
				inView(place, popup.width, view.width),
				along(anchor.top, anchor.height, height, view.height),
			];
	const within = (value: number, size: number) =>
		Math.max(0, Math.min(value, size));
	const originX = vertical
		? within(anchor.left + anchor.width / 2 - left, popup.width)
		: Number(side === "left") * popup.width;
	const originY = vertical
		? Number(side === "top") * height
		: within(anchor.top + anchor.height / 2 - top, height);
	return { side, left, top, availableHeight, originX, originY };
}
