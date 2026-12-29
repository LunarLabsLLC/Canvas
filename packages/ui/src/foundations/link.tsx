import { type RenderProp, renderElement } from "@ui-sdk/react/primitive";
import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export interface LinkProps extends ComponentProps<"a"> {
	render?: RenderProp;
}

export function Link({ className, render, ...props }: LinkProps) {
	return renderElement(
		"a",
		{ ...props, className: cx("cv-link", className) },
		render,
	);
}
