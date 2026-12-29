"use client";

import {
	TextCombobox,
	type TextComboboxProps,
} from "../internal/combobox/text-combobox.js";
import {
	type TimeLimits,
	type TimeMessage,
	timeText,
} from "../internal/date/time.js";
import { usePageLocale } from "../internal/form/locale.js";

export type { TimeProblem } from "../internal/date/time.js";

export type TimePickerProps = Omit<
	TextComboboxProps,
	| "emptyText"
	| "errorText"
	| "filter"
	| "getLabel"
	| "items"
	| "loading"
	| "loadingText"
> &
	TimeLimits & {
		locale?: string;
		hour12?: boolean;
		getErrorMessage?: TimeMessage;
	};

export function TimePicker({
	min,
	max,
	step,
	locale: ownLocale,
	hour12,
	getErrorMessage,
	toggleLabel = "Show times",
	...props
}: TimePickerProps) {
	const pageLocale = usePageLocale();
	const { text, times, resolve } = timeText(
		ownLocale ?? pageLocale,
		hour12,
		{ min, max, step },
		getErrorMessage,
	);
	return (
		<TextCombobox
			{...props}
			items={times().map((time) => ({ value: time, label: text(time) }))}
			getLabel={text}
			toggleLabel={toggleLabel}
			glyph="cv-glyph cv-glyph--clock"
			startAtFirst={false}
			resolve={resolve}
		/>
	);
}
