import type { FontWeightName, TextSize } from "@lunarlabs/canvas-tokens";
import type { ComponentProps } from "react";
import {
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";

interface TypeProps {
	size?: TextSize;
	weight?: FontWeightName;
	tone?:
		| "primary"
		| "secondary"
		| "tertiary"
		| "accent"
		| "success"
		| "warning"
		| "error";
	truncate?: boolean;
	render?: RenderProp;
}

export interface TextProps extends ComponentProps<"p">, TypeProps {
	numeric?: boolean;
}

export interface HeadingProps extends ComponentProps<"h2">, TypeProps {
	level?: 1 | 2 | 3 | 4 | 5 | 6;
}

const type = ({ size, weight, tone, truncate }: TypeProps) =>
	cx(
		size && `cv-text--${size}`,
		weight && `cv-text--${weight}`,
		tone && `cv-text--${tone}`,
		truncate && "cv-text--truncate",
	);

export function Text({
	size = "base",
	weight,
	tone,
	truncate,
	numeric,
	className,
	render,
	...props
}: TextProps) {
	return renderElement(
		"p",
		{
			...props,
			className: cx(
				"cv-text",
				type({ size, weight, tone, truncate }),
				numeric && "cv-text--numeric",
				className,
			),
		},
		render,
	);
}

export function Heading({
	level = 2,
	size,
	weight,
	tone,
	truncate,
	className,
	render,
	...props
}: HeadingProps) {
	return renderElement(
		`h${level}`,
		{
			...props,
			className: cx(
				"cv-heading",
				type({ size, weight, tone, truncate }),
				className,
			),
		},
		render,
	);
}
