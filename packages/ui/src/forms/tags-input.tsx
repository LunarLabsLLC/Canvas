"use client";

import {
	type ChangeEvent,
	type ClipboardEvent,
	type FocusEvent,
	type KeyboardEvent,
	type Ref,
	useRef,
	useState,
} from "react";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl } from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { useProblem } from "../internal/form/problem.js";
import { TextInput } from "../internal/form/text.js";
import { Validator } from "../internal/form/validator.js";
import { mergeProps, mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { type TagTexts, useTags } from "../internal/tags/tags.js";
import { cx, type PartProps } from "../lib/props.js";

type TagsReason = "input-commit" | "paste" | "tag-remove" | "reset";

export type TagsInputProps = Omit<
	PartProps<"input">,
	"children" | "defaultValue" | "type" | "value"
> &
	TagTexts & {
		value?: string[];
		defaultValue?: string[];
		onValueChange?: ChangeHandler<string[], TagsReason>;
		getAddedMessage?: (labels: readonly string[]) => string;
		validate?: (tag: string, tags: readonly string[]) => string | undefined;
		separator?: RegExp;
	};

const none: string[] = [];

export function TagsInput({
	value: controlled,
	defaultValue: ownDefault,
	onValueChange,
	validate,
	separator = /[,;\n\r\t]+/,
	getAddedMessage = (labels) => `${labels.join(", ")} added`,
	getRemoveLabel,
	getRemovedMessage,
	name: ownName,
	form,
	required,
	placeholder,
	className,
	style,
	ref,
	...props
}: TagsInputProps) {
	const defaultValue = ownDefault ?? none;
	const input = useRef<HTMLInputElement>(null);
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [typed, setTyped] = useState("");
	const [beforeAdd, setBeforeAdd] = useState<string[]>();
	const [problem, report] = useProblem(input);
	const { name, disabled, ...field } = useFieldControl({
		...props,
		name: ownName,
	});
	const tags = useTags({
		tags: value.map((tag) => ({ value: tag, label: tag })),
		input,
		locked: disabled || props.readOnly,
		getRemoveLabel,
		getRemovedMessage,
		onRemove: (tag, event) =>
			change(
				value.filter((other) => other !== tag),
				"tag-remove",
				event,
			),
	});
	if (beforeAdd && value !== beforeAdd) {
		setBeforeAdd(undefined);
		const added = value.filter((tag) => !beforeAdd.includes(tag));
		if (added.length) tags.announce(getAddedMessage(added));
	}
	useFormEvent("reset", input, (event) => {
		setBeforeAdd(undefined);
		tags.announce("");
		setTyped("");
		report("");
		change(defaultValue, "reset", event);
	});

	const add = (
		text: string,
		reason: TagsReason,
		event: Event,
		aloud = false,
	) => {
		const next = [...value];
		const refused: string[] = [];
		let message = "";
		for (const part of text.split(separator)) {
			const tag = part.trim();
			if (!tag || next.includes(tag)) continue;
			const reason = validate?.(tag, next);
			if (reason) refused.push(tag);
			else next.push(tag);
			message ||= reason ?? "";
		}
		if (next.length > value.length) {
			if (!change(next, reason, event)) return setTyped(text);
			setBeforeAdd(value);
		}
		setTyped(refused.join(text.match(separator)?.[0]));
		report(message, aloud);
	};

	const own = {
		ref: mergeRefs(input, ref as Ref<HTMLInputElement>),
		autoComplete: "off",
		onChange: ({
			currentTarget,
			nativeEvent,
		}: ChangeEvent<HTMLInputElement>) => {
			const text = currentTarget.value;
			report("");
			if (text.split(separator).length > 1)
				add(text, "input-commit", nativeEvent);
			else setTyped(text);
		},
		onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
			const pasted = event.clipboardData.getData("text");
			if (props.readOnly || pasted.split(separator).length < 2) return;
			event.preventDefault();
			const { selectionStart, selectionEnd } = event.currentTarget;
			const before = typed.slice(0, selectionStart ?? 0);
			const after = typed.slice(selectionEnd ?? 0);
			add(before + pasted + after, "paste", event.nativeEvent, true);
		},
		onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
			tags.onInputKeyDown(event);
			if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
			if (!typed.trim()) return;
			event.preventDefault();
			add(typed, "input-commit", event.nativeEvent, true);
		},
		onBlur: ({ nativeEvent }: FocusEvent) => {
			if (typed) add(typed, "input-commit", nativeEvent);
		},
	};
	return (
		<>
			<div
				{...{ onMouseDown: tags.focusInput }}
				className={cx("cv-input cv-shell", className)}
				style={style}
			>
				{tags.list}
				<TextInput
					{...mergeProps(own, props)}
					{...field}
					type="text"
					form={form}
					value={typed}
					placeholder={value.length > 0 ? undefined : placeholder}
					disabled={disabled}
					aria-required={required}
					aria-invalid={problem ? true : field["aria-invalid"]}
				/>
			</div>
			<HiddenValues
				name={name}
				form={form}
				disabled={disabled}
				values={value}
			/>
			{required && !disabled && (
				<Validator
					required
					form={form}
					value={value.join("\n")}
					onFocus={() => input.current?.focus()}
				/>
			)}
		</>
	);
}
