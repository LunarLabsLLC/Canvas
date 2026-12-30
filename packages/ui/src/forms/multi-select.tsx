"use client";

import {
	type ChangeEvent,
	type FocusEvent,
	type KeyboardEvent,
	type Ref,
	useRef,
	useState,
} from "react";
import {
	type ComboboxFieldProps,
	type ComboboxReason,
	useCombobox,
} from "../internal/combobox/popup.js";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { TextInput } from "../internal/form/text.js";
import { Validator } from "../internal/form/validator.js";
import { useLabels } from "../internal/listbox/labels.js";
import { useOverlay } from "../internal/overlay/state.js";
import { mergeProps, mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { type TagTexts, useTags } from "../internal/tags/tags.js";
import { cx, type PartProps } from "../lib/props.js";

export type MultiSelectProps = Omit<
	PartProps<"input">,
	"children" | "defaultValue" | "role" | "type" | "value"
> &
	ComboboxFieldProps &
	TagTexts & {
		value?: string[];
		defaultValue?: string[];
		onValueChange?: ChangeHandler<
			string[],
			"item-press" | "tag-remove" | "reset"
		>;
	};

const none: string[] = [];

export function MultiSelect({
	items,
	filter,
	loading,
	emptyText = "No matches",
	loadingText,
	errorText,
	value: controlled,
	defaultValue: ownDefault,
	onValueChange,
	onInputValueChange,
	getLabel,
	getRemoveLabel,
	getRemovedMessage,
	toggleLabel = "Show options",
	open,
	defaultOpen,
	onOpenChange,
	name: ownName,
	form,
	required,
	placeholder,
	className,
	style,
	ref,
	...props
}: MultiSelectProps) {
	const defaultValue = ownDefault ?? none;
	const input = useRef<HTMLInputElement>(null);
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [query, setQuery] = useState("");
	const overlay = useOverlay<ComboboxReason>({
		open,
		defaultOpen,
		onOpenChange,
	});
	const { name, disabled, ...field } = useFieldControl({
		...props,
		name: ownName,
	});
	const locked = disabled || props.readOnly;
	const named = {
		"aria-label": props["aria-label"],
		"aria-labelledby": useFieldGroup(props),
	};

	const without = (removed: string) =>
		value.filter((other) => other !== removed);
	const { list, show, ...combobox } = useCombobox({
		overlay,
		items,
		filter,
		loading,
		emptyText,
		loadingText,
		errorText,
		query,
		values: value,
		multiple: true,
		locked,
		startAtFirst: true,
		onPick: (option, event) => {
			setQuery("");
			remember(option);
			list.highlight(option, event.type === "keydown" ? "keyboard" : "pointer");
			change(
				value.includes(option.value)
					? without(option.value)
					: [...value, option.value],
				"item-press",
				event,
			);
		},
	});
	const { labelOf, remember } = useLabels(items, list.options, getLabel);
	const tags = useTags({
		tags: value.map((value) => ({ value, label: labelOf(value) })),
		input,
		locked,
		getRemoveLabel,
		getRemovedMessage,
		onRemove: (removed, event) => change(without(removed), "tag-remove", event),
	});
	useFormEvent("reset", input, (event) => {
		setQuery("");
		change(defaultValue, "reset", event);
	});

	const own = {
		...combobox.input,
		ref: mergeRefs(input, ref as Ref<HTMLInputElement>),
		onChange: ({
			currentTarget,
			nativeEvent,
		}: ChangeEvent<HTMLInputElement>) => {
			setQuery(currentTarget.value);
			show("input-change", nativeEvent);
			onInputValueChange?.(currentTarget.value, {
				reason: "input-change",
				event: nativeEvent,
			});
		},
		onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
			tags.onInputKeyDown(event);
			combobox.input.onKeyDown(event);
			if (event.key === "Enter" && query) event.preventDefault();
		},
		onBlur: ({ nativeEvent }: FocusEvent) => {
			setQuery("");
			overlay.change(false, "focus-out", nativeEvent);
		},
	};
	return (
		<>
			<div
				{...{ onMouseDown: tags.focusInput }}
				ref={overlay.trigger as Ref<HTMLDivElement>}
				className={cx("cv-input cv-shell", className)}
				style={style}
			>
				{tags.list}
				<TextInput
					{...mergeProps(own, props)}
					{...field}
					form={form}
					value={query}
					placeholder={value.length > 0 ? undefined : placeholder}
					disabled={disabled}
					aria-required={required}
				/>
				{combobox.toggle(toggleLabel, "cv-glyph cv-glyph--down", input)}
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
			{combobox.popup(named)}
		</>
	);
}
