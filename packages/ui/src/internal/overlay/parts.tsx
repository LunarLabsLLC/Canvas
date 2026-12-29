import type { MouseEvent, ReactNode } from "react";
import type { PartProps } from "../../lib/props.js";
import type { DismissReason } from "../dismiss/layers.js";
import { usePart } from "../id/parts.js";
import {
	idOf,
	mergeProps,
	type RenderProp,
	renderElement,
} from "../render/render-element.js";
import type { Overlay, OverlayOptions } from "./state.js";

export type OverlayReason =
	DismissReason | "trigger-press" | "close-press" | "focus-out";

export interface OverlayProps extends OverlayOptions<OverlayReason> {
	children?: ReactNode;
}

export type ButtonPartProps = PartProps<"button"> & { render?: RenderProp };
export type TitlePartProps = PartProps<"h2"> & { render?: RenderProp };
export type DescriptionPartProps = PartProps<"p"> & { render?: RenderProp };

interface Owned {
	overlay: Overlay<OverlayReason>;
}

export function OverlayTrigger({
	overlay: { open, trigger, change, ids },
	render,
	...props
}: ButtonPartProps & Owned) {
	const own = {
		type: "button",
		ref: trigger,
		"aria-haspopup": "dialog",
		"aria-expanded": open,
		"aria-controls": ids("content"),
		onClick: ({ nativeEvent }: MouseEvent) =>
			change(!open, "trigger-press", nativeEvent),
	};
	return renderElement("button", mergeProps(own, props), render);
}

export function OverlayClose({
	overlay: { change },
	render,
	...props
}: ButtonPartProps & Owned) {
	const own = {
		type: "button",
		onClick: ({ nativeEvent, currentTarget }: MouseEvent<HTMLButtonElement>) =>
			change(false, "close-press", nativeEvent, currentTarget.value),
	};
	return renderElement("button", mergeProps(own, props), render);
}

export function OverlayTitle({
	overlay,
	id: ownId,
	render,
	...props
}: TitlePartProps & Owned) {
	const id = usePart(overlay, "title", idOf(ownId, render));
	return renderElement("h2", { ...props, id }, render);
}

export function OverlayDescription({
	overlay,
	id: ownId,
	render,
	...props
}: DescriptionPartProps & Owned) {
	const id = usePart(overlay, "description", idOf(ownId, render));
	return renderElement("p", { ...props, id }, render);
}
