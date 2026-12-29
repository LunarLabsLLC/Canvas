import {
	type ComponentProps,
	type FocusEvent,
	type KeyboardEvent,
	type Ref,
	useRef,
	useState,
} from "react";
import { cx, type PartProps } from "../../lib/props.js";
import { useDraft } from "../form/draft.js";
import { useFormEvent, useRevalidation } from "../form/events.js";
import { useFieldControl, useFieldGroup } from "../form/field.js";
import { useProblem } from "../form/problem.js";
import { type ListOption, optionsIn } from "../listbox/options.js";
import { type OverlayOptions, useOverlay } from "../overlay/state.js";
import { mergeProps, mergeRefs } from "../render/render-element.js";
import {
	type ChangeHandler,
	type EventDetails,
	useControlled,
} from "../state/change.js";
import { type ComboboxReason, type SearchProps, useCombobox } from "./popup.js";

export type TextComboboxReason = "item-press" | "input-commit" | "reset";

type InputProps = Omit<
	PartProps<"input">,
	| "autoComplete"
	| "children"
	| "defaultValue"
	| "max"
	| "min"
	| "role"
	| "step"
	| "type"
	| "value"
>;

export interface TextComboboxProps
	extends InputProps,
		SearchProps,
		Pick<
			OverlayOptions<ComboboxReason>,
			"open" | "defaultOpen" | "onOpenChange"
		> {
	value?: string | null;
	defaultValue?: string | null;
	onValueChange?: ChangeHandler<string | null, TextComboboxReason>;
	onInputValueChange?: (
		text: string,
		details: EventDetails<"input-change">,
	) => void;
	getLabel?: (value: string) => string | undefined;
	toggleLabel?: string;
}

export type Resolution = { value: string } | { problem: string } | undefined;

export function TextCombobox({
	items,
	filter,
	loading,
	emptyText,
	loadingText,
	errorText,
	value: controlled,
	defaultValue = null,
	onValueChange,
	onInputValueChange,
	getLabel,
	toggleLabel = "Show options",
	open: controlledOpen,
	defaultOpen,
	onOpenChange,
	glyph,
	startAtFirst,
	resolve,
	name: ownName,
	form,
	className,
	style,
	ref,
	...props
}: TextComboboxProps & {
	glyph: ComponentProps<"span">;
	startAtFirst: boolean;
	resolve(text: string, options: ListOption[]): Resolution;
}) {
	const input = useRef<HTMLInputElement>(null);
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [draft, setDraft] = useDraft(value);
	const [problem, report] = useProblem(input);
	const [picked, setPicked] = useState<ListOption>();
	const overlay = useOverlay<ComboboxReason>({
		open: controlledOpen,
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

	const settle = (next: string | null, event: Event) => {
		setDraft(undefined);
		report("");
		return change(next, "input-commit", event);
	};
	const { list, visible, show, ...combobox } = useCombobox({
		overlay,
		items,
		filter,
		loading,
		emptyText,
		loadingText,
		errorText,
		query: draft ?? "",
		values: value === null ? [] : [value],
		locked,
		startAtFirst,
		onPick: (option, event) => {
			setDraft(undefined);
			report("");
			setPicked(option);
			change(option.value, "item-press", event);
			overlay.change(false, "item-press", event);
		},
	});
	const known = [
		...(typeof items === "function" ? list.options : optionsIn(items)),
		...(picked ? [picked] : []),
	];
	const labelOf = (value: string) =>
		getLabel?.(value) ??
		known.find((option) => option.value === value)?.label ??
		value;
	const text = draft ?? (value === null ? "" : labelOf(value));

	const commit = (event: Event, aloud = false) => {
		const typed = draft?.trim();
		if (draft === undefined || typed === undefined) return true;
		if (!typed) return settle(null, event);
		const next = resolve(typed, known);
		if (!next) return false;
		if ("value" in next) return settle(next.value, event);
		setDraft(draft, null);
		change(null, "input-commit", event);
		report(next.problem, aloud);
		return false;
	};
	useFormEvent("reset", input, (event) => {
		setDraft(undefined);
		report("");
		change(defaultValue, "reset", event);
	});
	useRevalidation(input, value);

	const own = {
		...combobox.input,
		ref: mergeRefs(input, ref as Ref<HTMLInputElement>),
		className: "cv-input",
		form,
		value: text,
		onChange: ({
			currentTarget,
			nativeEvent,
		}: {
			currentTarget: HTMLInputElement;
			nativeEvent: Event;
		}) => {
			setDraft(currentTarget.value);
			report("");
			list.highlight(undefined);
			show("input-change", nativeEvent);
			onInputValueChange?.(currentTarget.value, {
				reason: "input-change",
				event: nativeEvent,
			});
		},
		onKeyDown: (event: KeyboardEvent) => {
			combobox.input.onKeyDown(event);
			if (event.key !== "Enter" || event.isDefaultPrevented()) return;
			if (event.nativeEvent.isComposing) return;
			if (!commit(event.nativeEvent, true)) event.preventDefault();
			else overlay.change(false, "input-change", event.nativeEvent);
		},
		onBlur: ({ nativeEvent }: FocusEvent) => {
			if (!commit(nativeEvent) && !input.current?.validity.customError)
				setDraft(undefined);
			overlay.change(false, "focus-out", nativeEvent);
		},
	};
	return (
		<>
			<div
				ref={overlay.trigger as Ref<HTMLDivElement>}
				className={cx("cv-affix", className)}
				style={style}
			>
				<input
					{...mergeProps(own, props)}
					{...field}
					disabled={disabled}
					aria-invalid={problem ? true : field["aria-invalid"]}
				/>
				<button
					type="button"
					tabIndex={-1}
					aria-label={toggleLabel}
					aria-expanded={visible}
					aria-controls={list.mounted ? list.id : undefined}
					disabled={locked}
					className="cv-button cv-button--ghost cv-button--icon"
					onMouseDown={(event) => event.preventDefault()}
					onClick={({ nativeEvent }) => {
						input.current?.focus();
						if (visible) overlay.change(false, "trigger-press", nativeEvent);
						else show("trigger-press", nativeEvent);
					}}
				>
					<span {...glyph} aria-hidden="true" />
				</button>
			</div>
			{name && value !== null && !disabled && (
				<input type="hidden" name={name} form={form} value={value} />
			)}
			{combobox.popup(named)}
		</>
	);
}
