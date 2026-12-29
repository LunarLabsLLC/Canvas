"use client";

import type { ComponentProps, MouseEvent } from "react";
import {
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";

export interface ButtonProps extends ComponentProps<"button"> {
	variant?: "primary" | "secondary" | "ghost" | "danger";
	size?: "sm" | "md" | "lg";
	loading?: boolean;
	render?: RenderProp;
}

const block = (event: MouseEvent) => event.preventDefault();

export function Button({
	variant = "primary",
	size = "md",
	loading = false,
	disabled = false,
	className,
	children,
	render,
	...props
}: ButtonProps) {
	const blocked = loading || (disabled && render !== undefined);
	return renderElement(
		"button",
		{
			...(render ? {} : { type: "button", disabled }),
			...props,
			...(blocked && { "aria-disabled": true, onClick: block }),
			"aria-busy": loading || undefined,
			className: cx(
				"cv-button",
				variant !== "primary" && `cv-button--${variant}`,
				size !== "md" && `cv-button--${size}`,
				className,
			),
			children: loading ? (
				<>
					{children}
					<span className="cv-spinner" aria-hidden="true" />
				</>
			) : (
				children
			),
		},
		render,
	);
}
