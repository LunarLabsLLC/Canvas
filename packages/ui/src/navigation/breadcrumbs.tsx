import type { ComponentProps } from "react";
import {
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";

export type BreadcrumbsProps = ComponentProps<"nav">;

export interface BreadcrumbProps extends ComponentProps<"a"> {
	current?: boolean;
	render?: RenderProp;
}

export function Breadcrumbs({
	className,
	children,
	...props
}: BreadcrumbsProps) {
	return (
		<nav aria-label="Breadcrumb" {...props}>
			<ol className={cx("cv-breadcrumbs", className)}>{children}</ol>
		</nav>
	);
}

export function Breadcrumb({
	current = false,
	render,
	...props
}: BreadcrumbProps) {
	return (
		<li>
			{renderElement(
				current ? "span" : "a",
				{ ...props, "aria-current": current ? "page" : undefined },
				render,
			)}
		</li>
	);
}
