import type { space } from "@lunarlabs/canvas-tokens";
import type { ComponentProps } from "react";
import {
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";

export type Space = keyof typeof space;

interface LayoutProps extends ComponentProps<"div"> {
	gap?: Space;
	align?: "start" | "center" | "end" | "stretch" | "baseline";
	render?: RenderProp;
}

interface FlexProps extends LayoutProps {
	justify?: "start" | "center" | "end" | "between";
}

export type StackProps = FlexProps;

export interface InlineProps extends FlexProps {
	wrap?: boolean;
}

export interface GridProps extends LayoutProps {
	columns?: 1 | 2 | 3 | 4 | 5 | 6;
}

export interface ContainerProps extends ComponentProps<"div"> {
	size?: "sm" | "md" | "lg" | "xl";
	render?: RenderProp;
}

const spacing = ({ gap, align, justify }: Partial<FlexProps>) =>
	cx(
		gap !== undefined && `cv-gap-${gap}`,
		align && `cv-align-${align}`,
		justify && `cv-justify-${justify}`,
	);

export function Stack({
	gap,
	align,
	justify,
	className,
	render,
	...props
}: StackProps) {
	return renderElement(
		"div",
		{
			...props,
			className: cx("cv-stack", spacing({ gap, align, justify }), className),
		},
		render,
	);
}

export function Inline({
	gap,
	align,
	justify,
	wrap = true,
	className,
	render,
	...props
}: InlineProps) {
	return renderElement(
		"div",
		{
			...props,
			className: cx(
				"cv-inline",
				!wrap && "cv-inline--nowrap",
				spacing({ gap, align, justify }),
				className,
			),
		},
		render,
	);
}

export function Grid({
	gap,
	align,
	columns,
	className,
	render,
	...props
}: GridProps) {
	return renderElement(
		"div",
		{
			...props,
			className: cx(
				"cv-grid",
				columns && `cv-grid--${columns}`,
				spacing({ gap, align }),
				className,
			),
		},
		render,
	);
}

export function Container({
	size = "lg",
	className,
	render,
	...props
}: ContainerProps) {
	return renderElement(
		"div",
		{
			...props,
			className: cx(
				"cv-container",
				size !== "lg" && `cv-container--${size}`,
				className,
			),
		},
		render,
	);
}
