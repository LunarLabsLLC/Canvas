"use client";

import { type CSSProperties, useRef } from "react";
import { useAutoResize } from "../internal/form/auto-resize.js";
import { type TextOptions, useTextControl } from "../internal/form/text.js";
import { mergeRefs, renderElement } from "../internal/render/render-element.js";
import { cx, type PartProps } from "../lib/props.js";

export type TextareaProps = Omit<PartProps<"textarea">, keyof TextOptions> &
	TextOptions & { autoResize?: boolean };

export function Textarea({
	autoResize = false,
	className,
	style,
	ref,
	render,
	...props
}: TextareaProps) {
	const area = useRef<HTMLTextAreaElement>(null);
	useAutoResize(area, autoResize, props.value);
	const control = useTextControl({
		...props,
		className: cx(autoResize && "cv-input--auto", className),
	});
	const own = {
		ref: mergeRefs(area, ref),
		style: autoResize
			? ({ "--rows": props.rows, ...style } as CSSProperties)
			: style,
	};
	return renderElement("textarea", { ...control, ...own }, render);
}
