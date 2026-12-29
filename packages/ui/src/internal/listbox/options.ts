import { fold } from "../focus/typeahead.js";

export interface ListOption {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface ListGroup {
	type: "group";
	label: string;
	items: (string | ListOption)[];
}

export type ListItems = (string | ListOption | ListGroup)[];

export type ListFilter = (option: ListOption, query: string) => boolean;

export const optionOf = (item: string | ListOption): ListOption =>
	typeof item === "string" ? { value: item, label: item } : item;

export const isGroup = (item: ListItems[number]): item is ListGroup =>
	typeof item === "object" && "items" in item;

export const optionsIn = (items: ListItems) =>
	items.flatMap((item) =>
		isGroup(item) ? item.items.map(optionOf) : optionOf(item),
	);

export const matchesText: ListFilter = ({ label }, query) =>
	fold(label).includes(fold(query));

export const filterItems = (
	items: ListItems,
	keep: (option: ListOption) => boolean,
): ListItems =>
	items.flatMap((item) => {
		if (!isGroup(item)) return keep(optionOf(item)) ? item : [];
		const kept = item.items.filter((inner) => keep(optionOf(inner)));
		return kept.length > 0 ? { ...item, items: kept } : [];
	});

export const findOption = (options: ListOption[], text: string) =>
	options.find(({ value, label }) =>
		[label, value].some((known) => fold(known) === fold(text)),
	);
