"use client";

import { type TextOptions, useTextControl } from "../internal/form/text.js";
import { renderElement } from "../internal/render/render-element.js";
import type { PartProps } from "../lib/props.js";

export type InputProps = Omit<PartProps<"input">, keyof TextOptions> &
	TextOptions;

export function Input({ render, ...props }: InputProps) {
	return renderElement("input", useTextControl(props), render);
}
