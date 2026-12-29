import {
	parseThemeSettings,
	presets,
	type ThemeSettings,
} from "@lunarlabs/canvas-themes";
import { palette } from "@lunarlabs/canvas-tokens";
import { recipe, type Tool, tools } from "./catalog";
import { defaults, type Field, type Value, type Values } from "./fields";

export const frames = { Desktop: 1280, Tablet: 768, Phone: 390 };
export type Frame = keyof typeof frames;
export interface Config {
	v: 1;
	tool: Tool;
	name: string;
	values: Values;
	frame: Frame;
	dark: boolean;
	theme: ThemeSettings;
}

export function select(tool: Tool, name: string, config?: Config): Config {
	const preset =
		tool === "Themes"
			? presets.find((preset) => preset.name === name)
			: undefined;
	const values = defaults(recipe(tool, name).fields);
	if (tool === "Icons" && config?.dark)
		values.colour = palette.primary[300].hex;
	return {
		v: 1,
		tool,
		name,
		values,
		frame: config?.frame ?? "Desktop",
		dark: config?.dark ?? false,
		theme: preset ?? config?.theme ?? { name: "canvas" },
	};
}

export const limit = 8192;
function record(object: unknown): asserts object is Record<string, unknown> {
	if (!object || typeof object !== "object" || Array.isArray(object))
		throw new Error("Invalid configuration");
}

export function accepts(
	{ key, choices, initial, range }: Field,
	value: unknown,
): value is Value {
	if (choices) return choices.some((choice) => choice === value);
	if (range) {
		const [min = 0, max = 0, step = 1] = range;
		return (
			typeof value === "number" &&
			value >= min &&
			value <= max &&
			Number.isInteger((value - min) / step)
		);
	}
	if (typeof initial === "boolean") return typeof value === "boolean";
	if (typeof value !== "string" || value.length > 96) return false;
	return key === "colour"
		? /^#[\da-f]{6}$/i.test(value)
		: /^[\p{L}\p{M}\p{N} .,'’?!_&()\-–—%+#]*$/u.test(value);
}

export function parse(data: unknown): Config {
	record(data);
	if (data.v !== 1) throw new Error("Unsupported Studio link version");
	const { tool, name, frame, dark, theme, values } = data;
	if (
		Object.keys(data).length !== 7 ||
		!tools.some((key) => key === tool) ||
		typeof name !== "string" ||
		typeof frame !== "string" ||
		!Object.hasOwn(frames, frame) ||
		typeof dark !== "boolean"
	)
		throw new Error("Invalid Studio settings");
	record(values);
	const { fields } = recipe(tool as Tool, name);
	const valid = defaults(fields);
	for (const [key, value] of Object.entries(values)) {
		const field = fields.find((item) => item.key === key);
		if (!field || !accepts(field, value))
			throw new Error("Invalid Studio property");
		valid[key] = value;
	}
	return {
		v: 1,
		tool: tool as Tool,
		name,
		frame: frame as Frame,
		dark,
		theme: parseThemeSettings(theme),
		values: valid,
	};
}

export function encode(config: Config) {
	const encoded = encodeURIComponent(JSON.stringify(config));
	if (encoded.length > limit) throw new Error("Studio link is too long");
	return encoded;
}

export function decode(encoded: string) {
	if (encoded.length > limit) throw new Error("Studio link is too long");
	try {
		const config = parse(JSON.parse(decodeURIComponent(encoded)));
		encode(config);
		return config;
	} catch (error) {
		if (
			error instanceof Error &&
			error.message === "Unsupported Studio link version"
		)
			throw error;
		throw new Error("Invalid Studio link");
	}
}
