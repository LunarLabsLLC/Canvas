import {
	type ChangeEvent,
	type ComponentProps,
	createElement,
	useId,
	useLayoutEffect,
	useSyncExternalStore,
} from "react";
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

const find = (id: string) =>
	globalThis.document?.getElementById(id) as Text | null | undefined;

function useEarlyText(own?: string) {
	const generated = useId();
	const id = own ?? generated;
	const early = useSyncExternalStore(
		() => () => {},
		() => undefined,
		() => {
			const control = find(id);
			return control &&
				!/checkbox|color|file|radio|range/.test(control.type) &&
				control.value !== control.defaultValue
				? control.value
				: undefined;
		},
	);
	useLayoutEffect(() => {
		const control = find(id);
		if (early === undefined || !control) return;
		const { selectionStart, selectionEnd } = control;
		queueMicrotask(() => {
			control.value = control.defaultValue;
			writeText(control, early);
			if (document.activeElement !== control)
				control.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
			else if (selectionStart !== null)
				control.setSelectionRange(selectionStart, selectionEnd);
		});
	}, [id, early]);
	return id;
}

export const TextInput = ({ id, ...props }: ComponentProps<"input">) =>
	createElement("input", { ...props, id: useEarlyText(id) });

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
	const field = useFieldControl(props);
	return { ...mergeProps(own, props), ...field, id: useEarlyText(field.id) };
}

export function writeText(input: Text, value: string) {
	Reflect.set(Object.getPrototypeOf(input), "value", value, input);
	input.dispatchEvent(new Event("input", { bubbles: true }));
}
