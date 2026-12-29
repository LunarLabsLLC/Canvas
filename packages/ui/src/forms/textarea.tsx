"use client";

import { type TextOptions, useTextControl } from "../internal/form/text.js";
import { renderElement } from "../internal/render/render-element.js";
import type { PartProps } from "../lib/props.js";

export type TextareaProps = Omit<PartProps<"textarea">, keyof TextOptions> &
	TextOptions;

export function Textarea({ render, ...props }: TextareaProps) {
	return renderElement("textarea", useTextControl(props), render);
}
