import type { Values } from "../../config/fields";

export function componentSource(template: string, values: Values) {
	return template
		.replace(/function Demo\(\{values\}: .*\)/, "function Demo()")
		.replace(
			/\s([\w-]+)=\{values\["([\w.-]+)"\]\}/g,
			(attribute, prop, key) => {
				const value = values[key];
				if (value === undefined) return "";
				if (typeof value === "string" && !/[&"<>]/.test(value))
					return ` ${prop}="${value}"`;
				return attribute;
			},
		)
		.replace(/values\["([\w.-]+)"\]/g, (_, key) => JSON.stringify(values[key]));
}
