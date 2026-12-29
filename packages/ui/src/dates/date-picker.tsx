"use client";

import type { MouseEvent } from "react";
import {
	CalendarPopover,
	isChosen,
	type PickerOpenProps,
	usePickerOpen,
} from "../internal/date/calendar-popover.js";
import { DateInput, type DateInputProps } from "../internal/date/date-input.js";
import { type DateMessage, dateText } from "../internal/date/rules.js";
import { useFieldControl } from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { usePageLocale } from "../internal/form/locale.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx } from "../lib/props.js";
import { Calendar, type CalendarRules } from "./calendar.js";

export type { DateProblem } from "../internal/date/rules.js";

export type DatePickerProps = DateInputProps &
	CalendarRules &
	PickerOpenProps & {
		value?: string | null;
		defaultValue?: string | null;
		onValueChange?: ChangeHandler<
			string | null,
			"input-commit" | "date-press" | "reset"
		>;
		calendarLabel?: string;
		getErrorMessage?: DateMessage;
	};

export function DatePicker({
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
	calendarLabel = "Choose a date",
	getErrorMessage,
	open: controlledOpen,
	defaultOpen,
	onOpenChange,
	name: ownName,
	form,
	className,
	style,
	...props
}: DatePickerProps) {
	const pageLocale = usePageLocale();
	const locale = ownLocale ?? pageLocale;
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [open, turn] = usePickerOpen({
		open: controlledOpen,
		defaultOpen,
		onOpenChange,
	});
	const { name, disabled, ...field } = useFieldControl({
		...props,
		name: ownName,
	});
	const locked = disabled || props.readOnly;
	const limits = { min, max, isDateDisabled };
	const { text, resolve, pattern } = dateText(locale, limits, getErrorMessage);
	return (
		<div className={cx("cv-affix", className)} style={style}>
			<DateInput
				placeholder={pattern()}
				{...props}
				{...field}
				className="cv-input"
				form={form}
				disabled={disabled}
				date={value}
				text={text}
				resolve={resolve}
				onCommit={(date, event) => change(date, "input-commit", event)}
				onReset={(event) => change(defaultValue, "reset", event)}
				onOpen={(event) => locked || turn(true, "trigger-press", event)}
			/>
			<CalendarPopover
				label={calendarLabel}
				open={open}
				turn={turn}
				disabled={locked}
			>
				<Calendar
					{...limits}
					locale={locale}
					weekStart={weekStart}
					previousLabel={previousLabel}
					nextLabel={nextLabel}
					value={value}
					onValueChange={(date, { reason, event }) => {
						change(date, reason, event);
						turn(false, "date-press", event);
					}}
					onClick={({ target, nativeEvent }: MouseEvent) => {
						if (isChosen(target)) turn(false, "date-press", nativeEvent);
					}}
				/>
			</CalendarPopover>
			<HiddenValues
				name={name}
				form={form}
				disabled={disabled}
				values={value === null ? [] : [value]}
			/>
		</div>
	);
}
