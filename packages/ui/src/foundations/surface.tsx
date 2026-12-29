import type { ComponentProps } from "react";
import {
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";
import type { Space } from "./layout.js";

export interface SurfaceProps extends ComponentProps<"div"> {
	elevated?: boolean;
	padding?: Space;
	render?: RenderProp;
}

export function Surface({
	elevated,
	padding,
	className,
	render,
	...props
}: SurfaceProps) {
	return renderElement(
		"div",
		{
			...props,
			className: cx(
				"cv-card",
				elevated && "cv-card--elevated",
				padding !== undefined && `cv-card--padding-${padding}`,
				className,
			),
		},
		render,
	);
}
