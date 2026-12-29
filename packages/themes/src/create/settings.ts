import {
	type DensityName,
	density,
	fontStack,
	type SemanticColorName,
	semantic,
} from "@lunarlabs/canvas-tokens";
import { type FontStacks, type ThemeName, themeNames } from "../themes.js";
import { type NeutralTint, parseColor } from "./ramp.js";

export type ColorOverrides = Partial<Record<SemanticColorName, string>>;

export interface ThemeSettings {
	name: string;
	accent?: string;
	neutral?: NeutralTint;
	radiusScale?: number;
	density?: DensityName;
	fonts?: FontStacks;
	variants?: readonly ThemeName[];
	colors?: Partial<Record<ThemeName, ColorOverrides>>;
}

type Check<Value> = (value: unknown, path: string) => Value;

const text: Check<string> = (value, path) => {
	if (typeof value !== "string" || value.length > 64)
		throw new Error(`${path} must be text of at most 64 characters`);
	return value;
};

const between =
	(min: number, max: number): Check<number> =>
	(value, path) => {
		if (typeof value !== "number" || !(value >= min && value <= max))
			throw new Error(`${path} must be a number from ${min} to ${max}`);
		return value;
	};

const oneOf =
	<Name extends string>(names: readonly Name[]): Check<Name> =>
	(value, path) => {
		const known = names.find((name) => name === value);
		if (!known) throw new Error(`${path} must be one of ${names.join(", ")}`);
		return known;
	};

const listOf =
	<Item>(item: Check<Item>, max: number): Check<Item[]> =>
	(value, path) => {
		if (!Array.isArray(value) || value.length < 1 || value.length > max)
			throw new Error(`${path} must be a list of 1 to ${max} items`);
		return value.map((entry, index) => item(entry, `${path}[${index}]`));
	};

const record =
	<Fields extends Record<string, Check<unknown>>>(
		fields: Fields,
		required: (keyof Fields & string)[] = [],
	): Check<{ [Name in keyof Fields]?: ReturnType<Fields[Name]> }> =>
	(value, path) => {
		if (typeof value !== "object" || value === null || Array.isArray(value))
			throw new Error(`${path} must be an object`);
		const entries = Object.entries(value).filter(
			([, item]) => item !== undefined,
		);
		for (const name of required)
			if (!entries.some(([key]) => key === name))
				throw new Error(`${path}.${name} is missing`);
		return Object.fromEntries(
			entries.map(([key, item]) => {
				const check = Object.hasOwn(fields, key) ? fields[key] : undefined;
				if (!check)
					throw new Error(`${path} has an unknown field "${key.slice(0, 64)}"`);
				return [key, check(item, `${path}.${key}`)];
			}),
		) as { [Name in keyof Fields]?: ReturnType<Fields[Name]> };
	};

const each = <Name extends string, Value>(
	names: readonly Name[],
	check: Check<Value>,
) =>
	Object.fromEntries(names.map((name) => [name, check])) as Record<
		Name,
		Check<Value>
	>;

const color: Check<string> = (value, path) => {
	const input = text(value, path);
	try {
		parseColor(input);
	} catch {
		throw new Error(`${path} must be a hex or oklch() colour`);
	}
	return input;
};

const opaque: Check<string> = (value, path) => {
	const input = color(value, path);
	if (parseColor(input).alpha < 1) throw new Error(`${path} must be opaque`);
	return input;
};

const name: Check<string> = (value, path) => {
	const input = text(value, path);
	if (!/^[a-z][a-z0-9-]*$/.test(input))
		throw new Error(`${path} must be lowercase kebab-case`);
	return input;
};

const family: Check<string> = (value, path) => {
	const input = text(value, path);
	fontStack([input]);
	return input;
};

const roles = record({
	...each(Object.keys(semantic) as SemanticColorName[], color),
	background: opaque,
	surface: opaque,
	"surface-elevated": opaque,
});

const settings = record(
	{
		name,
		accent: opaque,
		neutral: record({ hue: between(0, 360), strength: between(0, 4) }, [
			"hue",
			"strength",
		]),
		radiusScale: between(0, 4),
		density: oneOf(Object.keys(density) as DensityName[]),
		fonts: record(each(["heading", "body", "mono"], listOf(family, 8))),
		variants: listOf(oneOf(themeNames), themeNames.length),
		colors: record(each(themeNames, roles)),
	},
	["name"],
);

export const parseThemeSettings = (value: unknown) =>
	settings(value, "theme") as ThemeSettings;
