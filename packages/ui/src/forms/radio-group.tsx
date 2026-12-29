"use client";

import { type ChangeEvent, createContext, useId, useRef } from "react";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import {
	mergeProps,
	mergeRefs,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useScope } from "../internal/state/scope.js";
import { cx, type PartProps } from "../lib/props.js";
import { type ChoiceProps, choice } from "./choice.js";

type RadioReason = "item-press" | "reset";

interface Radios {
	value: string | null;
	name: string;
	form?: string;
	disabled?: boolean;
	required?: boolean;
	change(value: string, event: Event): void;
}

const RadioScope = createContext<Radios | null>(null);
const useRadios = () => useScope(RadioScope, "RadioGroup");

export type RadioGroupProps<Value extends string = string> = Omit<
	PartProps<"div">,
	"defaultValue"
> & {
	value?: Value | null;
	defaultValue?: Value | null;
	onValueChange?: ChangeHandler<Value | null, RadioReason>;
	name?: string;
	form?: string;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	orientation?: "vertical" | "horizontal";
	render?: RenderProp;
};

export type RadioProps = Omit<
	PartProps<"input">,
	"children" | "type" | "value"
> &
	ChoiceProps & { value: string; render?: RenderProp };

export function RadioGroup<Value extends string = string>({
	value: controlled,
	defaultValue = null,
	onValueChange,
	name: ownName,
	form,
	disabled: ownDisabled,
	readOnly = false,
	required,
	orientation = "vertical",
	className,
	ref,
	render,
	...props
}: RadioGroupProps<Value>) {
	const group = useRef<HTMLDivElement>(null);
	const unique = useId();
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const { name, disabled, ...field } = useFieldControl(
		{ ...props, name: ownName, disabled: ownDisabled },
		true,
	);
	const label = useFieldGroup(props);
	useFormEvent("reset", group, (event) => change(defaultValue, "reset", event));
	const own = {
		role: "radiogroup",
		ref: mergeRefs(group, ref),
		className: cx(
			"cv-choices",
			orientation === "horizontal" && "cv-choices--horizontal",
			className,
		),
		"aria-disabled": disabled,
		"aria-readonly": readOnly || undefined,
		"aria-required": required,
	};
	return (
		<RadioScope
			value={{
				value,
				name: name ?? unique,
				form: form ?? (name || required ? undefined : ""),
				disabled,
				required,
				change: (next, event) => {
					if (!readOnly) change(next as Value, "item-press", event);
				},
			}}
		>
			{renderElement(
				"div",
				{ ...mergeProps(own, props), ...field, "aria-labelledby": label },
				render,
			)}
		</RadioScope>
	);
}

export function Radio({
	value,
	disabled,
	className,
	children,
	render,
	...props
}: RadioProps) {
	const group = useRadios();
	const checked = group.value === value;
	const own = {
		type: "radio",
		role: "radio",
		className: cx("cv-radio", className),
		name: group.name,
		form: group.form,
		value,
		checked,
		"aria-checked": checked,
		disabled: disabled || group.disabled,
		required: group.required,
		onChange: ({ nativeEvent }: ChangeEvent) =>
			group.change(value, nativeEvent),
	};
	return choice(
		renderElement("input", mergeProps(own, props), render),
		children,
	);
}
