import { useState } from "react";
import type { ItemLoader } from "./load.js";
import { type ListItems, type ListOption, optionsIn } from "./options.js";

export function useLabels(
	source: ListItems | ItemLoader,
	shown: ListOption[],
	getLabel?: (value: string) => string | undefined,
) {
	const [picked, setPicked] = useState<ListOption[]>([]);
	const known = [
		...(typeof source === "function" ? shown : optionsIn(source)),
		...picked,
	];
	return {
		known,
		remember: (option: ListOption) =>
			setPicked((all) => [
				...all.filter(({ value }) => value !== option.value),
				option,
			]),
		labelOf: (value: string) =>
			getLabel?.(value) ??
			known.find((option) => option.value === value)?.label ??
			value,
	};
}
