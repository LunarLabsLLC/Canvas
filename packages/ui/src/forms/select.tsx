"use client";

import { type FocusEvent, type KeyboardEvent, type Ref, useState } from "react";
import type { DismissReason } from "../internal/dismiss/layers.js";
import type { RovingOptions } from "../internal/focus/roving.js";
import { createTypeahead } from "../internal/focus/typeahead.js";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { Validator } from "../internal/form/validator.js";
import { Listbox, useListbox } from "../internal/listbox/listbox.js";
import {
	findOption,
	type ListItems,
	type ListOption,
	optionsIn,
} from "../internal/listbox/options.js";
import { type OverlayOptions, useOverlay } from "../internal/overlay/state.js";
import { mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

export type {
	ListGroup as SelectOptionGroup,
	ListItems as SelectItems,
	ListOption as SelectOption,
} from "../internal/listbox/options.js";

type TriggerProp =
	| "className"
	| "style"
	| "id"
	| "ref"
	| "autoFocus"
	| "onBlur"
	| "onFocus"
	| "aria-label"
	| "aria-labelledby"
	| "aria-describedby";

type SelectReason =
	DismissReason | "trigger-press" | "item-press" | "focus-out";

type SelectValue<Multiple> = Multiple extends true ? string[] : string | null;

export type SelectProps<Multiple extends boolean | undefined = false> = Pick<
	PartProps<"button">,
	TriggerProp
> &
	Omit<OverlayOptions<SelectReason>, "closeOnOutsidePress"> &
	Pick<RovingOptions, "loop"> & {
		items: ListItems;
		multiple?: Multiple;
		value?: SelectValue<Multiple>;
		defaultValue?: SelectValue<Multiple>;
		onValueChange?: ChangeHandler<
			SelectValue<Multiple>,
			"item-press" | "list-navigation" | "reset"
		>;
		placeholder?: string;
		disabled?: boolean;
		readOnly?: boolean;
		required?: boolean;
		name?: string;
		form?: string;
		autoComplete?: string;
	};

export function Select<Multiple extends boolean | undefined = false>({
	items,
	multiple,
	value: controlled,
	defaultValue,
	onValueChange,
	placeholder,
	disabled: ownDisabled,
	readOnly = false,
	required,
	name: ownName,
	form,
	autoComplete,
	loop,
	open: controlledOpen,
	defaultOpen,
	onOpenChange,
	dismissible,
	className,
	style,
	id: ownId,
	ref,
	autoFocus,
	onBlur,
	onFocus,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	"aria-describedby": describedBy,
}: SelectProps<Multiple>) {
	const initial = (defaultValue ?? (multiple ? [] : null)) as
		| string
		| string[]
		| null;
	const overlay = useOverlay<SelectReason>({
		open: controlledOpen,
		defaultOpen,
		onOpenChange,
		dismissible,
	});
	const { open, trigger, change: turn } = overlay;
	const [value, change] = useControlled<
		string | string[] | null,
		"item-press" | "list-navigation" | "reset"
	>(
		controlled,
		initial,
		onValueChange as ChangeHandler<string | string[] | null>,
	);
	const values = value === null ? [] : [value].flat();
	const [typeahead] = useState(createTypeahead);
	const { id, name, disabled, ...field } = useFieldControl({
		id: ownId,
		name: ownName,
		disabled: ownDisabled,
		"aria-describedby": describedBy,
	});
	const focus = { autoFocus, onFocus };
	const named = {
		"aria-label": label,
		"aria-labelledby": useFieldGroup({
			"aria-label": label,
			"aria-labelledby": labelledBy,
		}),
	};
	const pick = (option: ListOption, event: Event) => {
		const next = values.includes(option.value)
			? values.filter((other) => other !== option.value)
			: [...values, option.value];
		change(multiple ? next : option.value, "item-press", event);
		if (!multiple) turn(false, "item-press", event);
	};
	const list = useListbox({
		overlay,
		items,
		values,
		multiple,
		loop,
		onPick: pick,
	});
	useFormEvent("reset", trigger, (event) => change(initial, "reset", event));

	const options = optionsIn(items);
	const shown = options.filter((option) => values.includes(option.value));
	const show = (event: Event, last = false) => {
		if (readOnly) return;
		const byKeyboard = event.type === "keydown";
		const edge = last ? list.enabled.at(-1) : list.enabled[0];
		list.highlight(
			shown[0] ?? (byKeyboard ? edge : undefined),
			byKeyboard ? "keyboard" : "pointer",
		);
		turn(true, "trigger-press", event);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const { key, altKey, nativeEvent } = event;
		const labels = options.map((option) =>
			option.disabled ? "" : option.label,
		);
		if (typeahead.accepts(event, labels)) {
			event.preventDefault();
			const from = options.findIndex(
				({ value }) => value === (open ? list.option?.value : values[0]),
			);
			const found = options[typeahead.find(key, labels, from) ?? -1];
			if (!found) return;
			if (open) list.highlight(found);
			else if (!multiple && !readOnly)
				change(found.value, "list-navigation", nativeEvent);
			return;
		}
		if (!open) {
			if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) return;
			event.preventDefault();
			show(nativeEvent, key === "ArrowUp");
			return;
		}
		if (key === "Tab") turn(false, "focus-out", nativeEvent);
		else if (key === "Enter" || key === " " || (altKey && key === "ArrowUp")) {
			event.preventDefault();
			if (!event.repeat) list.pick(list.option, nativeEvent);
		} else list.move(event);
	};

	return (
		<>
			<button
				{...field}
				{...named}
				{...focus}
				ref={mergeRefs(trigger as Ref<HTMLButtonElement>, ref)}
				id={id}
				type="button"
				role="combobox"
				className={cx("cv-input cv-select", className)}
				style={style}
				disabled={disabled}
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls={list.mounted ? list.id : undefined}
				aria-activedescendant={list.activeId}
				aria-required={required}
				aria-readonly={readOnly || undefined}
				data-placeholder={shown.length > 0 ? undefined : ""}
				onKeyDown={onKeyDown}
				onKeyUp={(event) => {
					if (event.key === " ") event.preventDefault();
				}}
				onClick={({ currentTarget, nativeEvent }) => {
					currentTarget.focus();
					if (open) turn(false, "trigger-press", nativeEvent);
					else show(nativeEvent);
				}}
				onBlur={(event: FocusEvent<HTMLButtonElement>) => {
					onBlur?.(event);
					if (open && !list.popup.current?.contains(event.relatedTarget))
						turn(false, "focus-out", event.nativeEvent);
				}}
			>
				<span>
					{shown.map((option) => option.label).join(", ") || placeholder}
				</span>
			</button>
			{name &&
				!disabled &&
				values.map((selected) => (
					<input
						key={selected}
						type="hidden"
						name={name}
						form={form}
						value={selected}
					/>
				))}
			{(required || autoComplete) && !disabled && (
				<Validator
					form={form}
					required={required}
					autoComplete={autoComplete ?? "off"}
					value={values.join("\n")}
					onFocus={() => trigger.current?.focus()}
					onChange={({ currentTarget, nativeEvent }) =>
						list.pick(findOption(options, currentTarget.value), nativeEvent)
					}
				/>
			)}
			<Listbox {...named} list={list} />
		</>
	);
}
