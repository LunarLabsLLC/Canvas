import {
	type ChangeEvent,
	type FocusEvent,
	type KeyboardEvent,
	type Ref,
	useRef,
} from "react";
import type { PartProps } from "../../lib/props.js";
import { useFormEvent } from "../form/events.js";
import { TextInput } from "../form/text.js";
import { type Resolution, useTypedValue } from "../form/typed.js";
import { mergeProps, mergeRefs } from "../render/render-element.js";

export type DateInputProps = Omit<
	PartProps<"input">,
	| "children"
	| "defaultValue"
	| "max"
	| "min"
	| "onReset"
	| "size"
	| "step"
	| "type"
	| "value"
>;

export function DateInput({
	date,
	text,
	resolve,
	onCommit,
	onOpen,
	onReset,
	ref,
	...props
}: DateInputProps & {
	date: string | null;
	text(date: string): string;
	resolve(text: string): Resolution;
	onCommit(date: string | null, event: Event): boolean;
	onOpen(event: Event): void;
	onReset(event: Event): void;
}) {
	const input = useRef<HTMLInputElement>(null);
	const typed = useTypedValue({
		input,
		value: date,
		resolve,
		change: onCommit,
	});
	useFormEvent("reset", input, onReset);
	const own = {
		ref: mergeRefs(input, ref as Ref<HTMLInputElement>),
		autoComplete: "off",
		value: typed.draft ?? (date === null ? "" : text(date)),
		onChange: ({ currentTarget }: ChangeEvent<HTMLInputElement>) =>
			typed.write(currentTarget.value),
		onKeyDown: (event: KeyboardEvent) => {
			const { key, altKey, nativeEvent } = event;
			if (key === "Enter" && !typed.commit(nativeEvent, true))
				event.preventDefault();
			if (key !== "ArrowDown" || !altKey) return;
			event.preventDefault();
			typed.commit(nativeEvent);
			onOpen(nativeEvent);
		},
		onBlur: ({ nativeEvent }: FocusEvent) => typed.commit(nativeEvent),
	};
	return (
		<TextInput
			{...mergeProps(own, props)}
			type="text"
			aria-invalid={typed.problem ? true : props["aria-invalid"]}
		/>
	);
}
