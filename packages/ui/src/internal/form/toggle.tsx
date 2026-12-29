import { type KeyboardEvent, type MouseEvent, useRef } from "react";
import { type ChoiceProps, choice } from "../../forms/choice.js";
import type { PartProps } from "../../lib/props.js";
import { visuallyHidden } from "../live/hidden.js";
import {
	mergeProps,
	mergeRefs,
	type RenderProp,
	renderElement,
} from "../render/render-element.js";
import { type ChangeHandler, useControlled } from "../state/change.js";
import { useFormEvent, useRevalidation } from "./events.js";
import { useFieldControl } from "./field.js";

export type ToggleProps<State> = Omit<
	PartProps<"button">,
	"children" | "defaultChecked" | "role" | "type" | "value"
> &
	ChoiceProps & {
		checked?: State;
		defaultChecked?: State;
		onCheckedChange?: ChangeHandler<State, "item-press" | "reset">;
		readOnly?: boolean;
		required?: boolean;
		value?: string;
		render?: RenderProp;
	};

export function Toggle<State extends boolean | "indeterminate">({
	role,
	checked: controlled,
	defaultChecked = false as State,
	onCheckedChange,
	readOnly = false,
	required,
	name: ownName,
	value,
	form,
	children,
	ref,
	render,
	...props
}: ToggleProps<State> & { role: "checkbox" | "switch" }) {
	const button = useRef<HTMLButtonElement>(null);
	const input = useRef<HTMLInputElement>(null);
	const [checked, change] = useControlled(
		controlled,
		defaultChecked,
		onCheckedChange,
	);
	const { name, ...field } = useFieldControl(
		{ ...props, name: ownName },
		!!children,
	);
	useFormEvent("reset", input, (event) =>
		change(defaultChecked, "reset", event),
	);
	useRevalidation(input, checked);
	const own = {
		type: "button",
		role,
		ref: mergeRefs(button, ref),
		"aria-checked": checked === "indeterminate" ? "mixed" : checked,
		"aria-readonly": readOnly || undefined,
		"aria-required": required,
		onClick: ({ nativeEvent }: MouseEvent) => {
			if (!readOnly)
				change((checked !== true) as State, "item-press", nativeEvent);
		},
		onKeyDown: (event: KeyboardEvent) => {
			if (event.key === "Enter") event.preventDefault();
		},
	};
	return choice(
		<>
			{renderElement("button", { ...mergeProps(own, props), ...field }, render)}
			<input
				ref={input}
				type="checkbox"
				aria-hidden="true"
				tabIndex={-1}
				style={visuallyHidden}
				name={name}
				value={value}
				form={form}
				checked={checked === true}
				required={required}
				disabled={field.disabled}
				readOnly
				onFocus={() => button.current?.focus()}
			/>
		</>,
		children,
	);
}
