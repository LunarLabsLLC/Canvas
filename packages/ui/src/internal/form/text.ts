import type { ChangeEvent } from "react";
import { cx } from "../../lib/props.js";
import { mergeProps, type RenderProp } from "../render/render-element.js";
import type { EventDetails } from "../state/change.js";
import { useFieldControl } from "./field.js";

export interface TextOptions {
	value?: string;
	defaultValue?: string;
	onValueChange?: (
		value: string,
		details: EventDetails<"input-change">,
	) => void;
	render?: RenderProp;
}

type Text = HTMLInputElement | HTMLTextAreaElement;

export function useTextControl({
	onValueChange,
	className,
	...props
}: Omit<TextOptions, "render"> &
	Parameters<typeof useFieldControl>[0] & { className?: string }) {
	const own = {
		className: cx("cv-input", className),
		onChange: ({ currentTarget, nativeEvent }: ChangeEvent<Text>) =>
			onValueChange?.(currentTarget.value, {
				reason: "input-change",
				event: nativeEvent,
			}),
	};
	return { ...mergeProps(own, props), ...useFieldControl(props) };
}

export function writeText(input: HTMLInputElement, value: string) {
	Object.getOwnPropertyDescriptor(
		HTMLInputElement.prototype,
		"value",
	)?.set?.call(input, value);
	input.dispatchEvent(new Event("input", { bubbles: true }));
}
