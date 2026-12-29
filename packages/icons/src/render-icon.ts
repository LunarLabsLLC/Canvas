import { createElement, type SVGProps } from "react";
import type { IconVariant } from "./index.js";

export type IconProps = Omit<
	SVGProps<SVGSVGElement>,
	"children" | "ref" | "rotate"
> & {
	size?: number | string;
	variant?: IconVariant;
	rotate?: number;
	title?: string;
};

type Drawing = [SVGProps<SVGSVGElement>, ...SVGProps<SVGPathElement>[]];

export function renderIcon(
	drawings: Record<IconVariant, Drawing>,
	{
		size = 24,
		color = "currentColor",
		strokeWidth,
		variant = "linear",
		rotate = 0,
		title,
		...props
	}: IconProps,
) {
	const [root, ...paths] = drawings[variant];
	const shapes = paths.map((path) =>
		createElement("path", { ...path, key: path.d }),
	);
	return createElement(
		"svg",
		{
			...root,
			width: size,
			height: size,
			color,
			strokeWidth: strokeWidth ?? root.strokeWidth,
			...(title
				? { role: "img", "aria-label": title }
				: { "aria-hidden": true }),
			...props,
		},
		title && createElement("title", null, title),
		rotate
			? createElement("g", { transform: `rotate(${rotate} 12 12)` }, shapes)
			: shapes,
	);
}
