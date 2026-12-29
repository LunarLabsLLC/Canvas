export type Value = string | number | boolean;
export type Values = Record<string, Value>;
export interface Field {
	key: string;
	label: string;
	initial?: Value;
	choices?: Value[];
	range?: number[];
}

export interface Recipe {
	name: string;
	title: string;
	category: string;
	href?: string;
	fields: Field[];
}

export const defaults = (fields: Field[]): Values =>
	Object.fromEntries(
		fields.flatMap(({ key, initial }) =>
			initial === undefined ? [] : [[key, initial]],
		),
	);
