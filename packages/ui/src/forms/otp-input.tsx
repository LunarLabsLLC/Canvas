"use client";

import {
	type ClipboardEvent,
	type ComponentProps,
	type SyntheticEvent,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl } from "../internal/form/field.js";
import { TextInput } from "../internal/form/text.js";
import { mergeProps, mergeRefs } from "../internal/render/render-element.js";
import {
	type ChangeHandler,
	type EventDetails,
	useControlled,
} from "../internal/state/change.js";
import { cx } from "../lib/props.js";

type OTPReason = "input-change" | "paste" | "reset";

export type OTPInputProps = Omit<
	ComponentProps<"input">,
	"defaultValue" | "maxLength" | "pattern" | "size" | "type" | "value"
> & {
	length?: number;
	value?: string;
	defaultValue?: string;
	onValueChange?: ChangeHandler<string, OTPReason>;
	onValueCommit?: (value: string, details: EventDetails<OTPReason>) => void;
	pattern?: "digits" | "letters" | "alphanumeric" | RegExp;
};

const accepted = {
	digits: /\d/,
	letters: /[a-z]/i,
	alphanumeric: /[a-z\d]/i,
};

export function OTPInput({
	length = 6,
	value: controlled,
	defaultValue = "",
	onValueChange,
	onValueCommit,
	pattern = "digits",
	className,
	style,
	ref,
	...props
}: OTPInputProps) {
	const input = useRef<HTMLInputElement>(null);
	const caret = useRef<number>(undefined);
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [selection, setSelection] = useState<[number, number]>();
	const field = useFieldControl(props);
	const allowed = typeof pattern === "string" ? accepted[pattern] : pattern;
	const clean = (text: string) =>
		[...text].filter((character) => character.match(allowed)).join("");
	const write = (text: string, reason: OTPReason, event: Event) => {
		const next = text.slice(0, length);
		if (next === value || !change(next, reason, event)) return;
		if (next.length === length) onValueCommit?.(next, { reason, event });
	};
	useFormEvent("reset", input, (event) => change(defaultValue, "reset", event));
	useLayoutEffect(() => {
		if (caret.current === undefined) return;
		input.current?.setSelectionRange(caret.current, caret.current);
		caret.current = undefined;
	});

	const own = {
		ref: mergeRefs(input, ref),
		value,
		autoComplete: "one-time-code",
		inputMode: pattern === "digits" ? "numeric" : "text",
		onChange: ({
			currentTarget,
			nativeEvent,
		}: SyntheticEvent<HTMLInputElement>) => {
			const typed = currentTarget.value;
			const before = typed.slice(0, currentTarget.selectionStart ?? undefined);
			caret.current = clean(before).length;
			write(clean(typed), "input-change", nativeEvent);
		},
		onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
			event.preventDefault();
			if (props.readOnly) return;
			const { selectionStart, selectionEnd } = event.currentTarget;
			const pasted = clean(event.clipboardData.getData("text"));
			const [before, after] =
				pasted.length < length
					? [
							value.slice(0, selectionStart ?? 0),
							value.slice(selectionEnd ?? 0),
						]
					: ["", ""];
			caret.current = before.length + pasted.length;
			write(before + pasted + after, "paste", event.nativeEvent);
		},
		onSelect: ({ currentTarget }: SyntheticEvent<HTMLInputElement>) =>
			setSelection([
				currentTarget.selectionStart ?? 0,
				currentTarget.selectionEnd ?? 0,
			]),
		onFocus: ({ currentTarget }: SyntheticEvent<HTMLInputElement>) =>
			setSelection([currentTarget.value.length, currentTarget.value.length]),
		onBlur: () => setSelection(undefined),
	};
	const [start, end] = selection ?? [-1, -1];
	const at = start === end ? Math.min(start, length - 1) : -1;
	return (
		<div
			className={cx("cv-otp", className)}
			style={style}
			data-disabled={field.disabled ? "" : undefined}
		>
			<TextInput {...mergeProps(own, props)} {...field} />
			<div className="cv-otp-slots" aria-hidden="true">
				{[...Array(length).keys()].map((index) => {
					const active = index === at || (index >= start && index < end);
					return (
						<div
							key={index}
							className="cv-otp-slot"
							data-active={active ? "" : undefined}
							data-fake-caret={active && !value[index] ? "" : undefined}
						>
							{value[index]}
						</div>
					);
				})}
			</div>
		</div>
	);
}
