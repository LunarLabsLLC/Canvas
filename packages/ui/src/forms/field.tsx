"use client";

import {
	type FormEvent,
	type MouseEvent,
	use,
	useId,
	useRef,
	useState,
} from "react";
import { useFormEvent } from "../internal/form/events.js";
import { FieldScope } from "../internal/form/field.js";
import { usePart, useParts } from "../internal/id/parts.js";
import {
	idOf,
	mergeProps,
	type RenderProp,
	renderElement,
} from "../internal/render/render-element.js";
import { cx, type PartProps } from "../lib/props.js";

type Rendered<Part> = Part & { render?: RenderProp };

export type FieldProps = Rendered<PartProps<"div">> & {
	name?: string;
	disabled?: boolean;
	invalid?: boolean;
};
export type FieldLabelProps = Rendered<PartProps<"label">>;
export type FieldDescriptionProps = Rendered<PartProps<"p">>;
export type FieldErrorProps = Rendered<PartProps<"div">> & {
	match?: boolean | Exclude<keyof ValidityState, "valid">;
};

type Control = HTMLInputElement;

export function Field({
	name,
	disabled = false,
	invalid,
	className,
	render,
	...props
}: FieldProps) {
	const parts = useParts();
	const controlId = useId();
	const owner = useRef<string>(undefined);
	const root = useRef<HTMLDivElement>(null);
	const [problem, setProblem] = useState<{ control: Control }>();
	useFormEvent("reset", root, () => setProblem(undefined));
	const own = {
		ref: root,
		className: cx("cv-field", className),
		onInvalidCapture: (event: FormEvent<HTMLElement>) => {
			const control = event.target as Control;
			setProblem({ control });
			if (!parts.ids("message")) return;
			event.preventDefault();
			const controls = [...(control.form?.elements ?? [])] as Control[];
			if (
				(controls.find(({ validity }) => !validity?.valid) ?? control) ===
				control
			)
				control.focus();
		},
		onInput: () =>
			setProblem((known) =>
				known?.control.validity.valid ? undefined : known && { ...known },
			),
	};
	return (
		<FieldScope
			value={{
				...parts,
				name,
				controlId,
				owner,
				disabled,
				invalid: invalid ?? problem !== undefined,
				problem: invalid === false ? undefined : problem?.control,
				report: (control) => setProblem(control && { control }),
			}}
		>
			{renderElement("div", mergeProps(own, props), render)}
		</FieldScope>
	);
}

export function FieldLabel({
	id,
	className,
	render,
	...props
}: FieldLabelProps) {
	const field = use(FieldScope);
	const [control = field?.controlId] = field?.ids("control")?.split(" ") ?? [];
	const own = {
		id: usePart(field, "label", idOf(id, render)),
		htmlFor: control,
		className: cx("cv-field-label", className),
		"data-disabled": field?.disabled ? "" : undefined,
		onClick: (event: MouseEvent) => {
			const element = document.getElementById(control ?? "");
			if (!(element instanceof HTMLButtonElement)) return;
			event.preventDefault();
			element.focus();
		},
	};
	return renderElement("label", mergeProps(own, props), render);
}

export function FieldDescription({
	id,
	className,
	render,
	...props
}: FieldDescriptionProps) {
	const own = {
		id: usePart(use(FieldScope), "description", idOf(id, render)),
		className: cx("cv-field-description", className),
	};
	return renderElement("p", { ...props, ...own }, render);
}

export function FieldError({
	match,
	id: ownId,
	className,
	children,
	render,
	...props
}: FieldErrorProps) {
	const field = use(FieldScope);
	const problem = field?.problem;
	const shown =
		typeof match === "string"
			? !!problem?.validity[match]
			: (match ?? field?.invalid ?? true);
	usePart(field, "message");
	const id = usePart(field, "error", idOf(ownId, render), shown);
	if (!shown) return null;
	const own = {
		id,
		className: cx("cv-field-error", className),
		role: problem ? undefined : "alert",
		children: children ?? problem?.validationMessage,
	};
	return renderElement("div", { ...own, ...props }, render);
}
