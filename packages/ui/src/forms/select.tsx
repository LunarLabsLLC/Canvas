"use client";

import {
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	type Ref,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import type { DismissReason } from "../internal/dismiss/layers.js";
import { type RovingOptions, rovingIndex } from "../internal/focus/roving.js";
import { createTypeahead } from "../internal/focus/typeahead.js";
import { useFormEvent, useRevalidation } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { visuallyHidden } from "../internal/live/hidden.js";
import { floating, useFloating } from "../internal/overlay/floating.js";
import { type OverlayOptions, useOverlay } from "../internal/overlay/state.js";
import { mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface SelectOptionGroup {
	type: "group";
	label: string;
	items: (string | SelectOption)[];
}

export type SelectItems = (string | SelectOption | SelectOptionGroup)[];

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
		items: SelectItems;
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

const optionOf = (item: string | SelectOption): SelectOption =>
	typeof item === "string" ? { value: item, label: item } : item;

const isGroup = (item: SelectItems[number]): item is SelectOptionGroup =>
	typeof item === "object" && "items" in item;

function reveal(list: HTMLElement, option: Element) {
	const view = list.getBoundingClientRect();
	const { top, bottom } = option.getBoundingClientRect();
	if (top < view.top) list.scrollTop += top - view.top;
	else if (bottom > view.bottom) list.scrollTop += bottom - view.bottom;
}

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
	loop = true,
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
	const popup = useRef<HTMLDivElement>(null);
	const validator = useRef<HTMLInputElement>(null);
	const [active, setActive] = useState(-1);
	const [modality, setModality] = useState<"keyboard" | "pointer">("pointer");
	const [typeahead] = useState(createTypeahead);
	const { id, name, disabled, ...field } = useFieldControl({
		id: ownId,
		name: ownName,
		disabled: ownDisabled,
		"aria-describedby": describedBy,
	});
	const list = useId();
	const focus = { autoFocus, onFocus };
	const named = {
		"aria-label": label,
		"aria-labelledby": useFieldGroup({
			"aria-label": label,
			"aria-labelledby": labelledBy,
		}),
	};
	const options = items.flatMap((item) =>
		isGroup(item) ? item.items.map(optionOf) : optionOf(item),
	);
	const enabled = options.flatMap((option, index) =>
		option.disabled ? [] : index,
	);
	const joined = values.join("\n");
	const mounted = useFloating(overlay, popup, { align: "start" });
	useFormEvent("reset", trigger, (event) => change(initial, "reset", event));

	useLayoutEffect(() => {
		if (!open || !popup.current) return;
		const option = popup.current.querySelectorAll("[role=option]")[active];
		if (option && modality === "keyboard") reveal(popup.current, option);
	}, [open, active, modality]);

	useRevalidation(validator, joined);

	const show = (event: Event, last = false) => {
		if (readOnly) return;
		const selected = options.findIndex((option) =>
			values.includes(option.value),
		);
		const byKeyboard = event.type === "keydown";
		setModality(byKeyboard ? "keyboard" : "pointer");
		const edge = (last ? enabled.at(-1) : enabled[0]) ?? -1;
		setActive(selected < 0 && byKeyboard ? edge : selected);
		turn(true, "trigger-press", event);
	};
	const pick = (option: SelectOption | undefined, event: Event) => {
		if (!option || option.disabled) return;
		const next = values.includes(option.value)
			? values.filter((other) => other !== option.value)
			: [...values, option.value];
		change(multiple ? next : option.value, "item-press", event);
		if (!multiple) turn(false, "item-press", event);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const { key, altKey, nativeEvent } = event;
		const labels = options.map((option) =>
			option.disabled ? "" : option.label,
		);
		if (typeahead.accepts(event, labels)) {
			event.preventDefault();
			const from = open
				? active
				: options.findIndex((option) => option.value === values[0]);
			const found = typeahead.find(key, labels, from);
			if (found === undefined) return;
			setModality("keyboard");
			if (open) setActive(found);
			else if (!multiple && !readOnly)
				change(options[found]?.value ?? null, "list-navigation", nativeEvent);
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
			if (!event.repeat) pick(options[active], nativeEvent);
		} else {
			const at = enabled.indexOf(active);
			const next = rovingIndex(event, at, enabled.length, { loop });
			if (next === undefined) return;
			event.preventDefault();
			setModality("keyboard");
			setActive(enabled[next] ?? -1);
		}
	};
	const point = (index: number) => {
		setModality("pointer");
		setActive(index);
	};

	const renderOption = (option: SelectOption): ReactNode => {
		const index = options.findIndex(({ value }) => value === option.value);
		const selected = values.includes(option.value);
		const own = {
			id: `${list}-${index}`,
			role: "option",
			className: "cv-menu-item",
			tabIndex: -1,
			"aria-selected": selected,
			"aria-disabled": option.disabled || undefined,
			"data-highlighted": index === active ? "" : undefined,
			onPointerMove: () => point(option.disabled ? -1 : index),
			onClick: (event: MouseEvent) => {
				event.preventDefault();
				pick(option, event.nativeEvent);
			},
		};
		return (
			<div key={option.value} {...own}>
				<span className="cv-menu-item-text">{option.label}</span>
				{selected && (
					<span className="cv-glyph cv-glyph--check" aria-hidden="true" />
				)}
			</div>
		);
	};

	const shown = options.filter((option) => values.includes(option.value));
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
				aria-controls={mounted ? list : undefined}
				aria-activedescendant={
					open && active >= 0 ? `${list}-${active}` : undefined
				}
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
					if (open && !popup.current?.contains(event.relatedTarget))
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
				<input
					ref={validator}
					type="text"
					aria-hidden="true"
					tabIndex={-1}
					style={visuallyHidden}
					form={form}
					required={required}
					autoComplete={autoComplete ?? "off"}
					value={joined}
					onFocus={() => trigger.current?.focus()}
					onChange={({ currentTarget, nativeEvent }) => {
						const text = currentTarget.value.toLowerCase();
						const match = options.find((option) =>
							[option.value, option.label].some(
								(known) => known.toLowerCase() === text,
							),
						);
						if (match) pick(match, nativeEvent);
					}}
				/>
			)}
			{mounted && (
				<div
					{...named}
					ref={popup}
					id={list}
					role="listbox"
					popover="manual"
					tabIndex={-1}
					className="cv-menu"
					style={floating}
					aria-multiselectable={multiple || undefined}
					data-modality={modality}
					data-ending-style={open ? undefined : ""}
					onMouseDown={(event) => event.preventDefault()}
					onPointerLeave={() => point(-1)}
				>
					{items.map((item, index) =>
						isGroup(item) ? (
							<div
								key={item.label}
								{...{
									role: "group",
									"aria-labelledby": `${list}-group-${index}`,
								}}
							>
								<div id={`${list}-group-${index}`} className="cv-menu-label">
									{item.label}
								</div>
								{item.items.map(optionOf).map(renderOption)}
							</div>
						) : (
							renderOption(optionOf(item))
						),
					)}
				</div>
			)}
		</>
	);
}
