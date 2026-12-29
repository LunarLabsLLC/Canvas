"use client";

import { useState } from "react";
import {
	CalendarPopover,
	type PickerOpenProps,
	usePickerOpen,
} from "../internal/date/calendar-popover.js";
import { DateInput } from "../internal/date/date-input.js";
import { type DateRange, daysBetween } from "../internal/date/iso.js";
import { type DateMessage, dateText } from "../internal/date/rules.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { usePageLocale } from "../internal/form/locale.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";
import { Calendar, type CalendarRules } from "./calendar.js";

type Side = "start" | "end";
type Ends = Record<Side, string | null>;

export type DateRangePickerProps = Omit<
	PartProps<"div">,
	"children" | "defaultValue"
> &
	CalendarRules &
	PickerOpenProps & {
		value?: DateRange | null;
		defaultValue?: DateRange | null;
		onValueChange?: ChangeHandler<
			DateRange | null,
			"input-commit" | "date-press" | "reset"
		>;
		startLabel?: string;
		endLabel?: string;
		calendarLabel?: string;
		getErrorMessage?: DateMessage;
		required?: boolean;
		disabled?: boolean;
		readOnly?: boolean;
		name?: string;
		form?: string;
	};

const blank: Ends = { start: null, end: null };

export function DateRangePicker({
	value: controlled,
	defaultValue = null,
	onValueChange,
	min,
	max,
	isDateDisabled,
	locale: ownLocale,
	weekStart,
	previousLabel,
	nextLabel,
	startLabel = "Start date",
	endLabel = "End date",
	calendarLabel = "Choose dates",
	getErrorMessage,
	open: controlledOpen,
	defaultOpen,
	onOpenChange,
	required,
	disabled: ownDisabled,
	readOnly = false,
	name: ownName,
	form,
	className,
	"aria-invalid": ownInvalid,
	...props
}: DateRangePickerProps) {
	const pageLocale = usePageLocale();
	const locale = ownLocale ?? pageLocale;
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [partial, setPartial] = useState(blank);
	const [open, turn] = usePickerOpen({
		open: controlledOpen,
		defaultOpen,
		onOpenChange,
	});
	const {
		name,
		disabled,
		"aria-invalid": invalid,
		"aria-describedby": describedBy,
	} = useFieldControl(
		{
			...props,
			name: ownName,
			disabled: ownDisabled,
			"aria-invalid": ownInvalid,
		},
		true,
	);
	const labelledBy = useFieldGroup(props);
	const locked = disabled || readOnly;
	const limits = { min, max, isDateDisabled };
	const { text, refuse, resolve, pattern } = dateText(
		locale,
		limits,
		getErrorMessage,
	);
	if (value && partial !== blank) setPartial(blank);
	const ends = value ?? partial;

	const read = (side: Side, typed: string) => {
		const next = resolve(typed);
		if ("problem" in next) return next;
		const { start, end }: Ends = { ...ends, [side]: next.value };
		if (!start || !end) return next;
		if (side === "end" && end < start) return refuse("min", start);
		const gap = isDateDisabled && daysBetween(start, end).find(isDateDisabled);
		return gap ? refuse("unavailable", gap) : next;
	};
	const commit = (side: Side, date: string | null, event: Event) => {
		const { start, end }: Ends = { ...ends, [side]: date };
		if (start && end && start <= end)
			return change({ start, end }, "input-commit", event);
		setPartial({ start, end: start && end ? null : end });
		return change(null, "input-commit", event);
	};
	const input = (side: Side, label: string) => (
		<DateInput
			aria-label={label}
			aria-invalid={invalid}
			placeholder={pattern()}
			form={form}
			required={required}
			disabled={disabled}
			readOnly={readOnly}
			date={ends[side]}
			text={text}
			resolve={(typed) => read(side, typed)}
			onCommit={(date, event) => commit(side, date, event)}
			onReset={(event) => {
				setPartial(blank);
				change(defaultValue, "reset", event);
			}}
			onOpen={(event) => locked || turn(true, "trigger-press", event)}
		/>
	);
	const own = {
		...props,
		role: "group",
		"aria-labelledby": labelledBy,
		"aria-describedby": describedBy,
		"aria-disabled": disabled,
		className: cx("cv-input cv-shell", className),
	};
	return (
		<div {...own}>
			{input("start", startLabel)}
			<span aria-hidden="true">–</span>
			{input("end", endLabel)}
			<CalendarPopover
				label={calendarLabel}
				open={open}
				turn={turn}
				disabled={locked}
			>
				<Calendar
					{...limits}
					mode="range"
					locale={locale}
					weekStart={weekStart}
					previousLabel={previousLabel}
					nextLabel={nextLabel}
					defaultMonth={(ends.start ?? ends.end)?.slice(0, 7)}
					value={value}
					onValueChange={(range, { reason, event }) => {
						setPartial(blank);
						change(range, reason, event);
						turn(false, "date-press", event);
					}}
				/>
			</CalendarPopover>
			<HiddenValues
				name={name}
				form={form}
				disabled={disabled}
				values={value ? [`${value.start}/${value.end}`] : []}
			/>
		</div>
	);
}
