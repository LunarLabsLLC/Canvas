import {
	parseThemeSettings,
	type ThemeSettings,
} from "@lunarlabs/canvas-themes";

export const MAX_SHARED_LENGTH = 4096;

export function encodeTheme(settings: ThemeSettings): string | undefined {
	const encoded = btoa(JSON.stringify(settings))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replaceAll("=", "");
	return encoded.length > MAX_SHARED_LENGTH ? undefined : encoded;
}

export function decodeTheme(encoded: string): ThemeSettings {
	if (encoded.length > MAX_SHARED_LENGTH)
		throw new Error("the link is too long");
	if (!/^[\w-]+$/.test(encoded))
		throw new Error("the link has unexpected characters");
	let value: unknown;
	try {
		value = JSON.parse(atob(encoded.replaceAll("-", "+").replaceAll("_", "/")));
	} catch {
		throw new Error("the link is damaged");
	}
	return parseThemeSettings(value);
}
