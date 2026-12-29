"use client";

import {
	TextCombobox,
	type TextComboboxProps,
} from "../internal/combobox/text-combobox.js";
import { findOption } from "../internal/listbox/options.js";

export type { ItemLoader as ComboboxLoader } from "../internal/listbox/load.js";
export type {
	ListFilter as ComboboxFilter,
	ListItems as ComboboxItems,
	ListOption as ComboboxOption,
} from "../internal/listbox/options.js";

export type ComboboxProps = TextComboboxProps & { allowCustomValue?: boolean };

export function Combobox({
	allowCustomValue = false,
	emptyText = allowCustomValue ? "" : "No matches",
	...props
}: ComboboxProps) {
	return (
		<TextCombobox
			{...props}
			emptyText={emptyText}
			glyph={{ className: "cv-glyph cv-glyph--down" }}
			startAtFirst={!allowCustomValue}
			resolve={(text, options) => {
				const option = findOption(options, text);
				if (option && !option.disabled) return { value: option.value };
				return allowCustomValue ? { value: text } : undefined;
			}}
		/>
	);
}
